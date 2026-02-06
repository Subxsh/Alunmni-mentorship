const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const verifyToken = require('../middleware/auth');
const authorize = require('../middleware/authorize');

/**
 * @route   GET /api/admin/analytics
 * @desc    Get analytics dashboard data
 * @auth    Required, Admin only
 * @query   { startDate, endDate }
 * @returns { success, analytics }
 */
router.get('/analytics', verifyToken, authorize('admin'), adminController.getAnalytics);

/**
 * @route   GET /api/admin/users/stats
 * @desc    Get user statistics by role
 * @auth    Required, Admin only
 * @returns { success, stats }
 */
router.get('/users/stats', verifyToken, authorize('admin'), adminController.getUserStats);

/**
 * @route   GET /api/admin/alumni/top
 * @desc    Get top alumni by mentoring activity
 * @auth    Required, Admin only
 * @query   { limit }
 * @returns { success, alumni }
 */
router.get('/alumni/top', verifyToken, authorize('admin'), adminController.getTopAlumni);

/**
 * @route   GET /api/admin/health
 * @desc    Get system health report
 * @auth    Required, Admin only
 * @returns { success, report }
 */
router.get('/health', verifyToken, authorize('admin'), adminController.getHealthReport);

/**
 * @route   GET /api/admin/mentorship/report
 * @desc    Get detailed mentorship report
 * @auth    Required, Admin only
 * @query   { startDate, endDate }
 * @returns { success, report }
 */
router.get('/mentorship/report', verifyToken, authorize('admin'), adminController.getMentorshipReport);

module.exports = router;
