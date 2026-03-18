const mongoose = require("mongoose");
const PreparationAttempt = require("../Models/PreparationAttemptsModel");
const TestAttempt = require("../Models/TestAttemptModel");
const QuizAttempt = require("../Models/QuizAttemptModel");
const User = require("../Models/UserModel");
const cache = require('../Utils/cache');

/**
 * Get Leaderboard Rankings
 * Ranks users by total MCQs attempted across all attempt types
 * CACHED for 5 minutes to avoid repeated aggregation scans
 * 
 * Query Params:
 * - period: '1m', '2m', '3m', 'all' (default: 'all')
 * - search: string to filter by user name
 */
const getLeaderboard = async (req, res) => {
    try {
        const { period = 'all', search = '' } = req.query;
        const currentUserId = req.user ? req.user._id : null;

        // Check cache first (5 min TTL, keyed by period only — search is applied post-cache)
        const cacheKey = `leaderboard:${period}`;
        let fullLeaderboard = await cache.get(cacheKey);

        // Calculate date filter based on period
        let dateFilter = {};
        const now = new Date();

        if (period === 'daily') {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            dateFilter = { createdAt: { $gte: today } };
        } else if (period === '7d') {
            dateFilter = { createdAt: { $gte: new Date(now.setDate(now.getDate() - 7)) } };
        } else if (period === '1m') {
            dateFilter = { createdAt: { $gte: new Date(now.setMonth(now.getMonth() - 1)) } };
        } else if (period === '2m') {
            dateFilter = { createdAt: { $gte: new Date(now.setMonth(now.getMonth() - 2)) } };
        } else if (period === '3m') {
            dateFilter = { createdAt: { $gte: new Date(now.setMonth(now.getMonth() - 3)) } };
        }
        // 'all' = no date filter

        if (!fullLeaderboard) {
            // Cache MISS — run heavy aggregations
            const [prepAttempts, testAttempts, quizAttempts] = await Promise.all([
                PreparationAttempt.aggregate([
                    { $match: dateFilter },
                    { $group: { _id: '$user', correctCount: { $sum: { $ifNull: ['$score', 0] } } } }
                ]),
                TestAttempt.aggregate([
                    { $match: dateFilter },
                    { $group: { _id: '$user', correctCount: { $sum: { $ifNull: ['$score', 0] } } } }
                ]),
                QuizAttempt.aggregate([
                    { $match: dateFilter },
                    { $group: { _id: '$user', correctCount: { $sum: { $ifNull: ['$score', 0] } } } }
                ])
            ]);

            // Combine all correct counts by user
            const userAttempts = {};
            [...prepAttempts, ...testAttempts, ...quizAttempts].forEach(a => {
                if (!a._id) return;
                const id = a._id.toString();
                userAttempts[id] = (userAttempts[id] || 0) + (a.correctCount || 0);
            });

            // Get user details
            const userIds = Object.keys(userAttempts).map(id => new mongoose.Types.ObjectId(id));
            const users = await User.find({ _id: { $in: userIds } }).select('name photo email streak').lean();

            // Build leaderboard array
            fullLeaderboard = users.map(user => ({
                userId: user._id,
                name: user.name,
                photo: user.photo,
                email: user.email,
                streak: user.streak || 0,
                correctMcqs: userAttempts[user._id.toString()] || 0
            }));

            // Sort by correct MCQs (descending)
            fullLeaderboard.sort((a, b) => b.correctMcqs - a.correctMcqs);

            // Assign ranks
            fullLeaderboard = fullLeaderboard.map((entry, index) => ({
                ...entry,
                rank: index + 1,
                status: index < 3 ? 'top_performer' : (index < 10 ? 'rising' : 'member')
            }));

            // Cache for 5 minutes
            await cache.set(cacheKey, fullLeaderboard, 300);
        }

        let leaderboard = [...fullLeaderboard];

        // Find current user's rank (only if authenticated)
        const currentUserEntry = currentUserId
            ? leaderboard.find(e => e.userId.toString() === currentUserId.toString())
            : null;
        const currentUser = currentUserEntry || { rank: '-', correctMcqs: 0 };

        // Apply search filter if provided
        if (search && search.trim() !== '') {
            const searchLower = search.toLowerCase();
            leaderboard = leaderboard.filter(entry =>
                entry.name.toLowerCase().includes(searchLower)
            );
        }

        // Limit to top 100 for performance
        const topLeaderboard = leaderboard.slice(0, 100);

        return res.status(200).json({
            success: true,
            leaderboard: topLeaderboard,
            currentUser: {
                rank: currentUser.rank,
                correctMcqs: currentUser.correctMcqs,
                name: req.user ? req.user.name : null
            },
            totalUsers: leaderboard.length
        });

    } catch (error) {
        console.error('Error fetching leaderboard:', error.message, error.stack);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch leaderboard.',
            error: error.message
        });
    }
};

/**
 * Get list of tests for the per-test leaderboard dropdown
 */
const Test = require("../Models/TestModel");

const getTestsForLeaderboard = async (req, res) => {
    try {
        const tests = await Test.find({}).select('name slug').sort({ name: 1 });
        return res.status(200).json({ success: true, tests });
    } catch (error) {
        console.error('Error fetching tests:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch tests.' });
    }
};

/**
 * Get leaderboard for a specific test
 * Ranks users by score (accuracy * questions) for a given test
 */
const getTestLeaderboard = async (req, res) => {
    try {
        const { testId } = req.params;
        const currentUserId = req.user._id;

        const attempts = await TestAttempt.find({ test: testId });

        // Group by user ID, sum scores and total questions
        const userMap = {};
        attempts.forEach(a => {
            if (!a.user) return;
            const uid = a.user.toString();
            if (!userMap[uid]) {
                userMap[uid] = { totalScore: 0, totalQuestions: 0, attempts: 0 };
            }
            userMap[uid].totalScore += a.score;
            userMap[uid].totalQuestions += a.attemptedQuestions.length;
            userMap[uid].attempts++;
        });

        // Fetch user details
        const userIds = Object.keys(userMap).map(id => new mongoose.Types.ObjectId(id));
        const users = await User.find({ _id: { $in: userIds } }).select('name photo streak');

        let leaderboard = users.map(user => {
            const data = userMap[user._id.toString()];
            return {
                userId: user._id,
                name: user.name,
                photo: user.photo,
                streak: user.streak || 0,
                totalScore: data.totalScore,
                totalQuestions: data.totalQuestions,
                attempts: data.attempts,
                accuracy: data.totalQuestions > 0 ? Math.round((data.totalScore / data.totalQuestions) * 100) : 0,
            };
        });

        leaderboard.sort((a, b) => b.accuracy - a.accuracy || b.totalQuestions - a.totalQuestions);
        leaderboard = leaderboard.map((e, i) => ({ ...e, rank: i + 1 }));

        const currentUserEntry = leaderboard.find(e => e.userId.toString() === currentUserId.toString());

        return res.status(200).json({
            success: true,
            leaderboard: leaderboard.slice(0, 50),
            currentUser: currentUserEntry || { rank: '-', accuracy: 0, totalQuestions: 0 },
        });
    } catch (error) {
        console.error('Error fetching test leaderboard:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch test leaderboard.' });
    }
};

module.exports = { getLeaderboard, getTestLeaderboard, getTestsForLeaderboard };
