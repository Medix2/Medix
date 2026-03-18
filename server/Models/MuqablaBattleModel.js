const mongoose = require('mongoose');

const muqablaBattleSchema = new mongoose.Schema({
    battleName: { type: String, default: '' },
    battleType: { type: String, enum: ['solo', 'live'], default: 'solo' },
    joinCode: { type: String, default: '' },
    status: { type: String, enum: ['waiting', 'in-progress', 'completed', 'cancelled'], default: 'waiting' },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: true,
    },
    opponent: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        default: null,
    },
    mode: {
        type: String,
        enum: ['quick', 'classic', 'ranked'],
        required: true,
    },
    subject: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subject',
    },
    mcqs: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MCQ',
    }],
    playerAnswers: [{
        mcq: { type: mongoose.Schema.Types.ObjectId, ref: 'MCQ' },
        selectedAnswer: String,
        isCorrect: Boolean,
        timeTaken: Number,
    }],
    opponentAnswers: [{
        mcq: { type: mongoose.Schema.Types.ObjectId, ref: 'MCQ' },
        selectedAnswer: String,
        isCorrect: Boolean,
        timeTaken: Number,
    }],
    playerScore: { type: Number, default: 0 },
    opponentScore: { type: Number, default: 0 },
    playerTotalTime: { type: Number, default: 0 },
    opponentTotalTime: { type: Number, default: 0 },
    result: {
        type: String,
        enum: ['win', 'loss', 'draw', 'pending'],
        default: 'pending',
    },
    opponentResult: {
        type: String,
        enum: ['win', 'loss', 'draw', 'pending'],
        default: 'pending',
    },
    opponentName: { type: String, default: 'Medix Bot' },
    opponentAccuracy: { type: Number, default: 75 },
    playerFinished: { type: Boolean, default: false },
    opponentFinished: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('MuqablaBattle', muqablaBattleSchema);
