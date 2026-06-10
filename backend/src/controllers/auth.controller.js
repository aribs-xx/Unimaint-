const bcrypt        = require('bcryptjs');
const User          = require('../models/User');
const generateToken = require('../utils/generateToken');
const { success, error } = require('../utils/apiResponse');

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const {
      fullName, email, password, role,
      matricOrStaffId, department, hostelBlock, roomNumber
    } = req.body;

    if (!fullName || !email || !password || !role) {
      return error(res, 'Please fill in all required fields', 400);
    }

    // Only students and staff can self-register
    const selfRegisterRoles = ['student', 'staff'];
    if (!selfRegisterRoles.includes(role)) {
      return error(res, 'This role must be created by a system administrator', 403);
    }

    // Staff must provide the correct registration code
    if (role === 'staff') {
  const { registrationCode } = req.body;
  const validCode = process.env.STAFF_REGISTRATION_CODE;
  if (!registrationCode) {
    return error(res, 'A staff registration code is required to register as staff.', 400);
    }
  if (registrationCode.trim() !== validCode) {
    return error(res, 'Invalid staff registration code. Please contact your administrator.', 403);
    }
  }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return error(res, 'Email already registered', 409);

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      fullName,
      email:           email.toLowerCase(),
      passwordHash,
      role,
      matricOrStaffId: matricOrStaffId || '',
      department:      department      || '',
      hostelBlock:     hostelBlock     || '',
      roomNumber:      roomNumber      || '',
    });

    const token = generateToken({
      id:    user._id,
      role:  user.role,
      email: user.email,
    });

    return success(res, {
      token,
      user: {
        id:       user._id,
        fullName: user.fullName,
        email:    user.email,
        role:     user.role,
      },
    }, 'Registration successful', 201);

  } catch (err) {
    console.error('Register error:', err.message);
    if (err.code === 11000) return error(res, 'Email already registered', 409);
    return error(res, 'Registration failed: ' + err.message, 500);
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return error(res, 'Email and password are required', 400);
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user)          return error(res, 'Invalid email or password', 401);
    if (!user.isActive) return error(res, 'Account is deactivated', 403);

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return error(res, 'Invalid email or password', 401);

    const token = generateToken({
      id:    user._id,
      role:  user.role,
      email: user.email,
    });

    return success(res, {
      token,
      user: {
        id:       user._id,
        fullName: user.fullName,
        email:    user.email,
        role:     user.role,
      },
    }, 'Login successful');

  } catch (err) {
    console.error('Login error:', err.message);
    return error(res, 'Login failed: ' + err.message, 500);
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-passwordHash');
    if (!user) return error(res, 'User not found', 404);
    return success(res, {
      user: {
        id:          user._id,
        fullName:    user.fullName,
        email:       user.email,
        role:        user.role,
        department:  user.department,
        hostelBlock: user.hostelBlock,
        roomNumber:  user.roomNumber,
      }
    });
  } catch (err) {
    console.error('GetMe error:', err.message);
    return error(res, 'Could not fetch user', 500);
  }
};

module.exports = { register, login, getMe };