const { MentorshipRequest, User, Profile, AlumniProfile, Session } = require('../models');
const { Op } = require('sequelize');

/**
 * Student sends mentorship request to alumni
 */
exports.sendRequest = async (req, res, next) => {
  try {
    const { alumni_id, message } = req.body;
    const student_id = req.user.id;

    // Validate alumni exists
    const alumni = await User.findOne({
      where: { id: alumni_id, role: 'alumni' }
    });

    if (!alumni) {
      return res.status(404).json({
        success: false,
        message: 'Alumni not found'
      });
    }

    // Check if request already exists
    const existingRequest = await MentorshipRequest.findOne({
      where: {
        student_id,
        alumni_id,
        status: { [Op.in]: ['pending', 'accepted'] }
      }
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: 'Mentorship request already exists'
      });
    }

    // Create request
    const request = await MentorshipRequest.create({
      student_id,
      alumni_id,
      message,
      status: 'pending'
    });

    res.status(201).json({
      success: true,
      message: 'Mentorship request sent successfully',
      request
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Alumni reviews pending requests
 */
exports.getRequests = async (req, res, next) => {
  try {
    const { status = 'pending' } = req.query;
    const alumniId = req.user.id;

    const requests = await MentorshipRequest.findAll({
      where: {
        alumni_id: alumniId,
        status
      },
      include: [
        {
          model: User,
          as: 'student',
          attributes: { exclude: ['password'] },
          include: [{ model: Profile }]
        }
      ],
      order: [['requested_at', 'DESC']]
    });

    res.json({
      success: true,
      requests
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Alumni accepts mentorship request
 */
exports.acceptRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    const alumniId = req.user.id;

    const request = await MentorshipRequest.findOne({
      where: { id, alumni_id: alumniId, status: 'pending' }
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found or already processed'
      });
    }

    await request.update({
      status: 'accepted',
      responded_at: new Date()
    });

    res.json({
      success: true,
      message: 'Mentorship request accepted',
      request
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Alumni rejects mentorship request
 */
exports.rejectRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rejection_reason } = req.body;
    const alumniId = req.user.id;

    const request = await MentorshipRequest.findOne({
      where: {
        id,
        alumni_id: alumniId,
        status: { [Op.in]: ['pending', 'accepted'] }
      }
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found or already processed'
      });
    }

    await request.update({
      status: 'rejected',
      rejection_reason,
      responded_at: new Date()
    });

    const wasAccepted = request.status === 'accepted';

    await request.update({
      status: 'rejected',
      rejection_reason: rejection_reason || (wasAccepted ? 'Cancelled after acceptance by alumni' : 'Declined'),
      responded_at: new Date()
    });

    res.json({
      success: true,
      message: wasAccepted ? 'Mentorship cancelled successfully' : 'Mentorship request rejected',
      request
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get student's mentorship requests
 */
exports.getStudentRequests = async (req, res, next) => {
  try {
    const studentId = req.user.id;

    const requests = await MentorshipRequest.findAll({
      where: { student_id: studentId },
      include: [
        {
          model: User,
          as: 'alumni',
          attributes: { exclude: ['password'] },
          include: [{ model: Profile }, { model: AlumniProfile }]
        },
        {
          model: Session,
          required: false
        }
      ],
      order: [['requested_at', 'DESC']]
    });

    res.json({
      success: true,
      requests
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get request details
 */
exports.getRequestDetail = async (req, res, next) => {
  try {
    const { id } = req.params;

    const request = await MentorshipRequest.findByPk(id, {
      include: [
        {
          model: User,
          as: 'student',
          attributes: { exclude: ['password'] },
          include: [{ model: Profile }]
        },
        {
          model: User,
          as: 'alumni',
          attributes: { exclude: ['password'] },
          include: [{ model: Profile }, { model: AlumniProfile }]
        }
      ]
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    res.json({
      success: true,
      request
    });
  } catch (error) {
    next(error);
  }
};
