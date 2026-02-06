const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Feedback = sequelize.define('Feedback', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  session_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  from_user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  to_user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  rating: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5
    }
  },
  comments: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  professionalism: {
    type: DataTypes.INTEGER,
    validate: { min: 1, max: 5 }
  },
  knowledge: {
    type: DataTypes.INTEGER,
    validate: { min: 1, max: 5 }
  },
  communication: {
    type: DataTypes.INTEGER,
    validate: { min: 1, max: 5 }
  },
  timeliness: {
    type: DataTypes.INTEGER,
    validate: { min: 1, max: 5 }
  }
}, {
  tableName: 'feedback',
  timestamps: true
});

module.exports = Feedback;
