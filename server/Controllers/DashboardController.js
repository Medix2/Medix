const User = require('../Models/UserModel');
const Category = require('../Models/CategoryModel');
const TestSession = require('../Models/TestSessionModel');
const PreparationAttempt = require('../Models/PreparationAttemptsModel');
const TestAttempt = require('../Models/TestAttemptModel');
const QuizAttempt = require('../Models/QuizAttemptModel');
const Notification = require('../Models/NotificationModel');
const cache = require('../Utils/cache');

/**
 * Consolidated Student Dashboard Endpoint
 * Replaces 7+ sequential API calls with a single optimized call
 */
const getStudentDashboard = async (req, res) => {
    try {
        const { userId } = req.params;

        // Check cache first (2 min TTL)
        const cacheKey = `dashboard:student:${userId}`;
        const cached = await cache.get(cacheKey);
        if (cached) {
            return res.status(200).json(cached);
        }

        // Fetch user with populated subscription
        const user = await User.findById(userId)
            .populate({
                path: 'subscriptions.subscriptionId',
                populate: { path: 'categories testSessions' }
            })
            .lean();

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Parallel fetch: attempt counts, recent tests, categories, test sessions, notification, banner
        const activeSubscription = user.subscriptions?.[0]?.subscriptionId;
        const activeCategoryIds = activeSubscription?.categories?.map(c => c._id || c) || [];
        const activeTestSessionIds = activeSubscription?.testSessions?.map(ts => ts._id || ts) || [];

        // Build subscription IDs for notification query
        const subscriptionIds = user.subscriptions
            ?.filter(sub => sub.active !== false)
            ?.map(sub => {
                const subId = sub.subscriptionId;
                return subId?._id || subId;
            })
            .filter(Boolean) || [];

        // Aggregation pipeline to compute score + question counts
        const mongoose = require('mongoose');
        const accuracyPipeline = (model) => model.aggregate([
            { $match: { user: new mongoose.Types.ObjectId(userId) } },
            { $group: {
                _id: null,
                totalScore: { $sum: '$score' },
                totalQuestions: { $sum: { $size: '$attemptedQuestions' } }
            }}
        ]);

        // Time aggregation pipelines
        const timePipeline = (model, timeField = 'timeTaken') => model.aggregate([
            { $match: { user: new mongoose.Types.ObjectId(userId) } },
            { $group: { _id: null, totalSeconds: { $sum: `$${timeField}` } } }
        ]);

        // Quiz time: computed from startTime/endTime difference
        const quizTimePipeline = QuizAttempt.aggregate([
            { $match: { user: new mongoose.Types.ObjectId(userId), startTime: { $exists: true }, endTime: { $exists: true } } },
            { $group: { _id: null, totalSeconds: { $sum: { $divide: [{ $subtract: ['$endTime', '$startTime'] }, 1000] } } } }
        ]);

        const [
            prepCount,
            testCount,
            quizCount,
            recentTests,
            allCategories,
            allTestSessions,
            latestNotification,
            prepAccuracy,
            testAccuracy,
            quizAccuracy,
            prepTime,
            testTime,
            quizTime,
        ] = await Promise.all([
            PreparationAttempt.countDocuments({ user: userId }),
            TestAttempt.countDocuments({ user: userId }),
            QuizAttempt.countDocuments({ user: userId }),
            TestAttempt.find({ user: userId })
                .sort({ createdAt: -1 })
                .limit(3)
                .populate('test', 'name slug')
                .lean(),
            Category.find()
                .populate('subjects', 'name')
                .populate('chapters', 'name')
                .populate('topics', 'name')
                .lean(),
            TestSession.find().lean(),
            subscriptionIds.length > 0
                ? Notification.findOne({ subscription: { $in: subscriptionIds } })
                    .sort({ createdAt: -1 })
                    .populate('subscription', 'name')
                    .lean()
                : Promise.resolve(null),
            accuracyPipeline(PreparationAttempt),
            accuracyPipeline(TestAttempt),
            accuracyPipeline(QuizAttempt),
            timePipeline(PreparationAttempt),
            timePipeline(TestAttempt),
            quizTimePipeline,
        ]);

        // Calculate total study time in seconds
        const totalStudySeconds = Math.round(
            (prepTime[0]?.totalSeconds || 0) +
            (testTime[0]?.totalSeconds || 0) +
            (quizTime[0]?.totalSeconds || 0)
        );

        // Calculate overall accuracy
        const totalScore = (prepAccuracy[0]?.totalScore || 0) + (testAccuracy[0]?.totalScore || 0) + (quizAccuracy[0]?.totalScore || 0);
        const totalQuestions = (prepAccuracy[0]?.totalQuestions || 0) + (testAccuracy[0]?.totalQuestions || 0) + (quizAccuracy[0]?.totalQuestions || 0);
        const overallAccuracy = totalQuestions > 0 ? parseFloat(((totalScore / totalQuestions) * 100).toFixed(1)) : 0;

        // Filter categories and test sessions by subscription
        const subscribedCategories = allCategories.filter(cat =>
            activeCategoryIds.some(id => id.toString() === cat._id.toString())
        );
        const subscribedTestSessions = allTestSessions.filter(ts =>
            activeTestSessionIds.some(id => id.toString() === ts._id.toString())
        );

        const response = {
            success: true,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                photo: user.photo,
                streak: user.streak || 0,
                hasCompletedGoalSetup: user.hasCompletedGoalSetup,
                subscriptions: user.subscriptions,
            },
            stats: {
                preparationAttempts: prepCount,
                testAttempts: testCount,
                quizAttempts: quizCount,
                accuracy: overallAccuracy,
                totalStudySeconds,
            },
            recentTests,
            categories: subscribedCategories,
            allCategories,
            testSessions: subscribedTestSessions,
            latestNotification,
        };

        // Cache for 2 minutes
        await cache.set(cacheKey, response, 120);

        res.status(200).json(response);
    } catch (error) {
        console.error('Dashboard Error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { getStudentDashboard };
