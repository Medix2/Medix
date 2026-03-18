const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
    },
    phone: {
        type: String,
        required: true,
    },
    password: {
        type: String,
        required: true,
    },
    role: {
        type: Number,
        default: 0, // 0 = Student, 1 = Teacher, 2 = Admin
    },
    gender: {
        type: String,
        enum: ["male", "female", "other"],
        default: "male",
    },
    profileVisibility: {
        type: String,
        enum: ["all", "booked_only"],
        default: "all",
    },
    city: {
        type: String,
        default: "",
    },
    photo: {
        type: String,
        default: "",
    },
    // ── NIC Verification ──
    nicImage: {
        type: String,
        default: "",
    },
    nicStatus: {
        type: String,
        enum: ["not_submitted", "pending", "approved", "rejected"],
        default: "not_submitted",
    },
    nicRejectReason: {
        type: String,
        default: "",
    },
    isApproved: {
        type: Boolean,
        default: false, // Teachers need admin approval
    },
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
