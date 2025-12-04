// services/otp_helper_local.js
const otpGenerator = require('otp-generator');

const otpStore = {}; // { "LOGIN:EMAIL:user@example.com": { otp, expiry } }
const OTP_EXPIRY = 120; // seconds

const otpType = Object.freeze({ EMAIL: 'EMAIL', PHONE: 'PHONE', USER: 'USER' });
const otpPurpose = Object.freeze({ VERIFY: 'VERIFY', LOGIN: 'LOGIN', RESET: 'RESET' });

function makeKey(purpose, type, value) {
  return `OTP:${purpose}:${type}:${value.trim().toLowerCase()}`;
}

async function generateOtp({ purpose, type, value }) {
  const otp = otpGenerator.generate(6, { digits: true, lowerCaseAlphabets: false, upperCaseAlphabets: false, specialChars: false });
  const key = makeKey(purpose, type, value);
  const expiry = Date.now() + OTP_EXPIRY * 1000;
  otpStore[key] = { otp, expiry };
  return { otp, ttl: OTP_EXPIRY };
}

async function checkValidOTP({ purpose, type, value, otp }) {
  const key = makeKey(purpose, type, value);
  const record = otpStore[key];
  if (!record) return false;
  if (Date.now() > record.expiry) {
    delete otpStore[key];
    return false;
  }
  if (record.otp !== otp) return false;
  delete otpStore[key];
  return true;
}

async function checkOTPExpiry({ purpose, type, value }) {
  const key = makeKey(purpose, type, value);
  const record = otpStore[key];
  if (!record) return { expired: true, ttl: 0 };
  const ttl = Math.floor((record.expiry - Date.now()) / 1000);
  return { expired: ttl <= 0, ttl: ttl > 0 ? ttl : 0 };
}

async function deleteOTPOnError({ purpose, type, value }) {
  const key = makeKey(purpose, type, value);
  delete otpStore[key];
  return true;
}

module.exports = {
  otpType,
  otpPurpose,
  generateOtp,
  checkValidOTP,
  checkOTPExpiry,
  deleteOTPOnError,
};
