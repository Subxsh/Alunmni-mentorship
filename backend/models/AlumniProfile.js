const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const AlumniProfile = sequelize.define('AlumniProfile', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true
  },
  graduation_year: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  industry: {
    type: DataTypes.STRING,
    allowNull: true
  },
  experience_years: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  specialization: {
    type: DataTypes.STRING,
    allowNull: true
  },
  mentoring_capacity: {
    type: DataTypes.INTEGER,
    defaultValue: 5,
    comment: 'Maximum number of students they can mentor'
  },
  availability: {
    type: DataTypes.JSON,
    defaultValue: {},
    allowNull: true
  },
  is_mentor_approved: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'alumni_profiles',
  timestamps: true
});

module.exports = AlumniProfile;
