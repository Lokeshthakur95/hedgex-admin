const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, trim: true, index: true, lowercase: true },
  password: { type: String, required: true, trim: true }
}, { timestamps: true });

module.exports = mongoose.model('Admin', adminSchema);
