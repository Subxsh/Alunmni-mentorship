const { User, Session, MentorshipRequest, Feedback, Profile, AlumniProfile } = require('../models');
const { Op } = require('sequelize');

/**
 * Get analytics dashboard data
 */
exports.getAnalytics = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const dateRange = {};
    if (startDate) dateRange[Op.gte] = new Date(startDate);
    if (endDate) dateRange[Op.lte] = new Date(endDate);

    // User statistics
    const totalUsers = await User.count();
    const studentCount = await User.count({ where: { role: 'student' } });
    const alumniCount = await User.count({ where: { role: 'alumni' } });
    const adminCount = await User.count({ where: { role: 'admin' } });

    // Mentorship statistics
    const totalRequests = await MentorshipRequest.count(
      dateRange.startDate ? { where: { created_at: dateRange } } : {}
    );
    const acceptedRequests = await MentorshipRequest.count({
      where: { status: 'accepted', ...dateRange }
    });
    const rejectedRequests = await MentorshipRequest.count({
      where: { status: 'rejected', ...dateRange }
    });
    const pendingRequests = await MentorshipRequest.count({
      where: { status: 'pending', ...dateRange }
    });

    // Session statistics
    const totalSessions = await Session.count(
      dateRange.startDate ? { where: { created_at: dateRange } } : {}
    );
    const completedSessions = await Session.count({
      where: { status: 'completed', ...dateRange }
    });

    // Feedback statistics
    const totalFeedback = await Feedback.count(
      dateRange.startDate ? { where: { created_at: dateRange } } : {}
    );

    // Average ratings
    const avgRating = await Feedback.findOne({
      attributes: [
        [require('sequelize').fn('AVG', require('sequelize').col('rating')), 'avg_rating']
      ],
      ...(dateRange.startDate && { where: { created_at: dateRange } })
    });

    res.json({
      success: true,
      analytics: {
        users: {
          total: totalUsers,
          students: studentCount,
          alumni: alumniCount,
          admins: adminCount
        },
        mentorship: {
          totalRequests,
          accepted: acceptedRequests,
          rejected: rejectedRequests,
          pending: pendingRequests,
          acceptanceRate: totalRequests > 0 ? ((acceptedRequests / totalRequests) * 100).toFixed(2) : 0
        },
        sessions: {
          total: totalSessions,
          completed: completedSessions,
          completionRate: totalSessions > 0 ? ((completedSessions / totalSessions) * 100).toFixed(2) : 0
        },
        feedback: {
          total: totalFeedback,
          avgRating: avgRating?.dataValues?.avg_rating || 0
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user statistics by role
 */
exports.getUserStats = async (req, res, next) => {
  try {
    const usersByRole = await User.findAll({
      attributes: [
        'role',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      group: ['role'],
      raw: true
    });

    res.json({
      success: true,
      stats: usersByRole
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get top alumni (by mentoring activity)
 */
exports.getTopAlumni = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    const topAlumni = await User.findAll({
      where: { role: 'alumni' },
      attributes: { exclude: ['password'] },
      include: [
        {
          model: Profile
        },
        {
          model: AlumniProfile
        },
        {
          model: MentorshipRequest,
          as: 'mentorshipRequestsAsAlumni',
          attributes: [],
          required: false
        }
      ],
      raw: true,
      subQuery: false,
      order: [
        [require('sequelize').fn('COUNT', require('sequelize').col('mentorshipRequestsAsAlumni.id')), 'DESC']
      ],
      group: ['User.id', 'Profile.id', 'AlumniProfile.id'],
      limit: parseInt(limit)
    });

    res.json({
      success: true,
      alumni: topAlumni
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get system health report
 */
exports.getHealthReport = async (req, res, next) => {
  try {
    const report = {
      database: {
        status: 'connected',
        timestamp: new Date()
      },
      users: await User.count(),
      sessions: await Session.count(),
      resources: await require('../models').Resource.count(),
      feedback: await Feedback.count()
    };

    res.json({
      success: true,
      report
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get detailed mentorship report
 */
exports.getMentorshipReport = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const dateRange = {};
    if (startDate) dateRange[Op.gte] = new Date(startDate);
    if (endDate) dateRange[Op.lte] = new Date(endDate);

    const report = await MentorshipRequest.findAll({
      where: dateRange,
      include: [
        {
          model: User,
          as: 'student',
          attributes: ['id', 'name', 'email']
        },
        {
          model: User,
          as: 'alumni',
          attributes: ['id', 'name', 'email']
        },
        {
          model: Session,
          attributes: ['id', 'status', 'session_date']
        }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      report
    });
  } catch (error) {
    next(error);
  }
};
