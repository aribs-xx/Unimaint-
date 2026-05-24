const express    = require('express');
const router     = express.Router();
const verifyToken = require('../middleware/verifyToken');
const roleGuard  = require('../middleware/roleGuard');

const {
  getHostelInbox,
  getAcademicInbox,
  decide,
  getStats,
  getPorterHistory,
  getHeadPorterHistory,
  getHodHistory,
} = require('../controllers/approval.controller');

router.get('/hostel-inbox',        verifyToken, roleGuard('porter','head_porter','super_admin'), getHostelInbox);
router.get('/academic-inbox',      verifyToken, roleGuard('hod','super_admin'),                  getAcademicInbox);
router.post('/decide',             verifyToken, roleGuard('porter','head_porter','hod','super_admin'), decide);
router.get('/stats',               verifyToken, roleGuard('super_admin'),                        getStats);
router.get('/porter-history',      verifyToken, roleGuard('porter'),                             getPorterHistory);
router.get('/head-porter-history', verifyToken, roleGuard('head_porter'),                        getHeadPorterHistory);
router.get('/hod-history',         verifyToken, roleGuard('hod'),                                getHodHistory);

module.exports = router;