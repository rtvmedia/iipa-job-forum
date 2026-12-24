const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// A seeker-submitted scam/safety report. jobId is nullable so a report can also come
// from the general Safety page (a suspicious posting the seeker couldn't find again,
// or a report about something other than one specific job).
const JobReport = sequelize.define('JobReport', {
  id:         { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  jobId:      { type: DataTypes.INTEGER, allowNull: true },
  reporterId: { type: DataTypes.INTEGER, allowNull: true },
  reason:     { type: DataTypes.ENUM('payment_request', 'fake_company', 'misleading_listing', 'discrimination', 'other'), allowNull: false },
  details:    { type: DataTypes.TEXT },
  status:     { type: DataTypes.ENUM('pending', 'reviewed', 'dismissed'), defaultValue: 'pending' },
  adminNote:  { type: DataTypes.TEXT },
}, { tableName: 'job_reports', timestamps: true });

module.exports = JobReport;
