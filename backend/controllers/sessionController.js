const { Session, MentorshipRequest, User } = require('../models');
const { Op } = require('sequelize');

/**
 * Schedule a mentorship session
 */
exports.scheduleSession = async (req, res, next) => {
  try {
    const { request_id, session_date, duration_minutes, mode, meeting_link, notes } = req.body;
    const userId = req.user.id;

    // Get request and verify authorization
    const request = await MentorshipRequest.findByPk(request_id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Mentorship request not found'
      });
    }

    if (request.status !== 'accepted') {
      return res.status(400).json({
        success: false,
        message: 'Only accepted requests can be scheduled'
      });
    }

    // Verify user is alumni or admin
    if (userId !== request.alumni_id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only alumni can schedule sessions'
      });
    }

    // Create session
    const session = await Session.create({
      request_id,
      student_id: request.student_id,
      alumni_id: request.alumni_id,
      session_date: new Date(session_date),
      duration_minutes: duration_minutes || 60,
      mode: mode || 'video',
      meeting_link,
      notes,
      status: 'scheduled'
    });

    res.status(201).json({
      success: true,
      message: 'Session scheduled successfully',
      session
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get sessions for user (student or alumni)
 */
exports.getSessions = async (req, res, next) => {
  try {
    const { status = 'scheduled' } = req.query;
    const userId = req.user.id;
    const userRole = req.user.role;

    let where = { status };

    if (userRole === 'student') {
      where.student_id = userId;
    } else if (userRole === 'alumni') {
      where.alumni_id = userId;
    }

    const sessions = await Session.findAll({
      where,
      include: [
        {
          model: User,
          as: 'student',
          attributes: { exclude: ['password'] }
        },
        {
          model: User,
          as: 'alumni',
          attributes: { exclude: ['password'] }
        },
        {
          model: MentorshipRequest
        }
      ],
      order: [['session_date', 'ASC']]
    });

    res.json({
      success: true,
      sessions
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get session details
 */
exports.getSessionDetail = async (req, res, next) => {
  try {
    const { id } = req.params;

    const session = await Session.findByPk(id, {
      include: [
        {
          model: User,
          as: 'student',
          attributes: { exclude: ['password'] }
        },
        {
          model: User,
          as: 'alumni',
          attributes: { exclude: ['password'] }
        },
        {
          model: MentorshipRequest
        }
      ]
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    res.json({
      success: true,
      session
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update session status (mark as completed)
 */
exports.updateSessionStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const session = await Session.findByPk(id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    await session.update({ status });

    res.json({
      success: true,
      message: 'Session updated successfully',
      session
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Cancel session
 */
exports.cancelSession = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const session = await Session.findByPk(id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Verify ownership
    if (userId !== session.student_id && userId !== session.alumni_id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this session'
      });
    }

    await session.update({ status: 'cancelled' });

    res.json({
      success: true,
      message: 'Session cancelled successfully'
    });
  } catch (error) {
    next(error);
  }
};
