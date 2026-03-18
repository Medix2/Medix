const mongoose = require('mongoose');

const testAttemptSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    test: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Test',
        required: true,
    },
    attemptedQuestions: [{
        question: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'MCQ',
            required: true,
        },
        selectedAnswer: String,
        isCorrect: Boolean, // Track if answer is correct
    }],
    startTime: {
        type: Date,
        required: true,
    },
    endTime: {
        type: Date,
    },
    score: {
        type: Number,
        default: 0,
    },
    timeTaken: {
        type: Number, // Time taken in seconds
        default: 0,
    },
    totalPauseDuration: {
        type: Number, // Total pause duration in seconds
        default: 0,
    },
}, { timestamps: true }); // Add timestamps for better tracking

// Performance indexes for leaderboard and dashboard queries
testAttemptSchema.index({ user: 1 });
testAttemptSchema.index({ createdAt: -1 });
testAttemptSchema.index({ user: 1, createdAt: -1 });
testAttemptSchema.index({ test: 1 });

module.exports = mongoose.model('TestAttempt', testAttemptSchema);