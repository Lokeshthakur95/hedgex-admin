
const Joi = require("joi");

function validateLogin(object) {
  return Joi.object({
    email: Joi.string().email().lowercase().required(),
    password: Joi.string().required(),
  }).validate(object);
}


function validateOtp(object) {
  return Joi.object({
    email: Joi.string().email().lowercase().required(),
    otp: Joi.string().length(6).required(),
  }).validate(object);
}


function validateForgetPassword(object) {
  return Joi.object({
    email: Joi.string().email().trim().required(),
  }).validate(object);
}

function validateVerifyOtpForgetPassword(object) {
  return Joi.object({
    email: Joi.string().email().trim().required(),
    otp: Joi.string().length(6).required(),
    nonce: Joi.string().required(),
  }).validate(object);
}

function validateResetPassword(object) {
  return Joi.object({
    email: Joi.string().email().trim().required(),

    password: Joi.string()
      .min(8)
      .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/)
      .required(),
    confirmPassword: Joi.string()
      .min(8)
      .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/)
      .required(),
    nonce: Joi.string().required(),
  }).validate(object);
}

function validateResendOTP(object) {
  return Joi.object({
    email: Joi.string().email().trim().required(),
    flag: Joi.string()
      .valid(
        "forget-password",
        "forget-password-login",
        "resend-otp-login",
        "resend-otp-register"
      )
      .required(),
  }).validate(object);
}


module.exports = {
    validateLogin,
    validateOtp,
    validateForgetPassword,
    validateVerifyOtpForgetPassword,
    validateResetPassword,
    validateResendOTP
};

