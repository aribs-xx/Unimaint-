const express     = require('express');
const router      = express.Router();
const verifyToken  = require('../middleware/verifyToken');
const roleGuard   = require('../middleware/roleGuard');
const { createReport, getMyReports } = require('../controllers/hostelReport.controller');

router.post('/',   verifyToken, roleGuard('student'), createReport);
router.get('/my',  verifyToken, roleGuard('student'), getMyReports);

module.exports = router;
