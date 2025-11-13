const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const UserProfile = sequelize.define('UserProfile', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
    field: 'user_id'
  },
  role: {
    type: DataTypes.ENUM('admin', 'user'),
    defaultValue: 'user'
  },
  isBlogAdmin: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_blog_admin'
  }
}, {
  tableName: 'user_profiles',
  timestamps: true
});

module.exports = UserProfile;