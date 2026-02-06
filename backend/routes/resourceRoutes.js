const express = require('express');
const router = express.Router();
const resourceController = require('../controllers/resourceController');
const verifyToken = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: (req, file, cb) => {
    // Allow common document and media types
    const allowedMimes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain',
      'image/jpeg',
      'image/png',
      'image/gif',
      'video/mp4',
      'audio/mpeg'
    ];
    
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('File type not allowed'));
    }
  }
});

/**
 * @route   POST /api/resource/upload
 * @desc    Upload resource for session
 * @auth    Required
 * @body    { session_id, description } + file
 * @returns { success, message, resource }
 */
router.post('/upload', verifyToken, upload.single('file'), resourceController.uploadResource);

/**
 * @route   GET /api/resource/session/:session_id
 * @desc    Get resources for session
 * @auth    Required
 * @returns { success, resources }
 */
router.get('/session/:session_id', verifyToken, resourceController.getResources);

/**
 * @route   GET /api/resource/download/:id
 * @desc    Download resource file
 * @auth    Required
 * @returns File download
 */
router.get('/download/:id', verifyToken, resourceController.downloadResource);

/**
 * @route   DELETE /api/resource/:id
 * @desc    Delete resource
 * @auth    Required
 * @returns { success, message }
 */
router.delete('/:id', verifyToken, resourceController.deleteResource);

module.exports = router;
