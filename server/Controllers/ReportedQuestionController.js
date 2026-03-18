const ReportedQuestion = require('../Models/ReportedQuestionModel');

const reportQuestion = async (req, res) => {
    try {
        const { userId, mcqId, issueTypes, description } = req.body;
        if (!userId || !mcqId || !issueTypes || issueTypes.length === 0) {
            return res.status(400).json({ success: false, message: 'userId, mcqId, and at least one issueType are required.' });
        }

        // Check for existing report from same user for same question
        const existing = await ReportedQuestion.findOne({ user: userId, mcq: mcqId, status: 'pending' });
        if (existing) {
            return res.status(400).json({ success: false, message: 'You have already reported this question.' });
        }

        await ReportedQuestion.create({ user: userId, mcq: mcqId, issueTypes, description });
        res.status(201).json({ success: true, message: 'Question reported successfully.' });
    } catch (error) {
        console.error('Report error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

const getAllReports = async (req, res) => {
    try {
        const { status } = req.query;
        const filter = status ? { status } : {};
        const reports = await ReportedQuestion.find(filter)
            .populate('user', 'name email')
            .populate({
                path: 'mcq',
                populate: [
                    { path: 'subject', select: 'name' },
                    { path: 'chapter', select: 'name' },
                    { path: 'topic', select: 'name' }
                ]
            })
            .sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: reports });
    } catch (error) {
        console.error('Get reports error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

const updateReportStatus = async (req, res) => {
    try {
        const { reportId } = req.params;
        const { status } = req.body;
        const report = await ReportedQuestion.findByIdAndUpdate(reportId, { status }, { new: true });
        if (!report) return res.status(404).json({ success: false, message: 'Report not found.' });
        res.status(200).json({ success: true, data: report });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

const deleteReport = async (req, res) => {
    try {
        const { reportId } = req.params;
        await ReportedQuestion.findByIdAndDelete(reportId);
        res.status(200).json({ success: true, message: 'Report deleted.' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

module.exports = { reportQuestion, getAllReports, updateReportStatus, deleteReport };
