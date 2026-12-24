const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id:           { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  fullName:     { type: DataTypes.STRING(150), allowNull: false },
  email:        { type: DataTypes.STRING(150), allowNull: false, unique: true },
  password:     { type: DataTypes.STRING(255), allowNull: false },
  role:         { type: DataTypes.ENUM('seeker', 'recruiter', 'coordinator', 'admin'), allowNull: false },
  phone:        { type: DataTypes.STRING(30) },
  location:     { type: DataTypes.STRING(100) },
  headline:     { type: DataTypes.STRING(200) },
  bio:          { type: DataTypes.TEXT },
  avatarUrl:    { type: DataTypes.TEXT('long') },
  isActive:     { type: DataTypes.BOOLEAN, defaultValue: true },
  nationality:  { type: DataTypes.STRING(60), defaultValue: 'Indian' },
  approvalStatus: { type: DataTypes.ENUM('approved', 'pending', 'rejected'), defaultValue: 'approved' },
  resumeUrl:       { type: DataTypes.STRING(300) },
  companyName:     { type: DataTypes.STRING(150) },
  companyWebsite:  { type: DataTypes.STRING(200) },
  companyIndustry: { type: DataTypes.STRING(100) },
  companyAbout:    { type: DataTypes.TEXT },
  // Set by an admin once the employer's business/commercial registration has been checked —
  // distinct from approvalStatus, which only gates whether the account can sign in at all.
  companyVerified:   { type: DataTypes.BOOLEAN, defaultValue: false },
  companyVerifiedAt: { type: DataTypes.DATE },

  // Seeker profile depth
  currentJobTitle:    { type: DataTypes.STRING(150) },
  yearsOfExperience:  { type: DataTypes.STRING(20) },
  willingToRelocate:  { type: DataTypes.BOOLEAN, defaultValue: false },
  visaStatus:         { type: DataTypes.STRING(100) },
  skills:              { type: DataTypes.TEXT },          // comma-separated
  languages:           { type: DataTypes.TEXT },          // JSON string: [{language,reading,writing,speaking,proficiency}]
  websiteUrl:          { type: DataTypes.STRING(300) },
  linkedinProfile:     { type: DataTypes.STRING(300) },
  githubProfile:       { type: DataTypes.STRING(300) },
  portfolioUrl:        { type: DataTypes.STRING(300) },
  desiredJobTitle:     { type: DataTypes.STRING(150) },
  preferredLocations:  { type: DataTypes.STRING(300) },
  salaryExpectation:   { type: DataTypes.STRING(100) },
  noticePeriod:        { type: DataTypes.STRING(60) },
  workMode:            { type: DataTypes.STRING(30) },     // remote / hybrid / onsite
  profileViews:        { type: DataTypes.INTEGER, defaultValue: 0 },
  referralSource:      { type: DataTypes.STRING(60) },     // 'How did you hear about IIPA Jobs?'
  iipaReferredBy:      { type: DataTypes.STRING(150) },
  iipaMemberId:        { type: DataTypes.STRING(60) },
  emailVerified:       { type: DataTypes.BOOLEAN, defaultValue: false },
  emailVerifyToken:    { type: DataTypes.STRING(64) },   // SHA-256 of the emailed token
  emailVerifyExpires:  { type: DataTypes.DATE },

  // Two-factor auth (TOTP, e.g. Google Authenticator) — available to recruiters and admins.
  twoFactorSecret:   { type: DataTypes.STRING(64) },     // base32 secret; set once enrolled
  twoFactorEnabled:  { type: DataTypes.BOOLEAN, defaultValue: false },
}, { tableName: 'users', timestamps: true });

module.exports = User;
