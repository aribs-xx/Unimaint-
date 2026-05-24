const express     = require('express');
const router      = express.Router();
const verifyToken  = require('../middleware/verifyToken');
const roleGuard   = require('../middleware/roleGuard');
const { createReport, getMyReports, getPendingReports, getFinalPending } = require('../controllers/academicReport.controller');

router.post('/',              verifyToken, roleGuard('staff'), createReport);
router.get('/my',             verifyToken, roleGuard('staff'), getMyReports);
router.get('/pending',        verifyToken, roleGuard('hod'), getPendingReports);
router.get('/final-pending',  verifyToken, roleGuard('super_admin'), getFinalPending);

module.exports = router;