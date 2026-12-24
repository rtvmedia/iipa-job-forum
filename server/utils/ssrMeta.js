// Lightweight "SSR-lite" for crawlers: the app is a client-rendered SPA (see index.js),
// so structured data and per-page meta tags injected only via JS after load are invisible
// to crawlers that don't execute it, and a latency gamble even for ones (like Googlebot)
// that do. Rather than a full SSR/prerendering migration, this rewrites the handful of
// tags in the already-built index.html for the one route type where it matters most for
// search (job postings), before the static file is sent — no React runs on the server.
const escapeHtml = (s) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const EMPLOYMENT_TYPE_MAP = {
  'full-time': 'FULL_TIME', 'part-time': 'PART_TIME', 'contract': 'CONTRACTOR',
  'internship': 'INTERN', 'remote': 'FULL_TIME',
};

const buildJobPostingJsonLd = (job, siteUrl) => {
  const ld = {
    '@context': 'https://schema.org/',
    '@type': 'JobPosting',
    title: job.title,
    description: job.description || job.requirements || job.title,
    datePosted: job.createdAt,
    hiringOrganization: { '@type': 'Organization', name: job.company },
    employmentType: EMPLOYMENT_TYPE_MAP[job.type] || 'FULL_TIME',
    directApply: true,
    url: `${siteUrl}/jobs/${job.id}`,
  };
  if (job.deadline) ld.validThrough = new Date(job.deadline).toISOString();
  if (job.location) {
    ld.jobLocation = { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: job.location } };
  }
  if (job.salaryMin) {
    ld.baseSalary = {
      '@type': 'MonetaryAmount',
      currency: job.currency || 'INR',
      value: { '@type': 'QuantitativeValue', minValue: job.salaryMin, maxValue: job.salaryMax || job.salaryMin, unitText: 'YEAR' },
    };
  }
  return ld;
};

// Site-wide identity schema — distinct from the per-page JobPosting/Breadcrumb schema below,
// this just tells search engines what the site itself is, so it belongs on every page.
const buildOrganizationJsonLd = (siteUrl) => ({
  '@context': 'https://schema.org/',
  '@type': 'Organization',
  name: 'IIPA Jobs',
  url: siteUrl,
  logo: `${siteUrl}/icons/icon-512.png`,
});

const buildWebSiteJsonLd = (siteUrl) => ({
  '@context': 'https://schema.org/',
  '@type': 'WebSite',
  name: 'IIPA Jobs',
  url: siteUrl,
  potentialAction: {
    '@type': 'SearchAction',
    target: `${siteUrl}/jobs?search={search_term_string}`,
    'query-input': 'required name=search_term_string',
  },
});

const buildBreadcrumbJsonLd = (items) => ({
  '@context': 'https://schema.org/',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: item.name,
    item: item.url,
  })),
});

const injectHead = (html, { title, description, url, jsonLd }) => {
  let out = html;
  if (title) {
    out = out.replace(/<title>.*?<\/title>/s, `<title>${escapeHtml(title)}</title>`);
    out = out.replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${escapeHtml(title)}$2`);
    out = out.replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${escapeHtml(title)}$2`);
  }
  if (description) {
    out = out.replace(/(<meta name="description" content=")[^"]*(")/, `$1${escapeHtml(description)}$2`);
    out = out.replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${escapeHtml(description)}$2`);
    out = out.replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${escapeHtml(description)}$2`);
  }
  if (url) {
    out = out.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${escapeHtml(url)}$2`);
    out = out.replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${escapeHtml(url)}$2`);
  }
  if (jsonLd) {
    const blocks = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
    const script = blocks.map(ld => `<script type="application/ld+json">${JSON.stringify(ld)}</script>`).join('\n') + '\n';
    out = out.replace('<!--SSR_HEAD-->', script);
  }
  return out;
};

module.exports = { buildJobPostingJsonLd, buildOrganizationJsonLd, buildWebSiteJsonLd, buildBreadcrumbJsonLd, injectHead };
