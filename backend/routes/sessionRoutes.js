const express = require('express');
const router = express.Router();
const sessionController = require('../controllers/sessionController');
const verifyToken = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const { body } = require('express-validator');

/**
 * @route   POST /api/session/schedule
 * @desc    Schedule mentorship session
 * @auth    Required, Alumni only
 * @body    { request_id, session_date, duration_minutes, mode, meeting_link, notes }
 * @returns { success, message, session }
 */
router.post('/schedule', verifyToken, authorize('alumni'), [
  body('request_id').isInt().withMessage('Valid request_id required'),
  body('session_date').isISO8601().withMessage('Valid date required'),
  body('mode').isIn(['video', 'audio', 'in-person', 'chat']).withMessage('Valid mode required')
], sessionController.scheduleSession);

/**
 * @route   GET /api/session
 * @desc    Get user's sessions
 * @auth    Required
 * @query   { status }
 * @returns { success, sessions }
 */
router.get('/', verifyToken, sessionController.getSessions);

/**
 * @route   GET /api/session/:id
 * @desc    Get session details
 * @auth    Required
 * @returns { success, session }
 */
router.get('/:id', verifyToken, sessionController.getSessionDetail);

/**
 * @route   PUT /api/session/:id
 * @desc    Update session status
 * @auth    Required
 * @body    { status }
 * @returns { success, message, session }
 */
router.put('/:id', verifyToken, [
  body('status').isIn(['scheduled', 'completed', 'cancelled']).withMessage('Valid status required')
], sessionController.updateSessionStatus);

/**
 * @route   DELETE /api/session/:id
 * @desc    Cancel session
 * @auth    Required
 * @returns { success, message }
 */
router.delete('/:id', verifyToken, sessionController.cancelSession);

module.exports = router;
