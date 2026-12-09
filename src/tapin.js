// Dolo45 Fan Page — Tap In admin auth (trifecta pattern, proven by
// Bangas-Only and Dolo Bio).
//
// Flow (shared contract — do NOT rename or reshape):
//   "Sign in with Tap In" -> Tap In /connect?app=dolo45-fan-page&
//   redirect_uri=<this page URL> -> Tap In hands the user's Tap In
//   JWT back in the URL fragment (#token=...) -> this server
//   validates it against Tap In GET /api/auth/me -> if the username
//   is exactly "Dolo45" (exact match, case-sensitive) the server
//   issues its own short-lived admin JWT. Any other username —
//   including the banned lowercase "dolo45" account — is denied.
//
// The Tap In token is NEVER logged, printed, or stored: it is used
// once for validation and then dropped. Only the fan page app's own
// short-lived admin JWT is kept (client-side, sessionStorage).
//
// NOTE FOR DEPLOY: Tap In's /connect whitelist (frontend
// src/pages/Connect.jsx TRIFECTA_APPS) and the ALLOWED_ORIGINS list
// in backend/server.js do NOT include dolo45-fan-page yet. Add
// "dolo45-fan-page": { displayName: "Dolo45 Fan Page",
// redirectUri: "https://dolo45-fan-page.onrender.com" } to
// TRIFECTA_APPS and the origin to ALLOWED_ORIGINS, or admin sign-in
// cannot complete in production. That is a Tap In-side change.
const jwt = require('jsonwebtoken');
const config = require('./config');

const ADMIN_USERNAME = 'Dolo45'; // exact match, case-sensitive. No other admin.
const ADMIN_SESSION_TTL = '15m';

// Validate a Tap In JWT against Tap In /api/auth/me.
// Returns the username on success, null when invalid (401),
// unreachable, or the response has no usable username.
// `fetchFn` is injectable so tests can stub Tap In. Never logs the token.
async function validateTapInToken(token, fetchFn) {
  if (!token || typeof token !== 'string') return null;
  const fetchImpl = fetchFn || fetch;
  try {
    const res = await fetchImpl(`${config.tapinApiBase}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const body = await res.json();
    return body && typeof body.username === 'string' && body.username ? body.username : null;
  } catch (e) {
    return null;
  }
}

// Pure gating decision — the heart of the exclusive-admin rule.
// Returns true ONLY for the exact username "Dolo45".
function isAdminUsername(username) {
  return username === ADMIN_USERNAME;
}

// Exchange a validated Tap In login for a fan page admin session.
// Returns { token, username } for Dolo45, or null for anyone else.
async function loginWithTapInToken(tapinToken, fetchFn) {
  const username = await validateTapInToken(tapinToken, fetchFn);
  if (!isAdminUsername(username)) return null;
  const token = jwt.sign({ username, admin: true }, config.jwtSecret, { expiresIn: ADMIN_SESSION_TTL });
  return { token, username };
}

// Express middleware: require a valid fan page admin session JWT.
function requireAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Admin sign-in required' });
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    if (!payload || payload.admin !== true || !isAdminUsername(payload.username)) {
      return res.status(403).json({ error: 'Admin access is for Dolo45 only' });
    }
    req.admin = { username: payload.username };
    return next();
  } catch (e) {
    return res.status(401).json({ error: 'Admin session expired — sign in again' });
  }
}

// "Sign in with Tap In" URL for this fan page app.
function connectUrl() {
  const params = new URLSearchParams({
    app: 'dolo45-fan-page',
    redirect_uri: config.publicUrl,
  });
  return `${config.tapinWebBase}/connect?${params.toString()}`;
}

module.exports = {
  ADMIN_USERNAME,
  validateTapInToken,
  isAdminUsername,
  loginWithTapInToken,
  requireAdmin,
  connectUrl,
};
