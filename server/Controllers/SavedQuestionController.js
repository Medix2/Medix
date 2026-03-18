const SavedQuestion = require('../Models/SavedQuestionModel');

// Toggle save (save if not saved, unsave if already saved)
const toggleSaveQuestion = async (req, res) => {
    try {
        const { userId, mcqId } = req.body;
        if (!userId || !mcqId) {
            return res.status(400).json({ success: false, message: 'userId and mcqId are required.' });
        }

        const existing = await SavedQuestion.findOne({ user: userId, mcq: mcqId });
        if (existing) {
            await SavedQuestion.deleteOne({ _id: existing._id });
            return res.status(200).json({ success: true, saved: false, message: 'Question unsaved.' });
        } else {
            await SavedQuestion.create({ user: userId, mcq: mcqId });
            return res.status(201).json({ success: true, saved: true, message: 'Question saved.' });
        }
    } catch (error) {
        console.error('Toggle save error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// Get all saved questions for a user (populated with MCQ data)
const getSavedQuestions = async (req, res) => {
    try {
        const { userId } = req.params;
        const saved = await SavedQuestion.find({ user: userId })
            .populate({
                path: 'mcq',
                populate: [
                    { path: 'subject', select: 'name' },
                    { path: 'chapter', select: 'name' },
                    { path: 'topic', select: 'name' }
                ]
            })
            .sort({ savedAt: -1 });

        res.status(200).json({ success: true, data: saved });
    } catch (error) {
        console.error('Get saved questions error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// Check if a question is saved by the user
const checkSaved = async (req, res) => {
    try {
        const { userId, mcqId } = req.query;
        const exists = await SavedQuestion.findOne({ user: userId, mcq: mcqId });
        res.status(200).json({ success: true, saved: !!exists });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// Check multiple MCQ IDs at once (for loading existing saved states)
const checkSavedBulk = async (req, res) => {
    try {
        const { userId, mcqIds } = req.body;
        const savedDocs = await SavedQuestion.find({ user: userId, mcq: { $in: mcqIds } });
        const savedSet = savedDocs.map(d => d.mcq.toString());
        res.status(200).json({ success: true, savedIds: savedSet });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

module.exports = { toggleSaveQuestion, getSavedQuestions, checkSaved, checkSavedBulk };
