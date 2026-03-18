const mongoose = require("mongoose");

const liveClassSchema = new mongoose.Schema({
    roomId: {
        type: String,
        required: true,
        unique: true,
    },
    teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    booking: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Booking",
    },
    subject: {
        type: String,
        required: true,
    },
    title: {
        type: String,
        default: "",
    },
    participants: [{
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        name: String,
        role: { type: String, enum: ["teacher", "student"] },
        joinedAt: { type: Date, default: Date.now },
    }],
    status: {
        type: String,
        enum: ["waiting", "live", "ended"],
        default: "waiting",
    },
    maxParticipants: {
        type: Number,
        default: 5,
    },
    startedAt: {
        type: Date,
    },
    endedAt: {
        type: Date,
    },
    chatHistory: [{
        sender: String,
        senderName: String,
        message: String,
        timestamp: { type: Date, default: Date.now },
    }],
}, { timestamps: true });

module.exports = mongoose.model("LiveClass", liveClassSchema);
