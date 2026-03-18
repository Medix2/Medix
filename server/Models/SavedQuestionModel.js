const mongoose = require('mongoose');

const savedQuestionSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true },
    mcq: { type: mongoose.Schema.Types.ObjectId, ref: 'MCQ', required: true },
    savedAt: { type: Date, default: Date.now }
});

// Prevent duplicate saves
savedQuestionSchema.index({ user: 1, mcq: 1 }, { unique: true });

module.exports = mongoose.model('SavedQuestion', savedQuestionSchema);
