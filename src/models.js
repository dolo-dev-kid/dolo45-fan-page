// Dolo45 Fan Page — Mongoose models.
const mongoose = require('mongoose');

// Fan: one fan-club signup. Email is stored lowercased and unique,
// so one signup per email (case-insensitive dedupe). No invented
// data: rows only ever come from the real signup form.
const fanSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 120 },
  joinedAt: { type: Date, default: Date.now },
}, { timestamps: true });

fanSchema.index({ email: 1 }, { unique: true });

const Fan = mongoose.models.Fan || mongoose.model('Fan', fanSchema);

module.exports = { Fan };
