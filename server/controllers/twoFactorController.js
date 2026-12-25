const { generateSecret, generateURI, verify } = require('otplib');
const QRCode = require('qrcode');
const { User } = require('../models');
const { clearTrustedDeviceCookie } = require('../utils/authCookies');

const ISSUER = 'IIPA Jobs';
const TWO_FA_ROLES = ['recruiter', 'admin'];

const checkToken = async (token, secret) => {
  if (!token || !secret) return false;
  const result = await verify({ token: String(token), secret });
  return !!result?.valid;
};

const setupTwoFactor = async (req, res) => {
  try {
    if (!TWO_FA_ROLES.includes(req.user.role))
      return res.status(403).json({ message: 'Two-factor authentication is available for employer and admin accounts.' });

    const user = await User.findByPk(req.user.id);
    const secret = generateSecret();
    await user.update({ twoFactorSecret: secret, twoFactorEnabled: false });

    const otpauth = generateURI({ issuer: ISSUER, label: user.email, secret });
    const qrCodeDataUrl = await QRCode.toDataURL(otpauth);
    res.json({ secret, qrCodeDataUrl });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const confirmTwoFactor = async (req, res) => {
  try {
    const { token } = req.body;
    const user = await User.findByPk(req.user.id);
    if (!user.twoFactorSecret) return res.status(400).json({ message: 'Start setup first by scanning the QR code.' });
    if (!(await checkToken(token, user.twoFactorSecret)))
      return res.status(400).json({ message: 'Invalid code. Please check your authenticator app and try again.' });

    await user.update({ twoFactorEnabled: true });
    res.json({ message: 'Two-factor authentication is now enabled.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const disableTwoFactor = async (req, res) => {
  try {
    const { token } = req.body;
    const user = await User.findByPk(req.user.id);
    if (!user.twoFactorEnabled) return res.status(400).json({ message: 'Two-factor authentication is not enabled.' });
    if (!(await checkToken(token, user.twoFactorSecret)))
      return res.status(400).json({ message: 'Invalid code.' });

    await user.update({ twoFactorEnabled: false, twoFactorSecret: null });
    clearTrustedDeviceCookie(res);
    res.json({ message: 'Two-factor authentication has been disabled.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getTwoFactorStatus = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, { attributes: ['twoFactorEnabled'] });
    res.json({ enabled: !!user.twoFactorEnabled, available: TWO_FA_ROLES.includes(req.user.role) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { setupTwoFactor, confirmTwoFactor, disableTwoFactor, getTwoFactorStatus, checkToken, TWO_FA_ROLES };
