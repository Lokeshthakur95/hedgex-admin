// services/encrypt_helper.js
const crypto = require('crypto');
const { INITIAL_VECTOR_HEX, SECURITY_KEY_HEX } = require('../config/env');

const iv = Buffer.from(INITIAL_VECTOR_HEX, 'hex');
const key = Buffer.from(SECURITY_KEY_HEX, 'hex');

function encryptData(text) {
  const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return encrypted;
}

function decryptData(encrypted) {
  const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

module.exports = { encryptData, decryptData };
