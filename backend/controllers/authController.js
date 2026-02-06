const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Profile, AlumniProfile } = require('../models');
const { validationResult } = require('express-validator');

// In-memory user storage for when database is not connected
let registeredUsers = {};
let nextUserId = 100;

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

    // Check if email already exists in registered users or demo users
    const demoUsers = ['student1@alumni.com', 'alumni1@alumni.com', 'admin@alumni.com'];
    if (registeredUsers[email] || demoUsers.includes(email)) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Validate password
    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }

    // Store user in memory (Demo Mode - In-Memory Storage)
    const userId = nextUserId++;
    registeredUsers[email] = {
      id: userId,
      name: name || email.split('@')[0],
      email: email,
      password: password, // Store plaintext for demo (not secure, demo only!)
      role: role || 'student',
      created_at: new Date()
    };

    const token = jwt.sign(
      {
        id: userId,
        email: email,
        name: registeredUsers[email].name,
        role: registeredUsers[email].role
      },
      process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_this',
      { expiresIn: process.env.JWT_EXPIRY || '7d' }
    );

    return res.status(201).json({
      success: true,
      message: 'Registration successful (Demo Mode - In-Memory Storage)',
      token,
      user: {
        id: userId,
        name: registeredUsers[email].name,
        email: email,
        role: registeredUsers[email].role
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

    // Demo credentials (hardcoded for testing)
    const demoUsers = {
      'student1@alumni.com': { password: 'student123', name: 'Student One', role: 'student', id: 1 },
      'alumni1@alumni.com': { password: 'alumni123', name: 'Alumni One', role: 'alumni', id: 2 },
      'admin@alumni.com': { password: 'admin123', name: 'Admin User', role: 'admin', id: 3 }
    };

    // Check registered users first (from registration without database)
    if (registeredUsers[email]) {
      if (registeredUsers[email].password === password) {
        const user = registeredUsers[email];
        const token = jwt.sign(
          {
            id: user.id,
            email: email,
            name: user.name,
            role: user.role
          },
          process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_this',
          { expiresIn: process.env.JWT_EXPIRY || '7d' }
        );

        return res.json({
          success: true,
          message: 'Login successful (Demo Mode - Registered User)',
          token,
          user: {
            id: user.id,
            name: user.name,
            email: email,
            role: user.role
          }
        });
      } else {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }
    }

    // Check demo credentials
    if (demoUsers[email] && demoUsers[email].password === password) {
      const demoUser = demoUsers[email];
      const token = jwt.sign(
        {
          id: demoUser.id,
          email: email,
          name: demoUser.name,
          role: demoUser.role
        },
        process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_this',
        { expiresIn: process.env.JWT_EXPIRY || '7d' }
      );

      return res.json({
        success: true,
        message: 'Login successful (Demo Mode)',
        token,
        user: {
          id: demoUser.id,
          name: demoUser.name,
          email: email,
          role: demoUser.role
        }
      });
    }

    // Try database authentication (if database is available)
    try {
      const user = await User.findOne({
        where: { email },
        include: [
          { model: Profile, as: 'Profile' },
          { model: AlumniProfile, as: 'AlumniProfile' }
        ]
      });

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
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
    } catch (dbError) {
      // Database not available, but credentials don't match registered or demo users
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

  } catch (error) {
    console.error('Login error:', error);
    next(error);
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
