const HostelReport = require('../models/HostelReport');
const { success, error } = require('../utils/apiResponse');

// POST /api/hostel-reports
const createReport = async (req, res) => {
  try {
    const { title, description, checklistItems, hostelBlock, roomNumber, assignedPorter } = req.body;
    if (!title || !description) return error(res, 'Title and description are required', 400);

    const report = await HostelReport.create({
      student:        req.user.id,
      assignedPorter: assignedPorter || null,
      title,
      description,
      checklistItems: checklistItems || [],
      hostelBlock:    hostelBlock || '',
      roomNumber:     roomNumber  || '',
    });

    return success(res, { report }, 'Report submitted successfully', 201);
  } catch (err) {
    console.error(err);
    return error(res, 'Failed to submit report: ' + err.message);
  }
};

// GET /api/hostel-reports/my
const getMyReports = async (req, res) => {
  try {
    const reports = await HostelReport.find({ student: req.user.id });
    return success(res, { reports });
  } catch (err) {
    return error(res, 'Failed to fetch reports');
  }
};

module.exports = { createReport, getMyReports };
