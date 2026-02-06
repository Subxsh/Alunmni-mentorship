const sequelize = require('../config/database');
const User = require('./User');
const Profile = require('./Profile');
const AlumniProfile = require('./AlumniProfile');
const MentorshipRequest = require('./MentorshipRequest');
const Session = require('./Session');
const Resource = require('./Resource');
const Feedback = require('./Feedback');

// Define associations
User.hasOne(Profile, { foreignKey: 'user_id', onDelete: 'CASCADE' });
Profile.belongsTo(User, { foreignKey: 'user_id' });

User.hasOne(AlumniProfile, { foreignKey: 'user_id', onDelete: 'CASCADE' });
AlumniProfile.belongsTo(User, { foreignKey: 'user_id' });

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

module.exports = {
  sequelize,
  User,
  Profile,
  AlumniProfile,
  MentorshipRequest,
  Session,
  Resource,
  Feedback
};
