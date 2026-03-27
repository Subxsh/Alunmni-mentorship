const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Alumni = sequelize.define(
  'Alumni',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      references: {
        model: 'users',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    company: {
      type: DataTypes.STRING(150),
      allowNull: true
    },
    designation: {
      type: DataTypes.STRING(150),
      allowNull: true
    },
    years_of_experience: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0
    },
    place: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    specialization: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    passout_year: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  },
  {
    tableName: 'alumni',
    timestamps: false
  }
);

module.exports = Alumni;

