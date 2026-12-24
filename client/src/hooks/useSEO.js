import { useEffect } from 'react';

const SITE = 'https://iipajobs.co.in';
const DEFAULT_TITLE = 'IIPA Jobs — Connecting Professionals with Career Opportunities';

const setMeta = (selector, attr, value) => {
  let el = document.querySelector(selector);
  if (!el) return;
  el.setAttribute(attr, value);
};

/**
 * Updates the document title, meta description, canonical link and Open Graph/Twitter
 * tags for the current route. index.html carries the site-wide defaults for crawlers
 * that don't execute JavaScript; this keeps the tab title and the tags in sync with
 * the page for everything else (browsers, and crawlers that do run JS).
 */
export default function useSEO({ title, description, path }) {
  useEffect(() => {
    const fullTitle = title ? `${title} | IIPA Jobs` : DEFAULT_TITLE;
    document.title = fullTitle;

    if (description) {
      setMeta('meta[name="description"]', 'content', description);
      setMeta('meta[property="og:description"]', 'content', description);
      setMeta('meta[name="twitter:description"]', 'content', description);
    }
    setMeta('meta[property="og:title"]', 'content', fullTitle);
    setMeta('meta[name="twitter:title"]', 'content', fullTitle);

    const url = SITE + (path || '/');
    setMeta('link[rel="canonical"]', 'href', url);
    setMeta('meta[property="og:url"]', 'content', url);

    // Restore site-wide defaults when leaving the page (e.g. back to home).
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [title, description, path]);
}
