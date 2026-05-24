const mongoose = require('mongoose');

const academicReportSchema = new mongoose.Schema({
  staff:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reportType:    { type: String, enum: ['maintenance','equipment_request','environment'], default: 'maintenance' },
  title:         { type: String, required: true },
  description:   { type: String, required: true },
  department:    { type: String, required: true },
  location:      { type: String, required: true },
  checklistItems:{ type: [String], default: [] },
  fileUrls:      { type: [String], default: [] },
  status:        { type: String, enum: ['pending','hod_approved','final_approved','declined'], default: 'pending' },
}, { timestamps: true });

module.exports = mongoose.model('AcademicReport', academicReportSchema);