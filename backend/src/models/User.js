const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  fullName:        { type: String, required: true, trim: true },
  email:           { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash:    { type: String, required: true },
  role:            { type: String, enum: ['student','porter','head_porter','staff','hod','super_admin'], required: true },
  matricOrStaffId: { type: String, default: '' },
  department:      { type: String, default: '' },
  hostelBlock:     { type: String, default: '' },
  roomNumber:      { type: String, default: '' },
  isActive:        { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);