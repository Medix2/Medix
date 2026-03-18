const userModel = require("../Models/UserModel");
const PasswordReset = require("../Models/PasswordResetModel");
const { hashPass } = require("../Utils/AuthUtils");
const transporter = require("../Config/email");
const crypto = require("crypto");
require('dotenv').config();

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";

/**
 * Request Password Reset - Sends email with reset link
 * User enters email, receives link to reset password
 */
const requestPasswordReset = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ success: false, message: "Email is required" });
        }

        // Find user by email
        const user = await userModel.findOne({ email: email.toLowerCase() });
        if (!user) {
            // Don't reveal if email exists or not for security
            return res.status(200).json({
                success: true,
                message: "If this email is registered, you will receive a password reset link."
            });
        }

        // Delete any existing reset tokens for this user
        await PasswordReset.deleteMany({ userId: user._id });

        // Generate secure token
        const resetToken = crypto.randomBytes(32).toString("hex");

        // Save token to database
        await PasswordReset.create({
            userId: user._id,
            token: resetToken,
            expiresAt: new Date(Date.now() + 60 * 60 * 1000) // 1 hour
        });

        // Create reset link
        const resetLink = `${FRONTEND_URL}/reset-password/${resetToken}`;

        // Send email
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: user.email,
            subject: 'Password Reset - Medix Prep Point',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <h2 style="color: #004e40;">Password Reset Request</h2>
                    <p>Dear ${user.name},</p>
                    <p>We received a request to reset your password. Click the button below to set a new password:</p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${resetLink}" 
                           style="background: #004e40; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold;">
                            Reset Password
                        </a>
                    </div>
                    <p style="color: #666; font-size: 14px;">This link will expire in 1 hour.</p>
                    <p style="color: #666; font-size: 14px;">If you didn't request this, please ignore this email.</p>
                    <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                    <p style="color: #999; font-size: 12px;">Medix Prep Point Team</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log(`Password reset email sent to: ${user.email}`);

        res.status(200).json({
            success: true,
            message: "If this email is registered, you will receive a password reset link."
        });

    } catch (error) {
        console.error("Error sending password reset email:", error);
        res.status(500).json({
            success: false,
            message: "Failed to send reset email. Please try again later.",
            error: error.message
        });
    }
};

/**
 * Reset Password with Token
 * User clicks link from email, enters new password
 */
const resetPasswordWithToken = async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        if (!token || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Token and new password are required"
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters"
            });
        }

        // Find valid token
        const resetRecord = await PasswordReset.findOne({
            token,
            used: false,
            expiresAt: { $gt: new Date() }
        });

        if (!resetRecord) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired reset link. Please request a new one."
            });
        }

        // Hash new password
        const hashedPassword = await hashPass(newPassword);

        // Update user's password
        await userModel.findByIdAndUpdate(resetRecord.userId, {
            password: hashedPassword
        });

        // Mark token as used
        resetRecord.used = true;
        await resetRecord.save();

        res.status(200).json({
            success: true,
            message: "Password reset successfully! You can now login with your new password."
        });

    } catch (error) {
        console.error("Error resetting password:", error);
        res.status(500).json({
            success: false,
            message: "Failed to reset password",
            error: error.message
        });
    }
};

/**
 * Admin Reset Password
 * Admin can reset any student's password
 */
const adminResetPassword = async (req, res) => {
    try {
        const { userId, newPassword } = req.body;

        if (!userId || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "User ID and new password are required"
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters"
            });
        }

        const user = await userModel.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Prevent resetting admin passwords (extra safety)
        if (user.role === 1) {
            return res.status(403).json({
                success: false,
                message: "Cannot reset admin passwords through this endpoint"
            });
        }

        // Hash and update password
        const hashedPassword = await hashPass(newPassword);
        await userModel.findByIdAndUpdate(userId, { password: hashedPassword });

        res.status(200).json({
            success: true,
            message: `Password reset successfully for ${user.name}`
        });

    } catch (error) {
        console.error("Error in admin reset password:", error);
        res.status(500).json({
            success: false,
            message: "Failed to reset password",
            error: error.message
        });
    }
};

/**
 * Validate Reset Token
 * Check if token is valid before showing reset form
 */
const validateResetToken = async (req, res) => {
    try {
        const { token } = req.params;

        const resetRecord = await PasswordReset.findOne({
            token,
            used: false,
            expiresAt: { $gt: new Date() }
        });

        if (!resetRecord) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired reset link"
            });
        }

        res.status(200).json({
            success: true,
            message: "Token is valid"
        });

    } catch (error) {
        console.error("Error validating token:", error);
        res.status(500).json({
            success: false,
            message: "Failed to validate token"
        });
    }
};

module.exports = {
    requestPasswordReset,
    resetPasswordWithToken,
    adminResetPassword,
    validateResetToken
};
