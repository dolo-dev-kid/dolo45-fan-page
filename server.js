// Dolo45 Fan Page — Wesley Robinson, Dolo45. His official fan page
// as a standalone Render + MongoDB site. Node + Express + MongoDB
// (Mongoose).
//
// - Serves the page + /health even if Mongo is briefly down (the
//   Goin Global lesson: never exit on a database hiccup).
// - Page copy is the fan-page artifact verbatim, plus a fan-club
//   signup form and a public fan count. Signups live in Mongo
//   (db 'dolo45-fan-page' on the shared Tap In Atlas cluster).
// - Admin (the fan list) is Dolo45 ONLY, via his Tap In login
//   (see src/tapin.js).
require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const config = require('./src/config');
const { connectDb, dbStatus } = require('./src/db');
const { connectUrl } = require('./src/tapin');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// /health and /api/health — db status, never crashes when Mongo is down.
function healthPayload() {
  return { ok: true, db: dbStatus(), app: 'dolo45-fan-page' };
}
app.get('/health', (req, res) => res.json(healthPayload()));
app.get('/api/health', (req, res) => res.json(healthPayload()));

// Where "Sign in with Tap In" goes (the client reads this so the
// connect URL is never hard-coded in two places).
app.get('/api/config', (req, res) => res.json({
  connectUrl: connectUrl(),
  publicUrl: config.publicUrl,
}));

app.use('/api', require('./src/routes/fanclub'));
app.use('/api/admin', require('./src/routes/admin'));

// Page fallback — everything else serves the fan page.
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// JSON errors, never HTML stack traces.
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Bad JSON' });
  }
  console.error('server error', err);
  return res.status(500).json({ error: 'Something went wrong' });
});

// Start listening FIRST, then connect to Mongo in the background.
const server = app.listen(config.port, () => {
  console.log(`[dolo45-fan-page] listening on ${config.port}`);
  connectDb();
});

module.exports = { app, server };
