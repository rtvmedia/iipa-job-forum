const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Followed by company name (matching Job.company) rather than a recruiter account, since
// there's no separate Company entity — a seeker follows "Acme Corp", not a specific user.
const CompanyFollow = sequelize.define('CompanyFollow', {
  id:      { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId:  { type: DataTypes.INTEGER, allowNull: false },
  company: { type: DataTypes.STRING(150), allowNull: false },
}, {
  tableName: 'company_follows',
  timestamps: true,
  indexes: [{ unique: true, fields: ['userId', 'company'] }],
});

module.exports = CompanyFollow;
