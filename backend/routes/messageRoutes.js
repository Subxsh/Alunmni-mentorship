const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const verifyToken = require('../middleware/auth');

/**
 * @route   POST /api/messages
 * @desc    Send a message
 * @auth    Required
 */
router.post('/', verifyToken, messageController.sendMessage);

/**
 * @route   GET /api/messages/conversations
 * @desc    Get all conversations for current user
 * @auth    Required
 */
router.get('/conversations', verifyToken, messageController.getConversations);

/**
 * @route   GET /api/messages/:userId
 * @desc    Get conversation with specific user
 * @auth    Required
 */
router.get('/:userId', verifyToken, messageController.getConversation);

/**
 * @route   PUT /api/messages/:senderId/read
 * @desc    Mark messages from sender as read
 * @auth    Required
 */
router.put('/:senderId/read', verifyToken, messageController.markAsRead);

/**
 * @route   DELETE /api/messages/:id
 * @desc    Delete a message
 * @auth    Required
 */
router.delete('/:id', verifyToken, messageController.deleteMessage);

module.exports = router;
