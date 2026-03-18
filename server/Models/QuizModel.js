const mongoose = require('mongoose');

const QuizSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    quizName: {
        type: String,
        required: true,
    },
    quizType: {
        type: String,
        enum: ['chapter-wise', 'topic-wise'],
        default: 'topic-wise',
    },
    difficultyLevel: {
        type: String,
        enum: ['easy', 'medium', 'hard'],
    },
    numberOfMcqs: {
        type: Number,
        default: 0,
    },
    duration: {
        type: Number,
        required: true,
    },
    selectedSubject: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subject',
    },
    selectedSubjects: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subject',
    }],
    selectedChapters: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Chapter',
    }],
    selectedTopics: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Topic',
    }],
    mcqs: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MCQ',
    }],
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Quiz', QuizSchema);