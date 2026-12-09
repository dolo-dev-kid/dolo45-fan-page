// Dolo45 Fan Page — fan club routes (public).
//
// POST /api/fan-club { name, email } — join the fan club. Name and
// email are both required; email is validated and deduped
// case-insensitively (one signup per email). Saves { name, email,
// joinedAt } to the `fans` collection. When Mongo is not configured
// or is down, answers with a clear error and the page still loads.
// GET /api/fan-club/count — public fan count. When Mongo is down it
// answers { count: 0, db: 'disconnected' } so the page hides the
// count instead of erroring.
const express = require('express');
const { Fan } = require('../models');
const { isConnected, dbStatus } = require('../db');

const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cleanName(v) {
  return typeof v === 'string' ? v.trim().slice(0, 80) : '';
}
function cleanEmail(v) {
  return typeof v === 'string' ? v.trim().toLowerCase().slice(0, 120) : '';
}

router.post('/fan-club', async (req, res) => {
  const name = cleanName(req.body && req.body.name);
  const email = cleanEmail(req.body && req.body.email);
  if (!name) return res.status(400).json({ error: 'Your name is required.' });
  if (!email || !EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'A valid email is required.' });
  }
  if (!isConnected()) {
    return res.status(503).json({ error: 'Fan club signups are unavailable right now — please try again in a moment.' });
  }
  try {
    const existing = await Fan.findOne({ email }).lean();
    if (existing) {
      return res.status(409).json({ error: 'That email is already in the fan club.' });
    }
    const fan = await Fan.create({ name, email });
    return res.status(201).json({ ok: true, name: fan.name, joinedAt: fan.joinedAt });
  } catch (e) {
    // Unique-index race: same email slipped in between the check and the insert.
    if (e && e.code === 11000) {
      return res.status(409).json({ error: 'That email is already in the fan club.' });
    }
    return res.status(500).json({ error: 'Could not save that signup — please try again.' });
  }
});

router.get('/fan-club/count', async (req, res) => {
  if (!isConnected()) return res.json({ count: 0, db: dbStatus() });
  try {
    const count = await Fan.countDocuments();
    return res.json({ count, db: dbStatus() });
  } catch (e) {
    return res.status(500).json({ error: 'Could not load the fan count.' });
  }
});

module.exports = router;
