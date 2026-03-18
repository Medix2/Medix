const mongoose = require('mongoose');

const reportedQuestionSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true },
    mcq: { type: mongoose.Schema.Types.ObjectId, ref: 'MCQ', required: true },
    issueTypes: [{ type: String, enum: ['Wrong Answer', 'Incorrect Explanation', 'Incorrect Question', 'Incorrect Options'] }],
    description: { type: String, default: '' },
    status: { type: String, enum: ['pending', 'reviewed', 'resolved', 'dismissed'], default: 'pending' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ReportedQuestion', reportedQuestionSchema);
