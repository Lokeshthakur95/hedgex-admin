// routes/admin.routes.js
const express = require("express");
const {
    sendOtpLogin,
    verifyOtpLogin,
    sendResetPasswordOtp,
    verifyOtpReset,
    resetPassword,
    resendOTP,
    limitOrderFunctionality,
    getAdminLimitOrders,
} = require("../controllers/admin.controller");

const { adminAuth } = require("../middlewares/admin.midleware");

const adminRouter = express.Router();

adminRouter.post("/send-otp/login", sendOtpLogin);
adminRouter.post("/verify-otp/login", verifyOtpLogin);
adminRouter.post("/send-otp/reset-password", sendResetPasswordOtp);
adminRouter.post("/verify-otp/reset-password", verifyOtpReset);
adminRouter.post("/reset-password", resetPassword);
adminRouter.post("/resend-otp", resendOTP);
adminRouter.post("/limit-order",adminAuth, limitOrderFunctionality);
adminRouter.get("/limit/orders", adminAuth, getAdminLimitOrders);



module.exports = adminRouter;
