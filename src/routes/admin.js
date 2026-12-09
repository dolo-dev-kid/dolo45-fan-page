// Dolo45 Fan Page — admin routes. Dolo45 ONLY (exact username match),
// via his Tap In login. No other admin accounts, no invented
// credentials. The Tap In token is used once for validation and never
// stored; the client keeps only this app's short-lived admin JWT.
const express = require('express');
const { Fan } = require('../models');
const { isConnected } = require('../db');
const { loginWithTapInToken, requireAdmin } = require('../tapin');

const router = express.Router();

function needDb(req, res) {
  if (!isConnected()) {
    res.status(503).json({ error: 'Database unavailable right now — please try again in a moment.' });
    return true;
  }
  return false;
}

// POST /api/admin/login { tapinToken } — validate the Tap In token
// against Tap In /api/auth/me. Dolo45 gets a fan page admin session;
// anyone else (including the banned lowercase dolo45) gets 403.
router.post('/login', async (req, res) => {
  const tapinToken = req.body && req.body.tapinToken;
  if (!tapinToken || typeof tapinToken !== 'string') {
    return res.status(400).json({ error: 'Tap In sign-in required' });
  }
  try {
    const session = await loginWithTapInToken(tapinToken);
    if (!session) return res.status(403).json({ error: 'Admin access is for Dolo45 only' });
    return res.json({ ok: true, username: session.username, token: session.token });
  } catch (err) {
    return res.status(502).json({ error: 'Could not reach Tap In to check the sign-in — try again in a moment.' });
  }
});

// GET /api/admin/me — who is signed in as admin (Bearer fan page JWT).
router.get('/me', requireAdmin, (req, res) => {
  res.json({ username: req.admin.username, admin: true });
});

// GET /api/admin/fans — the fan list, newest first (Dolo45 only).
router.get('/fans', requireAdmin, async (req, res) => {
  if (needDb(req, res)) return;
  try {
    const fans = await Fan.find({}).sort({ joinedAt: -1 }).limit(500).lean();
    return res.json({ count: fans.length, fans });
  } catch (e) {
    return res.status(500).json({ error: 'Could not load the fan list.' });
  }
});

module.exports = router;
