const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Job = sequelize.define('Job', {
  id:           { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  recruiterId:  { type: DataTypes.INTEGER, allowNull: false },
  title:        { type: DataTypes.STRING(200), allowNull: false },
  company:      { type: DataTypes.STRING(150), allowNull: false },
  location:     { type: DataTypes.STRING(100) },
  type:         { type: DataTypes.ENUM('full-time', 'part-time', 'contract', 'internship', 'remote'), defaultValue: 'full-time' },
  category:     { type: DataTypes.STRING(100) },
  description:  { type: DataTypes.TEXT },
  requirements: { type: DataTypes.TEXT },
  salaryMin:    { type: DataTypes.INTEGER },
  salaryMax:    { type: DataTypes.INTEGER },
  deadline:     { type: DataTypes.DATEONLY },
  isActive:     { type: DataTypes.BOOLEAN, defaultValue: true },
  coordinatorId:   { type: DataTypes.INTEGER, allowNull: true },
  approvalStatus:  { type: DataTypes.ENUM('approved', 'pending', 'rejected'), defaultValue: 'approved' },

  // International-hiring fields. Labels/options are deliberately generic (no country
  // name) — the job's own `location` field is where a real place name belongs.
  currency:             { type: DataTypes.STRING(10), defaultValue: 'INR' },
  housingAllowance:     { type: DataTypes.INTEGER },
  transportAllowance:   { type: DataTypes.INTEGER },
  otherAllowance:       { type: DataTypes.INTEGER },
  workAuthStatus:       { type: DataTypes.ENUM('transfer_available', 'hire_from_abroad', 'local_only', 'not_applicable') },
  nationalityOpen:      { type: DataTypes.ENUM('yes', 'no', 'check_with_employer') },
  requiredAccreditation:{ type: DataTypes.STRING(300) },
  contractRegistered:   { type: DataTypes.BOOLEAN, defaultValue: false },
}, {
  tableName: 'jobs',
  timestamps: true,
  indexes: [
    { fields: ['recruiterId'] },                                 // a recruiter's own job list/count, looked up constantly
    { fields: ['isActive', 'approvalStatus', 'deadline'] },      // matches the public job-listing WHERE clause in jobController.getAllJobs
  ],
});

module.exports = Job;
