const mongoose = require('mongoose');

const mcqSchema = new mongoose.Schema({
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    chapter: { type: mongoose.Schema.Types.ObjectId, ref: 'Chapter', required: true },
    topic: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic', required: true },
    questionText: { type: String },
    questionImage: { type: String },
    options: { type: [String], required: true, validate: v => v.length >= 2 },
    answer: { type: String, required: true },
    explanation: { type: String },
    explanationImage: { type: String },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    createdAt: { type: Date, default: Date.now }
});

// Performance indexes for common query patterns
mcqSchema.index({ topic: 1 });
mcqSchema.index({ chapter: 1, difficulty: 1 });
mcqSchema.index({ subject: 1 });
mcqSchema.index({ createdAt: -1 });

// Custom validation to ensure either text or image is provided for question
mcqSchema.pre('validate', function (next) {
    if (!this.questionText && !this.questionImage) {
        next(new Error('Either questionText or questionImage must be provided.'));
    } else {
        next();
    }
    next();
});

const MCQ = mongoose.model('MCQ', mcqSchema);

module.exports = MCQ;