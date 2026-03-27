const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Profile, AlumniProfile, Alumni, Student } = require('../models');
const { validationResult } = require('express-validator');

/**
 * User Registration Controller
 * Creates new user account with specified role
 */
exports.register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { name, email, password, role } = req.body;

    // Validate password
    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }

    // Check if user already exists in database
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user in database
    const user = await User.create({
      name: name || email.split('@')[0],
      email,
      password: hashedPassword,
      role: role || 'student',
      is_verified: true,
      is_active: true
    });

    // Create empty profile
    await Profile.create({
      user_id: user.id
    });


    // If alumni, create alumni row (NEW TABLE) and alumni profile
    if (user.role === 'alumni') {
      await Alumni.create({ user_id: user.id });
      await AlumniProfile.create({
        user_id: user.id,
        is_mentor_approved: false
      });
    }

    // If student, create student row
    if (user.role === 'student') {
      await Student.create({ user_id: user.id });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_this',
      { expiresIn: process.env.JWT_EXPIRY || '7d' }
    );

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: error.message
    });
  }
};

// Old database-based registration (kept as reference)
exports.registerOld = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { name, email, password, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || 'student'
    });

    // Create empty profile
    await Profile.create({
      user_id: user.id
    });

    // If alumni, create alumni profile
    if (user.role === 'alumni') {
      await AlumniProfile.create({
        user_id: user.id
      });
    }

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * User Login Controller
 * Authenticates user and returns JWT token
 */
exports.login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { email, password } = req.body;

    // Find user in database
    const user = await User.findOne({
      where: { email },
      include: [
        { model: Profile },
        { model: AlumniProfile }
      ]
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if user is active
    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: 'Account is deactivated. Please contact support.'
      });
    }

    // Compare passwords
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }


    // SAFETY: If alumni logs in and no alumni row exists, auto-create
    if (user.role === 'alumni') {
      const alumniRow = await require('../models').Alumni.findOne({ where: { user_id: user.id } });
      if (!alumniRow) {
        await require('../models').Alumni.create({ user_id: user.id });
      }
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_this',
      { expiresIn: process.env.JWT_EXPIRY || '7d' }
    );

    return res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
};

/**
 * Logout Controller
 * Client-side removes token from localStorage
 * This endpoint can be used for server-side token blacklisting if needed
 */
exports.logout = (req, res) => {
  res.json({
    success: true,
    message: 'Logout successful. Please remove token from client.'
  });
};

/**
 * Get current user info
 */
exports.getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] },
      include: [
        { model: Profile },
        { model: AlumniProfile }
      ]
    });

    res.json({
      success: true,
      user
    });
  } catch (error) {
    next(error);
  }
};
