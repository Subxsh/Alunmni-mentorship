const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { body } = require('express-validator');

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @body    { name, email, password, role }
 * @returns { success, message, user }
 */
router.post('/register', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['student', 'alumni']).withMessage('Valid role required')
], authController.register);

/**
 * @route   POST /api/auth/login
 * @desc    Login user and return JWT token
 * @body    { email, password }
 * @returns { success, message, token, user }
 */
router.post('/login', [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
], authController.login);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user
 * @returns { success, message }
 */
router.post('/logout', authController.logout);

module.exports = router;
