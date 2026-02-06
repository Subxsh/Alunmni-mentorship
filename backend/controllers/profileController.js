const { User, Profile, AlumniProfile } = require('../models');

// In-memory profile storage for demo mode
let userProfiles = {};
let alumniProfiles = {};

// Demo users for reference
const demoUsers = {
  1: { id: 1, name: 'Student One', email: 'student1@alumni.com', role: 'student' },
  2: { id: 2, name: 'Alumni One', email: 'alumni1@alumni.com', role: 'alumni' },
  3: { id: 3, name: 'Admin User', email: 'admin@alumni.com', role: 'admin' }
};

/**
 * Get user profile
 */
exports.getProfile = async (req, res, next) => {
  try {
    const userId = req.params.id || req.user.id;

    // Try to get from in-memory storage first (demo mode)
    const userProfile = userProfiles[userId];
    const alumniProfile = alumniProfiles[userId];
    
    // Get user from demo users or create minimal user object for registered users
    let user = demoUsers[userId];
    
    // If user not in demo users, use the info from JWT token (for newly registered users)
    if (!user && req.user && req.user.id === userId) {
      user = {
        id: req.user.id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role
      };
    }
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        Profile: userProfile || null,
        AlumniProfile: alumniProfile || null
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile: ' + error.message
    });
  }
};

/**
 * Update user profile
 */
exports.updateProfile = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const userId = req.user.id;
    const { bio, skills, company, designation, phone, location } = req.body;

    // Initialize profile if doesn't exist
    if (!userProfiles[userId]) {
      userProfiles[userId] = {
        user_id: userId,
        bio: '',
        skills: [],
        company: '',
        designation: '',
        phone: '',
        location: ''
      };
    }

    // Handle skills - convert string or array to array
    let skillsArray = [];
    if (typeof skills === 'string' && skills.trim()) {
      skillsArray = skills.split(',').map(s => s.trim()).filter(s => s);
    } else if (Array.isArray(skills)) {
      skillsArray = skills.filter(s => s);
    }

    // Update profile with proper value checking
    userProfiles[userId].bio = (bio || '').toString();
    userProfiles[userId].skills = skillsArray;
    userProfiles[userId].company = (company || '').toString();
    userProfiles[userId].designation = (designation || '').toString();
    userProfiles[userId].phone = (phone || '').toString();
    userProfiles[userId].location = (location || '').toString();

    // If user is alumni, update alumni profile
    if (req.user.role === 'alumni') {
      const { graduation_year, industry, experience_years, specialization } = req.body;
      
      if (!alumniProfiles[userId]) {
        alumniProfiles[userId] = {
          user_id: userId,
          graduation_year: null,
          industry: '',
          experience_years: 0,
          specialization: ''
        };
      }

      alumniProfiles[userId].graduation_year = graduation_year || null;
      alumniProfiles[userId].industry = (industry || '').toString();
      alumniProfiles[userId].experience_years = parseInt(experience_years) || 0;
      alumniProfiles[userId].specialization = (specialization || '').toString();
    }

    // Get the updated user data
    const user = demoUsers[userId] || req.user;
    const response = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      Profile: userProfiles[userId],
      AlumniProfile: alumniProfiles[userId] || null
    };

    return res.json({
      success: true,
      message: 'Profile updated successfully',
      user: response
    });
  } catch (error) {
    console.error('Profile update error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message
    });
  }
};

/**
 * Get all users with pagination and filtering
 */
exports.getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, role, search } = req.query;
    const offset = (page - 1) * limit;

    // Get all demo users filtered by role
    let users = Object.values(demoUsers);
    
    if (role) {
      users = users.filter(u => u.role === role);
    }

    if (search) {
      const searchLower = search.toLowerCase();
      users = users.filter(u => 
        u.name.toLowerCase().includes(searchLower) || 
        u.email.toLowerCase().includes(searchLower)
      );
    }

    // Apply pagination
    const total = users.length;
    const paginatedUsers = users.slice(offset, offset + parseInt(limit));

    // Enrich with profile data
    const enrichedUsers = paginatedUsers.map(user => ({
      ...user,
      Profile: userProfiles[user.id] || null,
      AlumniProfile: alumniProfiles[user.id] || null
    }));

    res.json({
      success: true,
      data: enrichedUsers,
      pagination: {
        total: total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Deactivate user account
 */
exports.deactivateAccount = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // In demo mode, just mark as inactive in memory
    if (demoUsers[userId]) {
      demoUsers[userId].is_active = false;
    }

    res.json({
      success: true,
      message: 'Account deactivated successfully (Demo Mode)'
    });
  } catch (error) {
    next(error);
  }
};
