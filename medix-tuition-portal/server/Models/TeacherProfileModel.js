const mongoose = require("mongoose");

const teacherProfileSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true,
    },
    bio: {
        type: String,
        default: "",
    },
    subjects: [{
        type: String,
        trim: true,
    }],
    qualifications: [{
        type: String,
        trim: true,
    }],
    experience: {
        type: Number,
        default: 0,
    },
    // ── Pricing & Service Type ──
    serviceType: {
        type: String,
        enum: ["hourly", "monthly", "both"],
        default: "both",
    },
    hourlyRate: {
        type: Number,
        default: 0,
    },
    monthlyRate: {
        type: Number,
        default: 0,
    },
    availability: [{
        day: {
            type: String,
            enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        },
        startTime: String,
        endTime: String,
    }],
    teachingMode: {
        type: String,
        enum: ["online", "physical", "both"],
        default: "both",
    },
    location: {
        type: String,
        default: "",
    },
    rating: {
        type: Number,
        default: 0,
    },
    totalReviews: {
        type: Number,
        default: 0,
    },
}, { timestamps: true });

module.exports = mongoose.model("TeacherProfile", teacherProfileSchema);
