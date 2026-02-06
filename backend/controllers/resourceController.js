const { Resource, Session, User } = require('../models');
const path = require('path');
const fs = require('fs').promises;

/**
 * Upload resource for session
 */
exports.uploadResource = async (req, res, next) => {
  try {
    const { session_id, description } = req.body;
    const userId = req.user.id;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Verify session exists and user is authorized
    const session = await Session.findByPk(session_id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    if (userId !== session.student_id && userId !== session.alumni_id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to upload resources for this session'
      });
    }

    // Create resource record
    const resource = await Resource.create({
      session_id,
      uploaded_by: userId,
      file_name: req.file.originalname,
      file_url: `/uploads/${req.file.filename}`,
      file_type: req.file.mimetype,
      file_size: req.file.size,
      description
    });

    res.status(201).json({
      success: true,
      message: 'Resource uploaded successfully',
      resource
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get resources for a session
 */
exports.getResources = async (req, res, next) => {
  try {
    const { session_id } = req.params;

    const resources = await Resource.findAll({
      where: { session_id },
      include: [
        {
          model: User,
          as: 'uploader',
          attributes: { exclude: ['password'] }
        }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      resources
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Download resource
 */
exports.downloadResource = async (req, res, next) => {
  try {
    const { id } = req.params;

    const resource = await Resource.findByPk(id);

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    const filePath = path.join(__dirname, '../', resource.file_url);
    res.download(filePath, resource.file_name);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete resource
 */
exports.deleteResource = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const resource = await Resource.findByPk(id);

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    // Verify authorization
    if (userId !== resource.uploaded_by && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this resource'
      });
    }

    // Delete file from storage
    try {
      const filePath = path.join(__dirname, '../', resource.file_url);
      await fs.unlink(filePath);
    } catch (err) {
      console.error('Error deleting file:', err);
    }

    // Delete record
    await resource.destroy();

    res.json({
      success: true,
      message: 'Resource deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
