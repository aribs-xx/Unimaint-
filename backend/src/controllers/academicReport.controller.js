const AcademicReport = require('../models/AcademicReport');
const { success, error } = require('../utils/apiResponse');

// POST /api/academic-reports
const createReport = async (req, res) => {
  try {
    const { reportType, title, description, department, location, checklistItems } = req.body;
    if (!title || !description || !department || !location) {
      return error(res, 'Please fill in all required fields', 400);
    }
    const report = await AcademicReport.create({
      staff:      req.user.id,
      reportType: reportType || 'maintenance',
      title, description, department, location,
      checklistItems: checklistItems || [],
    });
    return success(res, { report }, 'Report submitted successfully', 201);
  } catch (err) {
    console.error(err);
    return error(res, 'Failed to submit report');
  }
};

// GET /api/academic-reports/my  (staff — own reports)
const getMyReports = async (req, res) => {
  try {
    const reports = await AcademicReport.find({ staff: req.user.id });
    return success(res, { reports });
  } catch (err) {
    return error(res, 'Failed to fetch reports');
  }
};

// GET /api/academic-reports/pending  (HOD — pending reports)
const getPendingReports = async (req, res) => {
  try {
    const reports = await AcademicReport.find({ status: 'pending' });
    return success(res, { reports });
  } catch (err) {
    return error(res, 'Failed to fetch pending reports');
  }
};

// GET /api/academic-reports/final-pending  (super admin)
const getFinalPending = async (req, res) => {
  try {
    const reports = await AcademicReport.find({ status: 'hod_approved' });
    return success(res, { reports });
  } catch (err) {
    return error(res, 'Failed to fetch reports');
  }
};

module.exports = { createReport, getMyReports, getPendingReports, getFinalPending };