// Dolo45 Fan Page — config. Port = PORT or 3000; db name via
// MONGO_DB_NAME, default 'dolo45-fan-page' on the shared Tap In
// Atlas cluster.

function envInt(name, fallback) {
  const v = parseInt(process.env[name], 10);
  return Number.isFinite(v) ? v : fallback;
}

const config = {
  port: envInt('PORT', 3000),
  mongoUri: process.env.MONGODB_URI || '',
  mongoDbName: process.env.MONGO_DB_NAME || 'dolo45-fan-page',
  jwtSecret: process.env.JWT_SECRET || 'dolo45-fan-page-dev-secret-change-me',
  tapinWebBase: (process.env.TAPIN_WEB_BASE || 'https://tap-in-cakt.onrender.com').replace(/\/$/, ''),
  tapinApiBase: (process.env.TAPIN_API_BASE || 'https://tap-in-backend-12hv.onrender.com').replace(/\/$/, ''),
  publicUrl: (process.env.PUBLIC_URL || 'https://dolo45-fan-page.onrender.com').replace(/\/$/, ''),
};

if (!config.mongoUri) console.warn('[dolo45-fan-page] WARNING: MONGODB_URI is not set');
if (config.jwtSecret === 'dolo45-fan-page-dev-secret-change-me') {
  console.warn('[dolo45-fan-page] WARNING: using dev JWT_SECRET — set a real one in production');
}

module.exports = config;
