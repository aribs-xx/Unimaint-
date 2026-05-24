const bcrypt = require('bcryptjs');
const User   = require('../models/User');
const { success, error } = require('../utils/apiResponse');

// GET /api/users  — list all users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-passwordHash').sort({ createdAt: -1 });
    return success(res, { users });
  } catch (err) {
    return error(res, 'Failed to fetch users');
  }
};

// POST /api/users  — admin creates a user
const createUser = async (req, res) => {
  try {
    const { fullName, email, password, role, department, hostelBlock, roomNumber } = req.body;

    if (!fullName || !email || !password || !role) {
      return error(res, 'Full name, email, password and role are required', 400);
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return error(res, 'Email already registered', 409);

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      fullName,
      email:        email.toLowerCase(),
      passwordHash,
      role,
      department:   department || '',
      hostelBlock:  hostelBlock || '',
      roomNumber:   roomNumber || '',
    });

    return success(res, {
      user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role }
    }, 'User created successfully', 201);
  } catch (err) {
    console.error(err);
    if (err.code === 11000) return error(res, 'Email already registered', 409);
    return error(res, 'Failed to create user: ' + err.message);
  }
};

// PATCH /api/users/:id/toggle  — activate or deactivate
const toggleUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return error(res, 'User not found', 404);
    user.isActive = !user.isActive;
    await user.save();
    return success(res, { isActive: user.isActive }, `User ${user.isActive ? 'activated' : 'deactivated'}`);
  } catch (err) {
    return error(res, 'Failed to update user');
  }
};

// DELETE /api/users/:id
const deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    return success(res, {}, 'User deleted successfully');
  } catch (err) {
    return error(res, 'Failed to delete user');
  }
};

module.exports = { getAllUsers, createUser, toggleUser, deleteUser };