// routes/admin.routes.js
const express = require("express");
const {
    sendOtpLogin,
    verifyOtpLogin,
    sendResetPasswordOtp,
    verifyOtpReset,
    resetPassword,
    resendOTP
} = require("../controllers/admin.controller");

const adminRouter = express.Router();

adminRouter.post("/send-otp/login", sendOtpLogin);
adminRouter.post("/verify-otp/login", verifyOtpLogin);
adminRouter.post("/send-otp/reset-password", sendResetPasswordOtp);
adminRouter.post("/verify-otp/reset-password", verifyOtpReset);
adminRouter.post("/reset-password", resetPassword);
adminRouter.post("/resend-otp", resendOTP);

module.exports = adminRouter;
