// src/app.js — Entry point. Bootstrap only, no routes defined here.
require('dotenv').config();

const express     = require('express');
const helmet      = require('helmet');
const cors        = require('cors');
const compression = require('compression');
const rateLimit   = require('express-rate-limit');

const logger       = require('./config/logger');
const { testConnection } = require('./config/db');
const { serverError }    = require('./utils/response');

// ── Route modules ────────────────────────────────────────────────────────────
const authRoutes     = require('./modules/auth/auth.routes');
const customerRoutes = require('./modules/customers/customers.routes');
const policyRoutes   = require('./modules/policies/policies.routes');
const paymentRoutes  = require('./modules/payments/payments.routes');
const documentRoutes = require('./modules/documents/documents.routes');
const dashboardRoutes = require('./modules/dashboard/dashboard.routes');
const reportRoutes    = require('./modules/reports/reports.routes');
const leadRoutes      = require('./modules/leads/leads.routes');

const app  = express();
const PORT = process.env.PORT || 8080;

// ── Security & Performance Middleware ────────────────────────────────────────
app.use(helmet());
app.use(compression());

// CORS — allow the configured frontend origin(s). Matched by HOSTNAME so the
// scheme (http/https) or a missing scheme in the env value doesn't matter:
// PRODUCTION_URL=lic.moiaccount.in still matches Origin https://lic.moiaccount.in.
const isDev = process.env.NODE_ENV !== 'production';

function hostOf(value) {
  if (!value) return null;
  try { return new URL(value.includes('://') ? value : `https://${value}`).hostname; }
  catch { return null; }
}

const allowedHosts = [
  process.env.CORS_ORIGIN,
  process.env.PRODUCTION_URL,
  process.env.FRONTEND_URL,
].map(hostOf).filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true); // same-origin, curl, server-to-server
    const host = hostOf(origin);
    const isLocalhost = host === 'localhost' || host === '127.0.0.1';
    if (allowedHosts.includes(host) || (isDev && isLocalhost)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Request Logger ───────────────────────────────────────────────────────────
app.use((req, _res, next) => {
  logger.debug(`${req.method} ${req.originalUrl}`, { ip: req.ip });
  next();
});

// ── Rate Limiting ────────────────────────────────────────────────────────────
// Login — strict: 10 attempts per 15 minutes per IP
const loginLimiter = rateLimit({
  windowMs:         15 * 60 * 1000,
  max:              10,
  standardHeaders:  true,
  legacyHeaders:    false,
  message:          { success: false, message: 'Too many login attempts. Try again in 15 minutes.' },
});

// General API — generous: 300 requests per 15 minutes per IP
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max:      300,
  standardHeaders: true,
  legacyHeaders:   false,
});

// ── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth/login', loginLimiter);  // apply strict limiter to login only
app.use('/api/auth',       apiLimiter, authRoutes);
app.use('/api/customers',  apiLimiter, customerRoutes);
app.use('/api/policies',   apiLimiter, policyRoutes);
app.use('/api/payments',   apiLimiter, paymentRoutes);
app.use('/api/documents',  apiLimiter, documentRoutes);
app.use('/api/dashboard',  apiLimiter, dashboardRoutes);
app.use('/api/reports',    apiLimiter, reportRoutes);
app.use('/api/leads',      apiLimiter, leadRoutes);

// Health check — useful for cPanel + PM2 monitoring
app.get('/health', (_req, res) => {
  res.json({ success: true, message: 'LIC Agent App API is running', timestamp: new Date().toISOString() });
});

// ── 404 Handler ──────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ── Global Error Handler ─────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  logger.error('Unhandled error', { error: err.message, stack: err.stack });
  serverError(res);
});

// ── Start Server ─────────────────────────────────────────────────────────────
async function start() {
  try {
    const dbVersion = await testConnection();
    logger.info(`Connected to MySQL ${dbVersion}`);

    app.listen(PORT, () => {
      logger.info(`LIC Backend running on port ${PORT}`);
      logger.info(`Health: http://localhost:${PORT}/health`);
      logger.info(`Auth:   http://localhost:${PORT}/api/auth`);
    });
  } catch (err) {
    logger.error('Failed to start server', { error: err.message });
    process.exit(1);
  }
}

start();
