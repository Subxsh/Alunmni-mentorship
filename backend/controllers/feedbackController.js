const { Feedback, Session, User } = require('../models');
const { Op } = require('sequelize');

/**
 * Submit feedback for a session
 */
exports.submitFeedback = async (req, res, next) => {
  try {
    const { session_id, to_user_id, rating, comments, professionalism, knowledge, communication, timeliness } = req.body;
    const from_user_id = req.user.id;

    // Verify session exists
    const session = await Session.findByPk(session_id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Verify user is part of the session
    if (from_user_id !== session.student_id && from_user_id !== session.alumni_id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to give feedback for this session'
      });
    }

    // Check if feedback already exists
    const existingFeedback = await Feedback.findOne({
      where: {
        session_id,
        from_user_id,
        to_user_id
      }
    });

    if (existingFeedback) {
      return res.status(400).json({
        success: false,
        message: 'Feedback already submitted for this session'
      });
    }

    // Create feedback
    const feedback = await Feedback.create({
      session_id,
      from_user_id,
      to_user_id,
      rating,
      comments,
      professionalism,
      knowledge,
      communication,
      timeliness
    });

    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully',
      feedback
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get feedback for a user
 */
exports.getUserFeedback = async (req, res, next) => {
  try {
    const { id } = req.params;

    const feedback = await Feedback.findAll({
      where: { to_user_id: id },
      include: [
        {
          model: User,
          as: 'fromUser',
          attributes: { exclude: ['password'] }
        }
      ],
      order: [['created_at', 'DESC']]
    });

    // Calculate ratings
    const ratingStats = {
      avgRating: feedback.length > 0 ? (feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length).toFixed(2) : 0,
      avgProfessionalism: feedback.length > 0 ? (feedback.reduce((sum, f) => sum + f.professionalism, 0) / feedback.length).toFixed(2) : 0,
      avgKnowledge: feedback.length > 0 ? (feedback.reduce((sum, f) => sum + f.knowledge, 0) / feedback.length).toFixed(2) : 0,
      avgCommunication: feedback.length > 0 ? (feedback.reduce((sum, f) => sum + f.communication, 0) / feedback.length).toFixed(2) : 0,
      avgTimeliness: feedback.length > 0 ? (feedback.reduce((sum, f) => sum + f.timeliness, 0) / feedback.length).toFixed(2) : 0,
      totalFeedback: feedback.length
    };

    res.json({
      success: true,
      feedback,
      stats: ratingStats
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get feedback given by user
 */
exports.getUserGivenFeedback = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const feedback = await Feedback.findAll({
      where: { from_user_id: userId },
      include: [
        {
          model: User,
          as: 'toUser',
          attributes: { exclude: ['password'] }
        }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      feedback
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get session feedback
 */
exports.getSessionFeedback = async (req, res, next) => {
  try {
    const { session_id } = req.params;

    const feedback = await Feedback.findAll({
      where: { session_id },
      include: [
        {
          model: User,
          as: 'fromUser',
          attributes: ['id', 'name', 'email']
        },
        {
          model: User,
          as: 'toUser',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    res.json({
      success: true,
      feedback
    });
  } catch (error) {
    next(error);
  }
};
