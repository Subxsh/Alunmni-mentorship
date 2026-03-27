// GET /api/alumni/profile/:userId
exports.getAlumniProfileFields = async (req, res) => {
  try {
    const { userId } = req.params;
    const [result] = await sequelize.query(
      `SELECT u.name, u.email, a.company, a.designation, a.years_of_experience, a.place, a.specialization, a.passout_year
       FROM users u
       LEFT JOIN alumni a ON u.id = a.user_id
       WHERE u.id = ?`,
      { replacements: [userId], type: sequelize.QueryTypes.SELECT }
    );
    if (!result) return res.status(404).json({ success: false, message: 'Profile not found' });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching profile', error: err.message });
  }
};
// Update alumni table fields directly (admin or alumni)
exports.updateAlumniProfileFields = async (req, res, next) => {
  try {
    const { userId } = req.params;
    // Only allow alumni themselves or admin to update
    const requester = req.user;
    if (!requester || (parseInt(userId) !== requester.id && requester.role !== 'admin')) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this profile'
      });
    }

    // Get or create alumni record
    let [alumni, created] = await require('../models').Alumni.findOrCreate({
      where: { user_id: userId },
      defaults: { user_id: userId }
    });

    // Update alumni table fields
    const { company, designation, years_of_experience, place, specialization, passout_year } = req.body;
    const updates = {};
    if (company !== undefined) updates.company = company;
    if (designation !== undefined) updates.designation = designation;
    if (years_of_experience !== undefined) updates.years_of_experience = parseInt(years_of_experience) || 0;
    if (place !== undefined) updates.place = place;
    if (specialization !== undefined) updates.specialization = specialization;
    if (passout_year !== undefined) updates.passout_year = parseInt(passout_year) || null;

    await alumni.update(updates);
    await alumni.reload({ include: [{ model: require('../models').User, attributes: ['id', 'name', 'email', 'role'] }] });

    return res.json({
      success: true,
      message: 'Alumni profile updated successfully',
      alumni
    });
  } catch (error) {
    console.error('Error updating alumni profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update alumni profile',
      error: error.message
    });
  }
};
const { User, Alumni, Student, Admin, AlumniProfile, Profile, sequelize } = require('../models');
const { Op } = require('sequelize');

// Demo alumni data for when database is not connected
const demoAlumni = [
  {
    id: 2,
    name: 'Subash',
    email: 'alumni1@alumni.com',
    role: 'alumni',
    is_active: true,
    created_at: new Date('2023-01-15'),
    Profile: {
      user_id: 2,
      bio: 'Passionate full-stack developer with expertise in modern web technologies. Love mentoring junior developers.',
      skills: ['React', 'Node.js', 'TypeScript', 'MongoDB', 'AWS', 'Docker', 'JavaScript'],
      company: 'Tech Innovations Inc.',
      designation: 'Senior Software Engineer',
      phone: '+1-555-0101',
      location: 'India'
    },
    AlumniProfile: {
      user_id: 2,
      graduation_year: 2020,
      industry: 'Technology',
      experience_years: 4,
      specialization: 'Full Stack Web Development',
      mentoring_capacity: 5
    }
  },
  {
    id: 4,
    name: 'Sarah Johnson',
    email: 'sarah.johnson@alumni.com',
    role: 'alumni',
    is_active: true,
    created_at: new Date('2023-02-20'),
    Profile: {
      user_id: 4,
      bio: 'Data science enthusiast with 8 years of experience',
      skills: ['Python', 'Machine Learning', 'TensorFlow', 'SQL', 'Data Analysis'],
      company: 'Data Analytics Pro',
      designation: 'Lead Data Scientist',
      phone: '+1-555-0102',
      location: 'New York, NY'
    },
    AlumniProfile: {
      user_id: 4,
      graduation_year: 2016,
      industry: 'Data Science',
      experience_years: 8,
      specialization: 'Machine Learning & AI',
      mentoring_capacity: 3
    }
  },
  {
    id: 5,
    name: 'Michael Chen',
    email: 'michael.chen@alumni.com',
    role: 'alumni',
    is_active: true,
    created_at: new Date('2023-03-10'),
    Profile: {
      user_id: 5,
      bio: 'Cloud infrastructure expert',
      skills: ['AWS', 'Docker', 'Kubernetes', 'DevOps', 'Cloud Architecture'],
      company: 'Cloud Systems Ltd.',
      designation: 'Cloud Solutions Architect',
      phone: '+1-555-0103',
      location: 'Seattle, WA'
    },
    AlumniProfile: {
      user_id: 5,
      graduation_year: 2017,
      industry: 'Cloud Computing',
      experience_years: 7,
      specialization: 'Cloud Infrastructure & DevOps',
      mentoring_capacity: 4
    }
  },
  {
    id: 6,
    name: 'Jessica Lee',
    email: 'jessica.lee@alumni.com',
    role: 'alumni',
    is_active: true,
    created_at: new Date('2023-04-05'),
    Profile: {
      user_id: 6,
      bio: 'Product manager with startup experience',
      skills: ['Product Strategy', 'User Research', 'Analytics', 'Agile', 'Leadership'],
      company: 'Startup Ventures',
      designation: 'Senior Product Manager',
      phone: '+1-555-0104',
      location: 'Boston, MA'
    },
    AlumniProfile: {
      user_id: 6,
      graduation_year: 2019,
      industry: 'Technology',
      experience_years: 5,
      specialization: 'Product Management',
      mentoring_capacity: 6
    }
  },
  {
    id: 7,
    name: 'David Kumar',
    email: 'david.kumar@alumni.com',
    role: 'alumni',
    is_active: true,
    created_at: new Date('2023-05-12'),
    Profile: {
      user_id: 7,
      bio: 'Mobile app developer with 10+ years experience',
      skills: ['React Native', 'Swift', 'Kotlin', 'Flutter', 'iOS Development'],
      company: 'Mobile Apps Co.',
      designation: 'Principal Mobile Engineer',
      phone: '+1-555-0105',
      location: 'Austin, TX'
    },
    AlumniProfile: {
      user_id: 7,
      graduation_year: 2015,
      industry: 'Technology',
      experience_years: 10,
      specialization: 'Mobile App Development',
      mentoring_capacity: 4
    }
  },
  {
    id: 8,
    name: 'Emily Rodriguez',
    email: 'emily.rodriguez@alumni.com',
    role: 'alumni',
    is_active: true,
    created_at: new Date('2023-06-08'),
    Profile: {
      user_id: 8,
      bio: 'UI/UX designer passionate about user-centered design',
      skills: ['Figma', 'Design Systems', 'Prototyping', 'User Research', 'Interaction Design'],
      company: 'Design Studios Global',
      designation: 'Lead UX Designer',
      phone: '+1-555-0106',
      location: 'Denver, CO'
    },
    AlumniProfile: {
      user_id: 8,
      graduation_year: 2018,
      industry: 'Design',
      experience_years: 6,
      specialization: 'UX/UI Design',
      mentoring_capacity: 5
    }
  }
];

/**
 * Get all alumni with pagination and filtering
 * NEW ARCHITECTURE: Uses `alumni` table with JOIN to `users` table
 */
exports.getAlumni = async (req, res, next) => {
  try {
    const hasLegacyFilters = ['page', 'limit', 'search', 'specialization', 'industry'].some(
      (key) => req.query[key] !== undefined && req.query[key] !== ''
    );

    // NEW ARCHITECTURE: Simple directory query (Alumni JOIN User)
    if (!hasLegacyFilters) {
      const directoryAlumni = await Alumni.findAll({
        include: [
          {
            model: User,
            attributes: ['name', 'email', 'is_active'],
            where: { is_active: true }
          }
        ],
        attributes: [
          'id',
          'user_id',
          'company',
          'designation',
          'years_of_experience',
          'place',
          'specialization',
          'passout_year'
        ],
        order: [[User, 'name', 'ASC']],
        raw: true,
        nest: true
      });

      // Format response for frontend
      const formattedAlumni = directoryAlumni.map((item) => ({
        id: item.id,
        user_id: item.user_id,
        name: item.User.name,
        email: item.User.email,
        company: item.company,
        designation: item.designation,
        years_of_experience: item.years_of_experience,
        place: item.place,
        specialization: item.specialization,
        passout_year: item.passout_year
      }));

      return res.json(formattedAlumni);
    }

    // LEGACY SUPPORT: Filtered/paginated query using old structure
    const { page = 1, limit = 10, search, specialization, industry } = req.query;
    const offset = (page - 1) * limit;

    // Build where clause for filtering
    const where = { role: 'alumni', is_active: true };
    const alumniWhere = {};

    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } }
      ];
    }

    if (specialization) {
      alumniWhere.specialization = { [Op.like]: `%${specialization}%` };
    }

    if (industry) {
      alumniWhere.industry = { [Op.like]: `%${industry}%` };
    }

    // Query database
    const { count, rows } = await User.findAndCountAll({
      where,
      include: [
        {
          model: Profile,
          attributes: ['bio', 'skills', 'company', 'designation', 'phone', 'location', 'linkedin_url']
        },
        {
          model: AlumniProfile,
          where: Object.keys(alumniWhere).length > 0 ? alumniWhere : undefined,
          required: true,
          attributes: ['graduation_year', 'industry', 'experience_years', 'specialization', 'mentoring_capacity', 'is_mentor_approved']
        }
      ],
      limit: parseInt(limit),
      offset: offset,
      distinct: true,
      attributes: ['id', 'name', 'email', 'role', 'is_active', 'created_at']
    });

    return res.json({
      success: true,
      data: rows,
      total: count,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching alumni:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch alumni',
      error: error.message
    });
  }
};

/**
 * Get single alumni profile with reviews
 */
exports.getAlumniDetail = async (req, res, next) => {
  try {
    const { id } = req.params;

    const alumni = await User.findOne({
      where: { id, role: 'alumni' },
      include: [
        {
          model: Profile,
          attributes: ['bio', 'skills', 'company', 'designation', 'phone', 'location', 'linkedin_url', 'profile_picture']
        },
        {
          model: AlumniProfile,
          attributes: ['graduation_year', 'industry', 'experience_years', 'specialization', 'mentoring_capacity', 'availability', 'is_mentor_approved']
        }
      ],
      attributes: ['id', 'name', 'email', 'role', 'is_active', 'created_at']
    });

    if (!alumni) {
      return res.status(404).json({
        success: false,
        message: 'Alumni not found'
      });
    }

    return res.json({
      success: true,
      alumni
    });
  } catch (error) {
    console.error('Error fetching alumni detail:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch alumni details'
    });
  }
};

/**
 * Get alumni statistics (admin only)
 */
exports.getAlumniStats = async (req, res, next) => {
  try {
    const totalAlumni = await User.count({
      where: { role: 'alumni', is_active: true }
    });

    const approvedMentors = await AlumniProfile.count({
      where: { is_mentor_approved: true }
    });

    // Get alumni grouped by industry
    const alumniByIndustry = await AlumniProfile.findAll({
      attributes: [
        'industry',
        [sequelize.fn('COUNT', sequelize.col('industry')), 'count']
      ],
      group: ['industry'],
      raw: true
    });

    return res.json({
      success: true,
      stats: {
        totalAlumni,
        approvedMentors,
        alumniByIndustry
      }
    });
  } catch (error) {
    console.error('Error fetching alumni stats:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch alumni statistics'
    });
  }
};

/**
 * Update alumni profile
 */
exports.updateAlumni = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    // Ensure user can only update their own profile
    if (parseInt(id) !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this profile'
      });
    }

    // Verify user is alumni
    const user = await User.findOne({
      where: { id, role: 'alumni' }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Alumni not found'
      });
    }

    // Get or create alumni record
    let [alumni, created] = await Alumni.findOrCreate({
      where: { user_id: id },
      defaults: { user_id: id }
    });

    // Update alumni table fields
    const { company, designation, years_of_experience, place, specialization, passout_year } = req.body;

    const updates = {};
    if (company !== undefined) updates.company = company;
    if (designation !== undefined) updates.designation = designation;
    if (years_of_experience !== undefined) updates.years_of_experience = parseInt(years_of_experience) || 0;
    if (place !== undefined) updates.place = place;
    if (specialization !== undefined) updates.specialization = specialization;
    if (passout_year !== undefined) updates.passout_year = parseInt(passout_year) || null;

    await alumni.update(updates);

    // Reload to get fresh data
    await alumni.reload({ include: [{ model: User, attributes: ['id', 'name', 'email', 'role'] }] });

    return res.json({
      success: true,
      message: 'Alumni profile updated successfully',
      alumni
    });
  } catch (error) {
    console.error('Error updating alumni profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update alumni profile',
      error: error.message
    });
  }
};

/**
 * Approve alumni as mentor (admin only)
 */
exports.approveMentor = async (req, res, next) => {
  try {
    const { id } = req.params;

    const alumniProfile = await AlumniProfile.findOne({
      where: { user_id: id }
    });

    if (!alumniProfile) {
      return res.status(404).json({
        success: false,
        message: 'Alumni profile not found'
      });
    }

    alumniProfile.is_mentor_approved = true;
    await alumniProfile.save();

    return res.json({
      success: true,
      message: 'Alumni approved as mentor'
    });
  } catch (error) {
    console.error('Error approving mentor:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to approve mentor'
    });
  }
};
