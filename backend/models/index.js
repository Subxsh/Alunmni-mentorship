const sequelize = require('../config/database');
const User = require('./User');
const Student = require('./Student');
const Alumni = require('./Alumni');
const Admin = require('./Admin');
const Profile = require('./Profile');
const AlumniProfile = require('./AlumniProfile');
const MentorshipRequest = require('./MentorshipRequest');
const Session = require('./Session');
const Resource = require('./Resource');
const Feedback = require('./Feedback');
const Message = require('./Message');

// =====================================================
// NEW ARCHITECTURE ASSOCIATIONS
// =====================================================
// User -> Student (1:1)
User.hasOne(Student, { foreignKey: 'user_id', onDelete: 'CASCADE' });
Student.belongsTo(User, { foreignKey: 'user_id' });

// User -> Alumni (1:1)
User.hasOne(Alumni, { foreignKey: 'user_id', onDelete: 'CASCADE' });
Alumni.belongsTo(User, { foreignKey: 'user_id' });

// User -> Admin (1:1)
User.hasOne(Admin, { foreignKey: 'user_id', onDelete: 'CASCADE' });
Admin.belongsTo(User, { foreignKey: 'user_id' });

// =====================================================
// LEGACY ASSOCIATIONS (for backward compatibility)
// =====================================================
User.hasOne(Profile, { foreignKey: 'user_id', onDelete: 'CASCADE' });
Profile.belongsTo(User, { foreignKey: 'user_id' });

User.hasOne(AlumniProfile, { foreignKey: 'user_id', onDelete: 'CASCADE' });
AlumniProfile.belongsTo(User, { foreignKey: 'user_id' });

// =====================================================
// MENTORSHIP, SESSIONS, RESOURCES, FEEDBACK
// =====================================================
// Mentorship Request associations
User.hasMany(MentorshipRequest, { foreignKey: 'student_id', as: 'mentorshipRequestsAsStudent' });
User.hasMany(MentorshipRequest, { foreignKey: 'alumni_id', as: 'mentorshipRequestsAsAlumni' });
MentorshipRequest.belongsTo(User, { foreignKey: 'student_id', as: 'student' });
MentorshipRequest.belongsTo(User, { foreignKey: 'alumni_id', as: 'alumni' });

// Session associations
User.hasMany(Session, { foreignKey: 'student_id', as: 'sessionsAsStudent' });
User.hasMany(Session, { foreignKey: 'alumni_id', as: 'sessionsAsAlumni' });
Session.belongsTo(User, { foreignKey: 'student_id', as: 'student' });
Session.belongsTo(User, { foreignKey: 'alumni_id', as: 'alumni' });
Session.belongsTo(MentorshipRequest, { foreignKey: 'request_id' });
MentorshipRequest.hasMany(Session, { foreignKey: 'request_id' });

// Resource associations
Session.hasMany(Resource, { foreignKey: 'session_id', onDelete: 'CASCADE' });
Resource.belongsTo(Session, { foreignKey: 'session_id' });
User.hasMany(Resource, { foreignKey: 'uploaded_by', as: 'uploadedResources' });
Resource.belongsTo(User, { foreignKey: 'uploaded_by', as: 'uploader' });

// Feedback associations
Session.hasMany(Feedback, { foreignKey: 'session_id', onDelete: 'CASCADE' });
Feedback.belongsTo(Session, { foreignKey: 'session_id' });
User.hasMany(Feedback, { foreignKey: 'from_user_id', as: 'feedbackGiven' });
User.hasMany(Feedback, { foreignKey: 'to_user_id', as: 'feedbackReceived' });
Feedback.belongsTo(User, { foreignKey: 'from_user_id', as: 'fromUser' });
Feedback.belongsTo(User, { foreignKey: 'to_user_id', as: 'toUser' });

// Message associations
User.hasMany(Message, { foreignKey: 'sender_id', as: 'sentMessages' });
User.hasMany(Message, { foreignKey: 'receiver_id', as: 'receivedMessages' });
Message.belongsTo(User, { foreignKey: 'sender_id', as: 'sender' });
Message.belongsTo(User, { foreignKey: 'receiver_id', as: 'receiver' });

module.exports = {
  sequelize,
  User,
  Student,
  Alumni,
  Admin,
  Profile,
  AlumniProfile,
  MentorshipRequest,
  Session,
  Resource,
  Feedback,
  Message
};
