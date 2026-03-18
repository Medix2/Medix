const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    subject: {
        type: String,
        required: true,
    },
    bookingType: {
        type: String,
        enum: ["session", "monthly"],
        default: "session",
    },

    // ── Session-based fields ──
    date: {
        type: Date,
    },
    timeSlot: {
        start: { type: String },
        end: { type: String },
    },

    // ── Monthly-based fields ──
    monthlyDetails: {
        startDate: { type: Date },
        endDate: { type: Date },
        sessionsPerWeek: { type: Number, default: 3 },
        preferredDays: [{ type: String }],
        preferredTime: { type: String, default: "" },
        agreedMonthlyRate: { type: Number, default: 0 },
        durationMonths: { type: Number, default: 1 },
    },

    status: {
        type: String,
        enum: ["pending", "confirmed", "active", "completed", "cancelled"],
        default: "pending",
    },
    mode: {
        type: String,
        enum: ["online", "physical"],
        required: true,
    },
    notes: {
        type: String,
        default: "",
    },
}, { timestamps: true });

module.exports = mongoose.model("Booking", bookingSchema);
