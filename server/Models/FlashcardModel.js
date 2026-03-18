const mongoose = require('mongoose');

const flashcardSchema = new mongoose.Schema({
    flashcardCategory: { type: mongoose.Schema.Types.ObjectId, ref: 'FlashcardCategory' },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'FlashcardSubject', required: true },
    chapter: { type: mongoose.Schema.Types.ObjectId, ref: 'FlashcardChapter', required: true },
    topic: { type: mongoose.Schema.Types.ObjectId, ref: 'FlashcardTopic', required: true },
    questionText: { type: String },
    questionImage: { type: String },
    answerText: { type: String },
    answerImage: { type: String },
    createdAt: { type: Date, default: Date.now }
});

flashcardSchema.pre('validate', function (next) {
    if (!this.questionText && !this.questionImage) {
        next(new Error('Either questionText or questionImage must be provided.'));
    } else {
        next();
    }
});

module.exports = mongoose.model('Flashcard', flashcardSchema);
