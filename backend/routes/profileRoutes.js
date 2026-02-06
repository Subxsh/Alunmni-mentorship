const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const verifyToken = require('../middleware/auth');

/**
 * @route   GET /api/profile
 * @desc    Get user's own profile
 * @auth    Required
 * @returns { success, user }
 */
router.get('/', verifyToken, (req, res, next) => {
  req.params.id = req.user.id;
  profileController.getProfile(req, res, next);
});

/**
 * @route   GET /api/profile/:id
 * @desc    Get user profile by ID
 * @auth    Required
 * @returns { success, user }
 */
router.get('/:id', verifyToken, profileController.getProfile);

/**
 * @route   PUT /api/profile
 * @desc    Update user profile
 * @auth    Required
 * @body    { bio, skills, company, designation, phone, location, graduation_year, industry, experience_years, specialization }
 * @returns { success, message, user }
 */
router.put('/', verifyToken, profileController.updateProfile);

/**
 * @route   GET /api/profile/search/all
 * @desc    Get all users with pagination and filtering
 * @auth    Required
 * @query   { page, limit, role, search }
 * @returns { success, data, pagination }
 */
router.get('/search/all', verifyToken, profileController.getAllUsers);

/**
 * @route   DELETE /api/profile/deactivate
 * @desc    Deactivate user account
 * @auth    Required
 * @returns { success, message }
 */
router.delete('/deactivate', verifyToken, profileController.deactivateAccount);

module.exports = router;
