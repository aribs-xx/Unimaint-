const mongoose = require('mongoose');

const approvalSchema = new mongoose.Schema({
  reportId:     { type: mongoose.Schema.Types.ObjectId, required: true },
  reportType:   { type: String, enum: ['hostel','academic'], required: true },
  approver:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  approverRole: { type: String, required: true },
  decision:     { type: String, enum: ['approved','declined'], required: true },
  note:         { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Approval', approvalSchema);