const { Message, User, MentorshipRequest } = require('../models');
const { Op } = require('sequelize');

const getAuthUserId = (req) => Number(req?.user?.id ?? req?.userId);

const hasAcceptedMentorship = async (userAId, userBId) => {
  const acceptedRequest = await MentorshipRequest.findOne({
    where: {
      status: 'accepted',
      [Op.or]: [
        { student_id: userAId, alumni_id: userBId },
        { student_id: userBId, alumni_id: userAId }
      ]
    }
  });

  return !!acceptedRequest;
};

/**
 * Send a message
 * SECURITY: Users can only chat if they have an accepted mentorship relationship
 */
exports.sendMessage = async (req, res) => {
  try {
    const { receiver_id, message } = req.body;
    const sender_id = getAuthUserId(req);
    const normalizedReceiverId = Number(receiver_id);

    if (!sender_id || Number.isNaN(sender_id)) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    if (!normalizedReceiverId || Number.isNaN(normalizedReceiverId) || !message) {
      return res.status(400).json({
        success: false,
        message: 'Receiver ID and message are required'
      });
    }

    const canChat = await hasAcceptedMentorship(sender_id, normalizedReceiverId);

    if (!canChat) {
      return res.status(403).json({
        success: false,
        message: 'You can only chat with users who have an accepted mentorship relationship with you'
      });
    }

    const newMessage = await Message.create({
      sender_id,
      receiver_id: normalizedReceiverId,
      message
    });

    return res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: newMessage
    });
  } catch (error) {
    console.error('Error sending message:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to send message',
      error: error.message
    });
  }
};

/**
 * Get conversation between two users
 */
exports.getConversation = async (req, res) => {
  try {
    const userId = parseInt(req.params.userId, 10);
    const currentUserId = getAuthUserId(req);

    if (!currentUserId || Number.isNaN(currentUserId)) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    if (!userId || Number.isNaN(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Valid userId is required'
      });
    }

    const canChat = await hasAcceptedMentorship(currentUserId, userId);
    if (!canChat) {
      return res.status(403).json({
        success: false,
        message: 'Chat is available only after mentorship request is accepted'
      });
    }

    const messages = await Message.findAll({
      where: {
        [Op.or]: [
          { sender_id: currentUserId, receiver_id: userId },
          { sender_id: userId, receiver_id: currentUserId }
        ]
      },
      include: [
        {
          model: User,
          as: 'sender',
          attributes: ['id', 'name', 'email']
        },
        {
          model: User,
          as: 'receiver',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['created_at', 'ASC']]
    });

    // Mark messages as read
    await Message.update(
      { is_read: true },
      {
        where: {
          sender_id: userId,
          receiver_id: currentUserId,
          is_read: false
        }
      }
    );

    return res.json({
      success: true,
      data: messages
    });
  } catch (error) {
    console.error('Error fetching conversation:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch conversation',
      error: error.message
    });
  }
};

/**
 * Get all conversations for current user
 */
exports.getConversations = async (req, res) => {
  try {
    const currentUserId = getAuthUserId(req);

    if (!currentUserId || Number.isNaN(currentUserId)) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    // Get unique user IDs that current user has chatted with
    const messages = await Message.findAll({
      where: {
        [Op.or]: [{ sender_id: currentUserId }, { receiver_id: currentUserId }]
      },
      attributes: ['sender_id', 'receiver_id', 'message', 'created_at', 'is_read'],
      include: [
        {
          model: User,
          as: 'sender',
          attributes: ['id', 'name', 'email']
        },
        {
          model: User,
          as: 'receiver',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['created_at', 'DESC']]
    });

    // Group by conversation partner
    const conversationsMap = new Map();

    messages.forEach((msg) => {
      const messageSenderId = Number(msg.sender_id);
      const messageReceiverId = Number(msg.receiver_id);
      const partnerId =
        messageSenderId === currentUserId ? messageReceiverId : messageSenderId;
      const partnerName =
        messageSenderId === currentUserId ? msg.receiver?.name : msg.sender?.name;

      if (!conversationsMap.has(partnerId)) {
        const unreadCount = messages.filter(
          (m) =>
            Number(m.sender_id) === partnerId &&
            Number(m.receiver_id) === currentUserId &&
            !m.is_read
        ).length;

        conversationsMap.set(partnerId, {
          userId: partnerId,
          userName: partnerName,
          lastMessage: msg.message,
          lastMessageTime: msg.created_at,
          unreadCount
        });
      }
    });

    const conversations = Array.from(conversationsMap.values());

    // Include accepted mentorship partners even if no messages exist yet.
    const acceptedRequests = await MentorshipRequest.findAll({
      where: {
        status: 'accepted',
        [Op.or]: [{ student_id: currentUserId }, { alumni_id: currentUserId }]
      },
      include: [
        {
          model: User,
          as: 'student',
          attributes: ['id', 'name']
        },
        {
          model: User,
          as: 'alumni',
          attributes: ['id', 'name']
        }
      ]
    });

    acceptedRequests.forEach((reqRow) => {
      const isCurrentUserStudent = Number(reqRow.student_id) === currentUserId;
      const partner = isCurrentUserStudent ? reqRow.alumni : reqRow.student;

      if (!partner || conversationsMap.has(partner.id)) {
        return;
      }

      conversationsMap.set(partner.id, {
        userId: partner.id,
        userName: partner.name,
        lastMessage: '',
        lastMessageTime: null,
        unreadCount: 0
      });
    });

    const sortedConversations = Array.from(conversationsMap.values()).sort((a, b) => {
      const aTime = a.lastMessageTime ? new Date(a.lastMessageTime).getTime() : 0;
      const bTime = b.lastMessageTime ? new Date(b.lastMessageTime).getTime() : 0;
      return bTime - aTime;
    });

    return res.json({
      success: true,
      data: sortedConversations
    });
  } catch (error) {
    console.error('Error fetching conversations:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch conversations',
      error: error.message
    });
  }
};

/**
 * Mark messages as read
 */
exports.markAsRead = async (req, res) => {
  try {
    const senderId = Number(req.params.senderId);
    const receiverId = getAuthUserId(req);

    if (!receiverId || Number.isNaN(receiverId)) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    if (!senderId || Number.isNaN(senderId)) {
      return res.status(400).json({
        success: false,
        message: 'Valid senderId is required'
      });
    }

    await Message.update(
      { is_read: true },
      {
        where: {
          sender_id: senderId,
          receiver_id: receiverId,
          is_read: false
        }
      }
    );

    return res.json({
      success: true,
      message: 'Messages marked as read'
    });
  } catch (error) {
    console.error('Error marking messages as read:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to mark messages as read',
      error: error.message
    });
  }
};

/**
 * Delete a message
 */
exports.deleteMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = getAuthUserId(req);

    if (!userId || Number.isNaN(userId)) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const message = await Message.findOne({
      where: { id, sender_id: userId }
    });

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found or you are not the sender'
      });
    }

    await message.destroy();

    return res.json({
      success: true,
      message: 'Message deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting message:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete message',
      error: error.message
    });
  }
};
