const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Admin = require('../modals/admin.modal');
const Order = require('../modals/limit.order.modal');
const sendEmail = require('../utils/sendEmail');
const crypto = require('crypto');
const { OTP_TEMPLATE, LOGIN_TEMPLATE } = require('../utils/constants');
const { otpPurpose, otpType, generateOtp, checkValidOTP, checkOTPExpiry } = require('../services/otp_helper');

const {
    validateLogin,
    validateOtp,
    validateForgetPassword,
    validateVerifyOtpForgetPassword,
    validateResetPassword,
    validateResendOTP

} = require('../validators/admin.validator');

const { JWT_SECRET, JWT_EXPIRES_IN } = require('../../config/envs');
const { ContractMissingDeployDataError } = require('web3');


// ----------------------------------------------------
// Utility : Send OTP Email
// ----------------------------------------------------
async function sendOtpEmail(email, purpose) {
    const { expired, ttl } = await checkOTPExpiry({
        purpose,
        type: otpType.EMAIL,
        value: email
    });

    if (!expired) {
        return {
            status: false,
            message: `OTP already sent. Please wait ${ttl} sec.`
        };
    }

    const { otp } = await generateOtp({
        purpose,
        type: otpType.EMAIL,
        value: email
    });

    console.log(`🔐 OTP (${purpose}) for ${email}: ${otp}`);

    // send OTP email
    await sendEmail({
        to: email,
        data: otp,
        template: OTP_TEMPLATE
    });

    return { status: true };
}



// ----------------------------------------------------
// 1️⃣ SEND OTP FOR LOGIN
// ----------------------------------------------------
async function sendOtpLogin(req, res) {
    const { error } = validateLogin(req.body);
    if (error)
        return res.status(400).json({ message: error.details[0].message });

    let { email, password } = req.body;
    email = email.toLowerCase();

    try {
        const admin = await Admin.findOne({ email });

        if (!admin)
            return res.status(404).json({ message: 'Admin not found' });

        const validPassword = await bcrypt.compare(password, admin.password);
        if (!validPassword)
            return res.status(401).json({ message: 'Incorrect password' });

        const response = await sendOtpEmail(email, otpPurpose.LOGIN);
        if (!response.status)
            return res.status(400).json({ message: response.message });

        return res.status(200).json({
            message: 'OTP sent to your email'
        });

    } catch (err) {
        console.error('sendOtpLogin error:', err);
        return res.status(500).json({
            message: 'Something went wrong, please try again.'
        });
    }
}



// ----------------------------------------------------
// 2️⃣ VERIFY OTP AND LOGIN
// ----------------------------------------------------
async function verifyOtpLogin(req, res) {
    const { error } = validateOtp(req.body);
    if (error)
        return res.status(400).json({ message: error.details[0].message });

    let { email, otp } = req.body;
    email = email.toLowerCase();

    try {
        const valid = await checkValidOTP({
            purpose: otpPurpose.LOGIN,
            type: otpType.EMAIL,
            value: email,
            otp
        });

        if (!valid)
            return res.status(400).json({ message: 'Invalid or expired OTP' });

        const admin = await Admin.findOne({ email }).lean();
        if (!admin)
            return res.status(404).json({ message: 'Admin not found' });

        const token = jwt.sign(
            { id: admin._id , role:"admin"},
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES_IN }
        );

        // send login success email
        await sendEmail({
            to: admin.email,
            data: { email: admin.email },
            template: LOGIN_TEMPLATE
        });

        return res.status(200).json({
            message: 'Login successful',
            token,
            admin: {
                email: admin.email
            }
        });

    } catch (err) {
        console.error('verifyOtpLogin error:', err);
        return res.status(500).json({
            message: 'Something went wrong, please try again.'
        });
    }
}



// Forgot password: send OTP
async function sendResetPasswordOtp(req, res) {
    const { error } = validateForgetPassword(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });
    let { email } = req.body;
    if (!email) {
        return res.status(400).json({ message: "please, provide email to forgot the password" })
    }

    email = email.toLowerCase();
    const admin = await Admin.findOne({ email }).lean();
    if (!admin) return res.status(404).json({ message: 'User not found' });
    const nonce = crypto.randomBytes(16).toString('hex');
    const response = await sendOtpEmail(email, otpPurpose.RESET);
    if (response.status === false) return res.status(400).json({ message: response.message });

    return res.status(200).json({ message: 'OTP sent', nonce });
}


// verify otp 

async function verifyOtpReset(req, res) {
    const { error } = validateOtp(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });
    const { email, otp } = req.body;
    if (!email || !otp) {
        return res.status(400).json({ message: 'Email or OTP  is required' });
    }
    const valid = await checkValidOTP({ purpose: otpPurpose.RESET, type: otpType.EMAIL, value: email, otp });
    if (!valid) return res.status(400).json({ message: 'Invalid or expired OTP' });


    return res.status(200).json({ message: 'OTP verified successfully' });

}


// Reset password
async function resetPassword(req, res) {

    let { email, password, confirmPassword } = req.body;
    if (!email || !password || !confirmPassword) {
        return res.status(400).json({ message: "Email, password or confirmPassword is missing" });
    }

    email = email.toLowerCase();

    if (password !== confirmPassword) {
        return res.status(400).json({ message: "Passwords must match" });
    }
    try {
        const admin = await Admin.findOne({ email }).lean();
        if (!admin) return res.status(404).json({ message: 'Admin not found' });


        const isSamePassword = await bcrypt.compare(password, admin.password);

        if (isSamePassword) {
            return res.status(400).json({ message: "New password must differ from old password" });
        }
        const pass = await bcrypt.hash(password, 10);
        const result = await Admin.updateOne(
            { email },
            { $set: { password: pass } }
        );


        if (result.matchedCount === 0) {
            return res.status(404).json({ message: "User not found" });
        }

        if (result.modifiedCount === 0) {
            return res.status(400).json({ message: "Password not updated. Please try again." });
        }

        return res.status(200).json({ message: "Password updated successfully" });

    } catch (error) {
        console.error("Reset password error:", error);
        return res.status(500).json({ message: "Internal Server Error" });
    }
}


// Resend OTP (for various flows)
async function resendOTP(req, res) {
    const { error } = validateResendOTP(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });
    let { email, flag } = req.body;

    if (!email || !flag) {
        return res.status(400).jason({ message: "either email or flag are  missing" })
    }


    email = email.toLowerCase();

    const mapping = {
        'forget-password': otpPurpose.RESET,
        'resend-otp-login': otpPurpose.LOGIN,
        'resend-otp-register': otpPurpose.VERIFY,
    };
    const purpose = mapping[flag];
    if (!purpose) return res.status(400).json({ message: 'Invalid flag' });

    const nonce = crypto.randomBytes(16).toString('hex');
    const response = await sendOtpEmail(email, purpose);
    if (response.status === false) return res.status(400).json({ message: response.message });
    return res.status(200).json({ message: 'OTP resent', nonce });
}



async function limitOrderFunctionality(req, res) {


    const adminId = req.adminId;
    const admin = req.admin;

    if (!admin || !adminId) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized: Admin not authenticated"
        });
    }


    const { symbol, side, price, quantity } = req.body;

    if (!symbol || !side || !price || !quantity) {
        return res.status(400).json({
            success: false,
            message: "All fields are required"
        });
    }

    if (side !== "BUY" && side !== "SELL") {
        return res.status(400).json({
            success: false,
            message: "Side must be either 'BUY' or 'SELL'"
        });
    }

    if (isNaN(price) || isNaN(quantity) || price <= 0 || quantity <= 0) {
        return res.status(400).json({
            success: false,
            message: "Price and Quantity must be positive numbers"
        });
    }


    const priceNum = Number(price);
    const qtyNum = Number(quantity);

    if (!Number.isFinite(priceNum) || priceNum <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid price"
        });
    }

    if (!Number.isFinite(qtyNum) || qtyNum <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid quantity"
        });
    }


    try {
        const order = await Order.create({
            admin_id: adminId,
            symbol,
            side,
            price: priceNum,
            quantity: qtyNum
        });

        return res.status(201).json({
            success: true,
            message: " limit order created",
            data: order
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Something went wrong while creating limit order",
        });
    }

}



async function getAdminLimitOrders(req, res) {
    const adminId = req.adminId;
    const admin = req.admin;

    if (!admin || !adminId) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized: Admin not authenticated"
        });
    }

    try {
        const orders = await Order.find({ admin_id: adminId })
            .sort({ createdAt: -1 }); // latest first

        return res.status(200).json({
            success: true,
            data: orders
        });

    } catch (error) {
        console.error("getAdminLimitOrders error:", error);
        return res.status(500).json({
            success: false,
            message: "Something went wrong while fetching limit orders"
        });
    }
}

module.exports = {
    sendOtpLogin,
    verifyOtpLogin,
    sendResetPasswordOtp,
    verifyOtpReset,
    resetPassword,
    resendOTP,
    limitOrderFunctionality,
    getAdminLimitOrders,

    


};




