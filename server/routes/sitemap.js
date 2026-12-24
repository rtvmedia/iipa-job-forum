const router = require('express').Router();
const { Job } = require('../models');

const SITE = 'https://iipajobs.co.in';
const todayISO = () => new Date().toISOString().slice(0, 10);

// Static public pages (anything requiring login is excluded — see robots.txt).
const STATIC_PAGES = [
  { path: '/',          priority: '1.0', changefreq: 'daily' },
  { path: '/jobs',      priority: '0.9', changefreq: 'hourly' },
  { path: '/employers', priority: '0.7', changefreq: 'weekly' },
  { path: '/about',     priority: '0.5', changefreq: 'monthly' },
  { path: '/contact',   priority: '0.4', changefreq: 'monthly' },
  { path: '/safety',    priority: '0.4', changefreq: 'monthly' },
  { path: '/guidance',  priority: '0.6', changefreq: 'monthly' },
  { path: '/login',     priority: '0.3', changefreq: 'monthly' },
  { path: '/register',  priority: '0.3', changefreq: 'monthly' },
  { path: '/privacy',   priority: '0.2', changefreq: 'yearly' },
  { path: '/terms',     priority: '0.2', changefreq: 'yearly' },
];

const xmlEscape = (s) => String(s).replace(/&/g, '&amp;');

const urlEntry = ({ path, lastmod, priority, changefreq }) => `  <url>
    <loc>${xmlEscape(SITE + path)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;

router.get('/sitemap.xml', async (req, res) => {
  const today = todayISO();
  const entries = STATIC_PAGES.map(p => urlEntry({ ...p, lastmod: today }));

  // Live, approved job postings — the part a static sitemap file could never keep accurate.
  try {
    const jobs = await Job.findAll({
      where: { isActive: true, approvalStatus: 'approved' },
      attributes: ['id', 'updatedAt'],
      order: [['updatedAt', 'DESC']],
      limit: 5000, // a single sitemap file should stay under ~50k URLs; well clear of that for now
    });
    for (const job of jobs) {
      entries.push(urlEntry({
        path: `/jobs/${job.id}`,
        lastmod: new Date(job.updatedAt).toISOString().slice(0, 10),
        priority: '0.8',
        changefreq: 'weekly',
      }));
    }
  } catch (err) {
    console.error('sitemap.xml: could not load jobs, serving static pages only:', err.message);
  }

  res.set('Content-Type', 'application/xml');
  res.send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>
`);
});

module.exports = router;
