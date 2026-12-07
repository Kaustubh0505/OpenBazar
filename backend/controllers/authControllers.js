import User from "../models/User.js";
import { generateOtp } from "../utils/GenerateOtp.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv"
import { sendEmail } from "../utils/sendEmail.js";
import { OAuth2Client } from "google-auth-library"; // Import Google Auth Library
dotenv.config()
import bcrypt from "bcryptjs";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const normalizeEmail = (email) => typeof email === "string" ? email.trim().toLowerCase() : "";
const validOtp = (otp) => typeof otp === "string" && /^\d{6}$/.test(otp);
const assignOtp = async (user, purpose) => {
    const otp = generateOtp();
    user.otp = await bcrypt.hash(otp, 10);
    user.otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
    user.otpPurpose = purpose;
    await user.save();
    return otp;
};
const checkOtp = async (user, otp, purpose) => Boolean(
    user?.otp && user.otpPurpose === purpose &&
    user.otpExpiry && user.otpExpiry.getTime() > Date.now() &&
    validOtp(otp) && await bcrypt.compare(otp, user.otp)
);
const clearOtp = (user) => {
    user.otp = undefined;
    user.otpExpiry = undefined;
    user.otpPurpose = undefined;
};


export const googleLogin = async (req, res) => {
    try {
        const { credential } = req.body;

        if (!credential) {
            return res.status(400).json({
                message: "Google ID token (credential) missing",
            });
        }

        const ticket = await client.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID,
        })


        const payload = ticket.getPayload();
        const { email, name, picture } = payload;


        let user = await User.findOne({ email });

        if (!user) {
            // Create new user
            const randomPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);
            const hashedPass = await bcrypt.hash(randomPassword, 10);

            user = new User({
                name,
                email,
                password: hashedPass,
                role: "buyer",
                isEmailVerified: true,
            });

            await user.save();
        }

        // Generate Token
        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        return res.status(200).json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                picture: picture,
            },
        });

    } catch (error) {
        console.error("Google Login Error:", error);
        res.status(500).json({ message: "Google login failed" });
    }
};



//signup otp
export const sendOtp = async (req, res) => {
    const { name, phone, password, role } = req.body;
    const email = normalizeEmail(req.body.email);
    const normalizedPhone = typeof phone === "string" ? phone.trim() : "";

    try {
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email and password are required",
            });
        }
        if (password.length < 6 || (normalizedPhone && !/^[6-9]\d{9}$/.test(normalizedPhone))) {
            return res.status(400).json({ message: "Password or phone number is invalid" });
        }

        let user = await User.findOne({ email });

        if (user?.isEmailVerified) {
            return res.status(400).json({
                message: "User already exists. Please login.",
            });
        }

        const hashedPass = await bcrypt.hash(password, 10)

        if (!user) {
            user = new User({
                name,
                email,
                password: hashedPass,
                ...(normalizedPhone ? { phone: normalizedPhone } : {}),
                role: role === "seller" ? "seller" : "buyer",
            });
        } else {
            user.name = name;
            user.password = hashedPass;
            user.phone = normalizedPhone || undefined;
            user.role = role === "seller" ? "seller" : "buyer";
        }
        const otp = await assignOtp(user, "signup");

        try {
          await sendEmail({
            to: email,
            subject: "Your OTP for OpenBazaar Email Verification",
            text: `
          Hello,
          
          Thank you for signing up with OpenBazaar.
          Your One-Time Password (OTP) for email verification is:
          ${otp}
          This OTP is valid for 5 minutes. Please do not share it with anyone.

          If you did not request this verification, please ignore this email.

          Best regards,
          OpenBazaar Team
            `,
          });
        } catch (error) {
          console.error("Signup OTP delivery failed:", error);
          return res.status(503).json({ message: "Could not send the code. Please try again shortly." });
        }
        return res.status(200).json({
            success: true,
            message: "OTP sent for signup",
        });
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
};


//verify otp
export const verifyOtp = async (req, res) => {
    const { email, otp } = req.body;

    try {
        if (!email || !validOtp(otp)) {
            return res.status(400).json({ message: "Email and a six-digit code are required" });
        }
        const user = await User.findOne({ email: normalizeEmail(email) });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (user.isEmailVerified || !await checkOtp(user, otp, "signup")) {
            return res.status(400).json({ message: "Invalid or expired OTP" });
        }

        user.isEmailVerified = true;
        clearOtp(user);
        await user.save();

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        return res.status(200).json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
            },
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};



//login
export const login = async (req, res) => {
    const { identifier, password } = req.body;

    try {
        if (!identifier || !password) {
            return res.status(400).json({
                message: "Identifier and password are required",
            });
        }

        const user = await User.findOne({
            $or: [{ email: identifier }, { phone: identifier }],
        }).select("+password");
        if (!user) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        if (user.isBlocked) {
            return res.status(403).json({ message: "Your account has been blocked. Please contact support." });
        }

        if (!user.isEmailVerified) {
            return res.status(403).json({ message: "Verify your email before logging in" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        return res.status(200).json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
            },
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};



//send login otp
export const sendLoginOtp = async (req, res) => {
    const email = normalizeEmail(req.body.email);

    try {
        if (!email) {
            return res.status(400).json({ message: "email is required" });
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                message: "User not found. Please signup.",
            });
        }
        if (!user.isEmailVerified || user.isBlocked) {
            return res.status(403).json({ message: "This account cannot use email login" });
        }

        const otp = await assignOtp(user, "login");
        try {
          await sendEmail({
            to: email,
            subject: "OTP verification for OpenBazaar",
            text: `Your OpenBazar login code is ${otp}. It is valid for 5 minutes. If you did not request it, ignore this email.`,
          });
        } catch (error) {
          console.error("Login OTP delivery failed:", error);
          return res.status(503).json({ message: "Could not send the code. Please try again shortly." });
        }

        return res.status(200).json({
            success: true,
            message: "OTP sent for login",
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};



//verify login otp
export const verifyLoginOtp = async (req, res) => {
    const { email, otp } = req.body;

    try {
        if (!email || !validOtp(otp)) {
            return res.status(400).json({ message: "Email and a six-digit code are required" });
        }
        const user = await User.findOne({ email: normalizeEmail(email) });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (!user.isEmailVerified || user.isBlocked) {
            return res.status(403).json({ message: "This account cannot use email login" });
        }
        if (!await checkOtp(user, otp, "login")) {
            return res.status(400).json({ message: "Invalid or expired OTP" });
        }

        clearOtp(user);
        await user.save();

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        return res.status(200).json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
            },
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

// Forgot Password - Send OTP
export const forgotPassword = async (req, res) => {
    const email = normalizeEmail(req.body.email);

    try {
        if (!email) {
            return res.status(400).json({ message: "Email is required" });
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const otp = await assignOtp(user, "password-reset");
        try {
          await sendEmail({
            to: email,
            subject: "Reset Password OTP - OpenBazaar",
            text: `
          Hello ${user.name},

          You requested to reset your password.
          Your One-Time Password (OTP) is:
          ${otp}
          This OTP is valid for 5 minutes.
          
          If you did not request this, please ignore this email.
          
          Best,
          OpenBazaar Team
            `,
          });
        } catch (error) {
          console.error("Reset OTP delivery failed:", error);
          return res.status(503).json({ message: "Could not send the code. Please try again shortly." });
        }

        return res.status(200).json({
            success: true,
            message: "OTP sent to your email",
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

// Verify Reset OTP (Intermediate step)
export const verifyResetOtp = async (req, res) => {
    const { email, otp } = req.body;

    try {
        if (!email || !otp) {
            return res.status(400).json({ message: "Email and OTP are required" });
        }

        const user = await User.findOne({ email: normalizeEmail(email) });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (!await checkOtp(user, otp, "password-reset")) {
            return res.status(400).json({ message: "Invalid or expired OTP" });
        }

        return res.status(200).json({
            success: true,
            message: "OTP verified successfully",
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

// Reset Password - Verify OTP and Set New Password
export const resetPassword = async (req, res) => {
    const { email, otp, newPassword } = req.body;

    try {
        if (!email || !otp || !newPassword) {
            return res.status(400).json({ message: "Email, OTP, and new password are required" });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters" });
        }
        const user = await User.findOne({ email: normalizeEmail(email) });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (!await checkOtp(user, otp, "password-reset")) {
            return res.status(400).json({ message: "Invalid or expired OTP" });
        }

        const hashedPass = await bcrypt.hash(newPassword, 10);

        user.password = hashedPass;
        clearOtp(user);
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password reset successfully. You can now login.",
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};
