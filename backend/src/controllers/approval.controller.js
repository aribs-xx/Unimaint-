const HostelReport   = require('../models/HostelReport');
const AcademicReport = require('../models/AcademicReport');
const Approval       = require('../models/Approval');
const { success, error } = require('../utils/apiResponse');

const HOSTEL_NEXT_STATUS = {
  porter:      'porter_approved',
  head_porter: 'head_porter_approved',
  super_admin: 'final_approved',
};

const ACADEMIC_NEXT_STATUS = {
  hod:         'hod_approved',
  super_admin: 'final_approved',
};

const HOSTEL_INBOX_STATUS = {
  porter:      'pending',
  head_porter: 'porter_approved',
  super_admin: 'head_porter_approved',
};

const getHostelInbox = async (req, res) => {
  try {
    const statusMap = {
      porter:      'pending',
      head_porter: 'porter_approved',
      super_admin: 'head_porter_approved',
    };
    const status = statusMap[req.user.role];
    if (!status) return error(res, 'Not authorized', 403);

    let query = { status };

    // Porters only see reports assigned to them OR unassigned reports
    if (req.user.role === 'porter') {
      query = {
        status,
        $or: [
          { assignedPorter: req.user.id },
          { assignedPorter: null },
          { assignedPorter: { $exists: false } },
        ]
      };
    }

    const reports = await HostelReport.find(query)
      .populate('student', 'fullName email hostelBlock roomNumber')
      .populate('assignedPorter', 'fullName email')
      .sort({ createdAt: -1 });

    return success(res, { reports });
  } catch (err) {
    return error(res, 'Failed to fetch inbox');
  }
};

const getAcademicInbox = async (req, res) => {
  try {
    const statusMap = { hod: 'pending', super_admin: 'hod_approved' };
    const status = statusMap[req.user.role];
    if (!status) return error(res, 'Not authorized', 403);
    const reports = await AcademicReport.find({ status })
      .populate('staff', 'fullName email department')
      .sort({ createdAt: -1 });
    return success(res, { reports });
  } catch (err) {
    return error(res, 'Failed to fetch academic inbox');
  }
};

const decide = async (req, res) => {
  try {
    const { reportId, reportType, decision, note } = req.body;
    if (!reportId || !decision || !reportType) {
      return error(res, 'reportId, reportType and decision are required', 400);
    }
    const isHostel = reportType === 'hostel';
    const Model    = isHostel ? HostelReport : AcademicReport;
    const nextMap  = isHostel ? HOSTEL_NEXT_STATUS : ACADEMIC_NEXT_STATUS;
    const report   = await Model.findById(reportId);
    if (!report) return error(res, 'Report not found', 404);
    const newStatus = decision === 'approved' ? nextMap[req.user.role] : 'declined';
    await Model.findByIdAndUpdate(reportId, { status: newStatus });
    await Approval.create({
      reportId,
      reportType,
      approver:     req.user.id,
      approverRole: req.user.role,
      decision,
      note: note || '',
    });
    // Send email notification to report submitter
try {
  const { sendEmail, reportStatusEmail } = require('../services/email.service');
  const User = require('../models/User');

  // Get the report and submitter
  const updatedReport = await Model.findById(reportId).populate(
    isHostel ? 'student' : 'staff', 'fullName email'
  );
  const submitter = isHostel ? updatedReport?.student : updatedReport?.staff;

  if (submitter?.email) {
    const emailContent = reportStatusEmail(
      submitter.fullName,
      updatedReport.title,
      newStatus,
      req.user.role
    );
    if (emailContent) {
      await sendEmail({ to: submitter.email, ...emailContent });
    }
  }
} catch (emailErr) {
  console.error('Email notification error:', emailErr.message);
  // Don't fail the request if email fails
}
    return success(res, { newStatus }, `Report ${decision} successfully`);
  } catch (err) {
    console.error(err);
    return error(res, 'Failed to process approval: ' + err.message);
  }
};

const getStats = async (req, res) => {
  try {
    const hostelReports   = await HostelReport.find({}).populate('student','fullName email');
    const academicReports = await AcademicReport.find({}).populate('staff','fullName email');
    const allReports      = [...hostelReports, ...academicReports];

    const statusBreakdown = [
      { name: 'Pending',     value: allReports.filter(r => r.status === 'pending').length,              color: '#F59E0B' },
      { name: 'In Progress', value: allReports.filter(r => !['pending','final_approved','declined'].includes(r.status)).length, color: '#8B5CF6' },
      { name: 'Approved',    value: allReports.filter(r => r.status === 'final_approved').length,        color: '#3B6D11' },
      { name: 'Declined',    value: allReports.filter(r => r.status === 'declined').length,              color: '#EF4444' },
    ];

    const trackComparison = [
      {
        track:    'Hostel',
        Pending:  hostelReports.filter(r => r.status === 'pending').length,
        Approved: hostelReports.filter(r => r.status === 'final_approved').length,
        Declined: hostelReports.filter(r => r.status === 'declined').length,
      },
      {
        track:    'Academic',
        Pending:  academicReports.filter(r => r.status === 'pending').length,
        Approved: academicReports.filter(r => r.status === 'final_approved').length,
        Declined: academicReports.filter(r => r.status === 'declined').length,
      },
    ];

    const monthlyTrend = [];
    for (let i = 5; i >= 0; i--) {
      const date  = new Date();
      date.setMonth(date.getMonth() - i);
      const month = date.toLocaleString('default', { month: 'short' });
      const start = new Date(date.getFullYear(), date.getMonth(), 1);
      const end   = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      monthlyTrend.push({
        month,
        Hostel:   hostelReports.filter(r => new Date(r.createdAt) >= start && new Date(r.createdAt) <= end).length,
        Academic: academicReports.filter(r => new Date(r.createdAt) >= start && new Date(r.createdAt) <= end).length,
      });
    }

    const stats = {
      total:           allReports.length,
      pending:         allReports.filter(r => r.status === 'pending').length,
      approved:        allReports.filter(r => r.status === 'final_approved').length,
      declined:        allReports.filter(r => r.status === 'declined').length,
      inProgress:      allReports.filter(r => !['pending','final_approved','declined'].includes(r.status)).length,
      hostelPending:   hostelReports.filter(r => r.status === 'head_porter_approved').length,
      academicPending: academicReports.filter(r => r.status === 'hod_approved').length,
      hostelTotal:     hostelReports.length,
      academicTotal:   academicReports.length,
    };

    return success(res, { stats, statusBreakdown, trackComparison, monthlyTrend, hostelReports, academicReports });
  } catch (err) {
    console.error(err);
    return error(res, 'Failed to fetch stats');
  }
};

const getPorterHistory = async (req, res) => {
  try {
    const approvals = await Approval.find({ approverRole: 'porter' }).sort({ createdAt: -1 });
    const reportIds = approvals.map(a => a.reportId);
    const reports   = await HostelReport.find({ _id: { $in: reportIds } })
      .populate('student', 'fullName email')
      .sort({ createdAt: -1 });
    return success(res, { reports });
  } catch (err) {
    return error(res, 'Failed to fetch history');
  }
};

const getHeadPorterHistory = async (req, res) => {
  try {
    const approvals = await Approval.find({ approverRole: 'head_porter' }).sort({ createdAt: -1 });
    const reportIds = approvals.map(a => a.reportId);
    const reports   = await HostelReport.find({ _id: { $in: reportIds } })
      .populate('student', 'fullName email')
      .sort({ createdAt: -1 });
    return success(res, { reports });
  } catch (err) {
    return error(res, 'Failed to fetch history');
  }
};

const getHodHistory = async (req, res) => {
  try {
    const approvals = await Approval.find({ approverRole: 'hod' }).sort({ createdAt: -1 });
    const reportIds = approvals.map(a => a.reportId);
    const reports   = await AcademicReport.find({ _id: { $in: reportIds } })
      .populate('staff', 'fullName email')
      .sort({ createdAt: -1 });
    return success(res, { reports });
  } catch (err) {
    return error(res, 'Failed to fetch history');
  }
};

module.exports = {
  getHostelInbox,
  getAcademicInbox,
  decide,
  getStats,
  getPorterHistory,
  getHeadPorterHistory,
  getHodHistory,
};