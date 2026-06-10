const express     = require('express');
const router      = express.Router();
const verifyToken  = require('../middleware/verifyToken');
const roleGuard   = require('../middleware/roleGuard');
const {
  getAllUsers, createUser, toggleUser, deleteUser,
  getPorters, getStaffCode, updateStaffCode
} = require('../controllers/user.controller');

router.get('/',              verifyToken, roleGuard('super_admin'), getAllUsers);
router.post('/',             verifyToken, roleGuard('super_admin'), createUser);
router.patch('/:id/toggle',  verifyToken, roleGuard('super_admin'), toggleUser);
router.delete('/:id',        verifyToken, roleGuard('super_admin'), deleteUser);
router.get('/porters', verifyToken, roleGuard('student'), getPorters);
router.get('/staff-code',    verifyToken, roleGuard('super_admin'), getStaffCode);
router.patch('/staff-code',  verifyToken, roleGuard('super_admin'), updateStaffCode);

module.exports = router;