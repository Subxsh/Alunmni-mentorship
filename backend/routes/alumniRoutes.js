
const express = require('express');
const router = express.Router();
const alumniController = require('../controllers/alumniController');
const verifyToken = require('../middleware/auth');
const authorize = require('../middleware/authorize');

/**
 * @route   GET /api/alumni/profile/:userId
 * @desc    Get alumni profile fields for profile page
 * @auth    Required
 * @returns { name, email, company, designation, years_of_experience, place, specialization, passout_year }
 */
router.get('/profile/:userId', verifyToken, alumniController.getAlumniProfileFields);

/**
 * @route   PUT /api/alumni/profile/:userId
 * @desc    Update alumni table fields (admin or alumni)
 * @auth    Required
 * @body    { company, designation, years_of_experience, place, specialization, passout_year }
 * @returns { success, alumni }
 */
router.put('/profile/:userId', verifyToken, alumniController.updateAlumniProfileFields);

/**
 * @route   GET /api/alumni
 * @desc    Get all alumni with pagination and filtering
 * @auth    Required - STUDENTS ONLY (alumni cannot view directory)
 * @query   { page, limit, search, specialization, industry }
 * @returns { success, data, pagination }
 */
router.get('/', verifyToken, authorize('student'), alumniController.getAlumni);

/**
 * @route   GET /api/alumni/:id
 * @desc    Get single alumni profile
 * @auth    Required - STUDENTS ONLY (alumni cannot view other alumni)
 * @returns { success, alumni }
 */
router.get('/:id', verifyToken, authorize('student'), alumniController.getAlumniDetail);

/**
 * @route   PUT /api/alumni/:id
 * @desc    Update alumni profile
 * @auth    Required
 * @returns { success, message, alumni }
 */
router.put('/:id', verifyToken, alumniController.updateAlumni);

/**
 * @route   GET /api/alumni/stats
 * @desc    Get alumni statistics
 * @auth    Required, Admin only
 * @returns { success, stats }
 */
router.get('/stats/all', verifyToken, authorize('admin'), alumniController.getAlumniStats);

/**
 * @route   PUT /api/alumni/:id/approve
 * @desc    Approve alumni as mentor
 * @auth    Required, Admin only
 * @returns { success, message }
 */
router.put('/:id/approve', verifyToken, authorize('admin'), alumniController.approveMentor);

module.exports = router;
