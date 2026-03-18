const mongoose = require('mongoose');

const preparationAttemptSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    topic: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Topic',
        required: true,
    },
    attemptedQuestions: [
        {
            question: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'MCQ',
                required: true,
            },
            selectedAnswer: String,
            isCorrect: Boolean,
        },
    ],
    startTime: {
        type: Date,
        required: true,
    },
    endTime: {
        type: Date,
        required: true,
    },
    score: {
        type: Number,
        required: true,
    },
    timeTaken: {
        type: Number,
        required: true,
    },
});

// Performance indexes for leaderboard and dashboard queries
preparationAttemptSchema.index({ user: 1 });
preparationAttemptSchema.index({ createdAt: -1 });
preparationAttemptSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('PreparationAttempt', preparationAttemptSchema);