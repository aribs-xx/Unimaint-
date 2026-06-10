const mongoose = require('mongoose');

const hostelReportSchema = new mongoose.Schema({
  student:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedPorter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  title:         { type: String, required: true },
  description:   { type: String, required: true },
  checklistItems:{ type: [String], default: [] },
  status:        { type: String, enum: ['pending','porter_approved','head_porter_approved','final_approved','declined'], default: 'pending' },
  photoUrls:     { type: [String], default: [] },
  hostelBlock:   { type: String, default: '' },
  roomNumber:    { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('HostelReport', hostelReportSchema);