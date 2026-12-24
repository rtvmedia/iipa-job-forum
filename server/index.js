require('dotenv').config({ override: false });
const express = require('express');
const cors    = require('cors');
const cookieParser = require('cookie-parser');
const path    = require('path');
const fs      = require('fs');
const { sequelize, Job } = require('./models');
const ensureSchema = require('./utils/ensureSchema');
const { startJobExpiryScheduler } = require('./utils/expireJobs');
const { buildJobPostingJsonLd, buildOrganizationJsonLd, buildWebSiteJsonLd, buildBreadcrumbJsonLd, injectHead } = require('./utils/ssrMeta');

const app        = express();
const isProd     = process.env.NODE_ENV === 'production';
const clientDist = path.join(__dirname, '../client/dist');

// Without these, an unhandled promise rejection or a stray sync throw outside an Express
// request handler (e.g. in the job-expiry scheduler's interval callback) crashes the whole
// process silently under Hostinger's process manager. Log loudly and keep serving requests
// rather than taking the site down over one bad background task.
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
});
process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err);
});

console.log('ENV CHECK:', {
  NODE_ENV: process.env.NODE_ENV,
  PORT:     process.env.PORT,
  DB_HOST:  process.env.DB_HOST,
  DB_NAME:  process.env.DB_NAME,
  DB_USER:  process.env.DB_USER,
  DB_PASS:  process.env.DB_PASS ? '***set***' : 'NOT SET',
});

app.set('trust proxy', 1);
// The JWT now lives in an httpOnly cookie, which browsers only attach cross-origin when
// the server opts in with Access-Control-Allow-Credentials — which in turn requires naming
// specific origins (the cors package rejects "*" + credentials:true, and browsers would too).
// In both dev (Vite's proxy) and prod (one Express app serves the API and the built client),
// the app's own requests are same-origin anyway, so this only matters for anyone else embedding
// or calling the API directly from a browser.
const ALLOWED_ORIGINS = [process.env.APP_URL || 'https://iipajobs.co.in', 'https://www.iipajobs.co.in'];
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || ALLOWED_ORIGINS.includes(origin)) return cb(null, true);
    cb(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

let markSchemaReady;
const schemaReady = Promise.race([
  new Promise((resolve) => { markSchemaReady = resolve; }),
  new Promise((resolve) => setTimeout(resolve, 25000)),
]);
app.use('/api', (req, res, next) => { schemaReady.then(() => next()); });
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API routes
app.use('/api/auth',         require('./routes/auth'));
app.use('/api/jobs',         require('./routes/jobs'));
app.use('/api/applications', require('./routes/applications'));
app.use('/api/news',         require('./routes/news'));
app.use('/api/events',       require('./routes/events'));
app.use('/api/admin',        require('./routes/admin'));
app.use('/api/coordinator',  require('./routes/coordinator'));
app.use('/api/settings',     require('./routes/settings'));
app.use('/api/seeker',       require('./routes/seeker'));
app.use('/api/contact',      require('./routes/contact'));
app.use('/api/job-reports',  require('./routes/jobReports'));
app.use('/api/company-follows', require('./routes/companyFollows'));
app.use('/api/saved-searches', require('./routes/savedSearches'));
app.use('/api/2fa', require('./routes/twoFactor'));

app.use('/', require('./routes/sitemap'));

app.get('/api/health', (_, res) => res.json({
  status: 'ok',
  time: new Date(),
  db: sequelize.config ? {
    host: sequelize.config.host,
    database: sequelize.config.database,
    username: sequelize.config.username,
  } : 'not configured',
}));

// Serve React build in production
if (isProd) {
  const SITE_URL = process.env.APP_URL || 'https://iipajobs.co.in';
  const indexHtmlPath = path.join(clientDist, 'index.html');

  // index:false — otherwise express.static auto-serves the raw index.html for "/" (and any
  // other directory-style request) itself, before it ever reaches the catch-all route below,
  // so the homepage never got its Organization/WebSite JSON-LD injected.
  app.use(express.static(clientDist, { index: false }));

  // Job detail pages get server-rewritten <title>/meta/JSON-LD before the static shell
  // is sent, so crawlers that don't run JS (and ones that do, without a render delay)
  // see correct per-job content and schema.org JobPosting data for search.
  app.get('/jobs/:id', async (req, res, next) => {
    try {
      const job = await Job.findByPk(req.params.id);
      if (!job) return next();
      const template = fs.readFileSync(indexHtmlPath, 'utf8');
      const html = injectHead(template, {
        title: `${job.title} at ${job.company} | IIPA Jobs`,
        description: `${job.title} at ${job.company}${job.location ? ` — ${job.location}` : ''}. Apply on IIPA Jobs.`,
        url: `${SITE_URL}/jobs/${job.id}`,
        jsonLd: [
          buildOrganizationJsonLd(SITE_URL),
          buildJobPostingJsonLd(job, SITE_URL),
          buildBreadcrumbJsonLd([
            { name: 'Home', url: SITE_URL },
            { name: 'Jobs', url: `${SITE_URL}/jobs` },
            { name: job.title, url: `${SITE_URL}/jobs/${job.id}` },
          ]),
        ],
      });
      res.send(html);
    } catch {
      next();
    }
  });

  // Every other page gets the same site-wide Organization/WebSite schema — this is just
  // "what is this site", not per-page content, so it belongs everywhere, not only on job pages.
  app.get('/{*splat}', (req, res) => {
    const template = fs.readFileSync(indexHtmlPath, 'utf8');
    const html = injectHead(template, {
      jsonLd: [buildOrganizationJsonLd(SITE_URL), buildWebSiteJsonLd(SITE_URL)],
    });
    res.send(html);
  });
}

// Centralized error handler — ensures multer/upload errors (file too large,
// wrong type) come back as JSON instead of an HTML error page that breaks
// the frontend's error handling.
app.use((err, req, res, next) => {
  if (err?.name === 'MulterError') {
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'File is too large. Please use an image under 600KB (resize/compress it first).' : err.message;
    return res.status(400).json({ message });
  }
  if (err) {
    console.error(err);
    return res.status(err.status || 500).json({ message: err.message || 'Server error' });
  }
  next();
});

const PORT = process.env.PORT || 8080;

// Start server first, then connect DB
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

sequelize.authenticate()
  .then(() => {
    console.log('MySQL connected successfully.');
    return sequelize.sync();
  })
  .then(() => console.log('Tables synced.'))
  .then(() => ensureSchema(sequelize))
  .then(() => startJobExpiryScheduler(Job))
  .catch(err => {
    console.error('DB connection failed:', err.message);
    // Don't exit — keep server running so we can debug
  })
  .finally(() => markSchemaReady());
