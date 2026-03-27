/**
 * Smart Alumni-Student Interaction Portal
 * Backend Server - Node.js + Express
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

// Import database and models
const { sequelize } = require('./models');

// Import routes
const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const alumniRoutes = require('./routes/alumniRoutes');
const mentorshipRoutes = require('./routes/mentorshipRoutes');
const sessionRoutes = require('./routes/sessionRoutes');
const resourceRoutes = require('./routes/resourceRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const adminRoutes = require('./routes/adminRoutes');
const messageRoutes = require('./routes/messageRoutes');

// Import middleware
const verifyToken = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? process.env.FRONTEND_URL 
    : ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/alumni', alumniRoutes);
app.use('/api/mentorship', mentorshipRoutes);
app.use('/api/session', sessionRoutes);
app.use('/api/resource', resourceRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/messages', messageRoutes);

// Protected route example
app.get('/api/protected', verifyToken, (req, res) => {
  res.json({
    success: true,
    message: 'This is a protected route',
    user: req.user
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Error handling middleware
app.use(errorHandler);

// Database sync and server start
const startServer = async () => {
  try {
    // Test database connection
    try {
      await sequelize.authenticate();
      console.log('✓ Database connection successful');
      
      // Sync models with database
      await sequelize.sync({ alter: process.env.NODE_ENV === 'development' });
      console.log('✓ Models synced with database');
    } catch (dbError) {
      console.warn('⚠ Database connection failed:', dbError.message);
      console.warn('⚠ Continuing without database - API will not function fully');
    }

    // Start server
    app.listen(PORT, () => {
      console.log(`
╔════════════════════════════════════════════════════════════════╗
║                                                                ║
║     🎓 Alumni Portal Backend - Started Successfully 🎓       ║
║                                                                ║
║     Server running on: http://localhost:${PORT}                     ║
║     Environment: ${process.env.NODE_ENV || 'development'}                      ║
║                                                                ║
║     API Documentation:                                        ║
║     • Auth: POST /api/auth/register, /api/auth/login         ║
║     • Profile: GET/PUT /api/profile                          ║
║     • Alumni: GET /api/alumni                                ║
║     • Mentorship: POST /api/mentorship/request               ║
║     • Sessions: POST /api/session/schedule                   ║
║     • Resources: POST /api/resource/upload                   ║
║     • Feedback: POST /api/feedback                           ║
║     • Admin: GET /api/admin/analytics                        ║
║                                                                ║
║     Health Check: GET /health                                ║
║                                                                ║
╚════════════════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\nShutting down gracefully...');
  try {
    await sequelize.close();
  } catch (err) {
    // Sequelize already closed or error occurred
  }
  process.exit(0);
});

module.exports = app;
