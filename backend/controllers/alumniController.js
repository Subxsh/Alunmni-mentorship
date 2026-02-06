const { User, AlumniProfile, Profile } = require('../models');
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
 */
exports.getAlumni = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search, specialization, industry } = req.query;
    const offset = (page - 1) * limit;

    // Filter demo alumni
    let filtered = [...demoAlumni];

    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(alum =>
        alum.name.toLowerCase().includes(searchLower) ||
        alum.email.toLowerCase().includes(searchLower)
      );
    }

    if (specialization) {
      filtered = filtered.filter(alum =>
        alum.AlumniProfile?.specialization?.toLowerCase().includes(specialization.toLowerCase())
      );
    }

    if (industry) {
      filtered = filtered.filter(alum =>
        alum.AlumniProfile?.industry?.toLowerCase().includes(industry.toLowerCase())
      );
    }

    // Apply pagination
    const total = filtered.length;
    const paginated = filtered.slice(offset, offset + parseInt(limit));

    return res.json({
      success: true,
      data: paginated,
      total: total,
      pagination: {
        total: total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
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

    // Try to find in demo alumni
    const alumni = demoAlumni.find(alum => alum.id === parseInt(id));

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
    // Demo mode stats calculation
    const totalAlumni = demoAlumni.length;

    const alumniByIndustry = {};
    demoAlumni.forEach(alum => {
      const industry = alum.AlumniProfile?.industry || 'Other';
      alumniByIndustry[industry] = (alumniByIndustry[industry] || 0) + 1;
    });

    const alumniByIndustryArray = Object.entries(alumniByIndustry).map(([industry, count]) => ({
      industry,
      count
    }));

    return res.json({
      success: true,
      stats: {
        totalAlumni,
        approvedMentors: totalAlumni,
        alumniByIndustry: alumniByIndustryArray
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
 * Approve alumni as mentor (admin only)
 */
exports.approveMentor = async (req, res, next) => {
  try {
    const { id } = req.params;

    const alumni = demoAlumni.find(alum => alum.id === parseInt(id));

    if (!alumni) {
      return res.status(404).json({
        success: false,
        message: 'Alumni not found'
      });
    }

    // In demo mode, just mark as mentor approved
    if (alumni.AlumniProfile) {
      alumni.AlumniProfile.is_mentor_approved = true;
    }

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
