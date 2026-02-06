const express = require('express');
const router = express.Router();
const feedbackController = require('../controllers/feedbackController');
const verifyToken = require('../middleware/auth');
const { body } = require('express-validator');

/**
 * @route   POST /api/feedback
 * @desc    Submit feedback for session
 * @auth    Required
 * @body    { session_id, to_user_id, rating, comments, professionalism, knowledge, communication, timeliness }
 * @returns { success, message, feedback }
 */
router.post('/', verifyToken, [
  body('session_id').isInt().withMessage('Valid session_id required'),
  body('to_user_id').isInt().withMessage('Valid to_user_id required'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('professionalism').isInt({ min: 1, max: 5 }).withMessage('Professionalism must be between 1 and 5'),
  body('knowledge').isInt({ min: 1, max: 5 }).withMessage('Knowledge must be between 1 and 5'),
  body('communication').isInt({ min: 1, max: 5 }).withMessage('Communication must be between 1 and 5'),
  body('timeliness').isInt({ min: 1, max: 5 }).withMessage('Timeliness must be between 1 and 5')
], feedbackController.submitFeedback);

/**
 * @route   GET /api/feedback/:id
 * @desc    Get feedback for user
 * @auth    Required
 * @returns { success, feedback, stats }
 */
router.get('/:id', verifyToken, feedbackController.getUserFeedback);

/**
 * @route   GET /api/feedback/my/given
 * @desc    Get feedback given by user
 * @auth    Required
 * @returns { success, feedback }
 */
router.get('/my/given', verifyToken, feedbackController.getUserGivenFeedback);

/**
 * @route   GET /api/feedback/session/:session_id
 * @desc    Get feedback for session
 * @auth    Required
 * @returns { success, feedback }
 */
router.get('/session/:session_id', verifyToken, feedbackController.getSessionFeedback);

module.exports = router;
