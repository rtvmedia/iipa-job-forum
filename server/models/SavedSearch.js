const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Mirrors the filter params Jobs.jsx sends to GET /api/jobs. All nullable — an unset
// filter means "any". When a new job is created, every saved search is checked against
// it and the owner is emailed on a match.
const SavedSearch = sequelize.define('SavedSearch', {
  id:             { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId:         { type: DataTypes.INTEGER, allowNull: false },
  search:         { type: DataTypes.STRING(150) },
  category:       { type: DataTypes.STRING(100) },
  type:           { type: DataTypes.ENUM('full-time', 'part-time', 'contract', 'internship', 'remote') },
  location:       { type: DataTypes.STRING(100) },
  workAuthStatus: { type: DataTypes.ENUM('transfer_available', 'hire_from_abroad', 'local_only', 'not_applicable') },
}, { tableName: 'saved_searches', timestamps: true });

module.exports = SavedSearch;
