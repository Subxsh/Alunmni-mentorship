const express = require('express');
const router = express.Router();
const mentorshipController = require('../controllers/mentorshipController');
const verifyToken = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const { body } = require('express-validator');

/**
 * @route   POST /api/mentorship/request
 * @desc    Send mentorship request
 * @auth    Required, Student only
 * @body    { alumni_id, message }
 * @returns { success, message, request }
 */
router.post('/request', verifyToken, authorize('student'), [
  body('alumni_id').isInt().withMessage('Valid alumni_id required'),
  body('message').trim().notEmpty().withMessage('Message is required')
], mentorshipController.sendRequest);

/**
 * @route   GET /api/mentorship/requests
 * @desc    Get mentorship requests for alumni
 * @auth    Required, Alumni only
 * @query   { status }
 * @returns { success, requests }
 */
router.get('/requests', verifyToken, authorize('alumni'), mentorshipController.getRequests);

/**
 * @route   GET /api/mentorship/my-requests
 * @desc    Get student's mentorship requests
 * @auth    Required, Student only
 * @returns { success, requests }
 */
router.get('/my-requests', verifyToken, authorize('student'), mentorshipController.getStudentRequests);

/**
 * @route   GET /api/mentorship/:id
 * @desc    Get request details
 * @auth    Required
 * @returns { success, request }
 */
router.get('/:id', verifyToken, mentorshipController.getRequestDetail);

/**
 * @route   PUT /api/mentorship/:id/accept
 * @desc    Accept mentorship request
 * @auth    Required, Alumni only
 * @returns { success, message, request }
 */
router.put('/:id/accept', verifyToken, authorize('alumni'), mentorshipController.acceptRequest);

/**
 * @route   PUT /api/mentorship/:id/reject
 * @desc    Reject mentorship request
 * @auth    Required, Alumni only
 * @body    { rejection_reason }
 * @returns { success, message, request }
 */
router.put('/:id/reject', verifyToken, authorize('alumni'), [
  body('rejection_reason').trim().notEmpty().withMessage('Rejection reason is required')
], mentorshipController.rejectRequest);

module.exports = router;
