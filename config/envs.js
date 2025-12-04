/* eslint-disable max-len */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, './env/dev.env') });



module.exports = {

  PORT: process.env.PORT || 8100,
  QUEUE_PORT: process.env.QUEUE_PORT || 8010,
  NODE_ENV: process.env.NODE_ENV || 'development',

  MONGODB_CONNECTION_STRING: process.env.MONGODB_CONNECTION_STRING,




  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || 1800,

  SALT_ROUNDS: parseInt(process.env.SALT_ROUNDS, 10) || 10,



  HOSTNAME: process.env.HOSTNAME,
  INITIAL_VECTOR_HEX: process.env.INITIAL_VECTOR_HEX,
  SECURITY_KEY_HEX: process.env.SECURITY_KEY_HEX,

  ZEPTOMAIL_URL: process.env.ZEPTOMAIL_URL,
  ZEPTOMAIL_TOKEN: process.env.ZEPTOMAIL_TOKEN,
  ZEPTOMAIL_FROM_ADDRESS: process.env.ZEPTOMAIL_FROM_ADDRESS,
  ZEPTOMAIL_FROM_NAME: process.env.ZEPTOMAIL_FROM_NAME,
  OTP_EXPIRY: process.env.OTP_EXPIRY || 300,

  CLIENT_ID: process.env.CLIENT_ID,
  CLIENT_SECRET: process.env.CLIENT_SECRET,

  ADMIN_EMAIL: process.env.ADMIN_EMAIL,
  ADMIN_PASS: process.env.ADMIN_PASS,

  ALLOWED_ORIGIN: process.env.ALLOWED_ORIGIN,









};
