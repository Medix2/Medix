const MuqablaBattle = require('../Models/MuqablaBattleModel');
const MCQ = require('../Models/McqModel');
const Subject = require('../Models/SubjectModel');
const mongoose = require('mongoose');

const MODE_CONFIG = {
    quick: { count: 10, timePerQ: 30 },
    classic: { count: 25, timePerQ: 36 },
    ranked: { count: 50, timePerQ: 36 },
};

// Start a new battle
const startBattle = async (req, res) => {
    try {
        const { mode, battleName, selectedTopics, selectedChapters, selectedSubjects } = req.body;
        const userId = req.user._id;

        if (!mode) {
            return res.status(400).json({ success: false, message: 'Battle mode is required.' });
        }

        if (!MODE_CONFIG[mode]) {
            return res.status(400).json({ success: false, message: 'Invalid battle mode.' });
        }

        if ((!selectedTopics || selectedTopics.length === 0) &&
            (!selectedChapters || selectedChapters.length === 0) &&
            (!selectedSubjects || selectedSubjects.length === 0)) {
            return res.status(400).json({ success: false, message: 'Please select at least one topic, chapter, or subject.' });
        }

        const config = MODE_CONFIG[mode];

        // Build MCQ match query based on selections (most specific first)
        let matchQuery = {};
        if (selectedTopics && selectedTopics.length > 0) {
            matchQuery.topic = { $in: selectedTopics.map(id => new mongoose.Types.ObjectId(id)) };
        } else if (selectedChapters && selectedChapters.length > 0) {
            matchQuery.chapter = { $in: selectedChapters.map(id => new mongoose.Types.ObjectId(id)) };
        } else if (selectedSubjects && selectedSubjects.length > 0) {
            matchQuery.subject = { $in: selectedSubjects.map(id => new mongoose.Types.ObjectId(id)) };
        }

        // Fetch random MCQs for battle
        const mcqs = await MCQ.aggregate([
            { $match: matchQuery },
            { $sample: { size: config.count } },
        ]);

        if (mcqs.length === 0) {
            return res.status(404).json({ success: false, message: 'No MCQs found for the selected content.' });
        }

        // Determine bot accuracy (ranked=harder, quick=easier)
        const accuracyMap = { quick: 65 + Math.random() * 15, classic: 70 + Math.random() * 15, ranked: 75 + Math.random() * 15 };

        // Use first subject from mcqs for the battle record
        const subjectId = mcqs[0]?.subject || (selectedSubjects && selectedSubjects[0]) || null;

        const battle = new MuqablaBattle({
            user: userId,
            battleName: battleName || '',
            mode,
            subject: subjectId,
            mcqs: mcqs.map(m => m._id),
            opponentAccuracy: Math.round(accuracyMap[mode]),
            opponentName: generateOpponentName(),
        });

        const savedBattle = await battle.save();

        // Return battle with populated MCQs (without answers for the player)
        const mcqsForPlayer = mcqs.map(m => ({
            _id: m._id,
            questionText: m.questionText,
            questionImage: m.questionImage,
            options: m.options,
            difficulty: m.difficulty,
        }));

        return res.status(201).json({
            success: true,
            battle: {
                _id: savedBattle._id,
                mode: savedBattle.mode,
                opponentName: savedBattle.opponentName,
                totalQuestions: mcqs.length,
                timePerQuestion: config.timePerQ,
            },
            mcqs: mcqsForPlayer,
        });

    } catch (error) {
        console.error('Error starting battle:', error);
        return res.status(500).json({ success: false, message: 'Failed to start battle.', error: error.message });
    }
};

// Finish a battle — submit player answers and generate opponent results
const finishBattle = async (req, res) => {
    try {
        const { battleId } = req.params;
        const { playerAnswers, playerTotalTime } = req.body;

        if (!mongoose.Types.ObjectId.isValid(battleId)) {
            return res.status(400).json({ success: false, message: 'Invalid battle ID.' });
        }

        const battle = await MuqablaBattle.findById(battleId).populate('mcqs');
        if (!battle) {
            return res.status(404).json({ success: false, message: 'Battle not found.' });
        }

        if (battle.result !== 'pending') {
            return res.status(400).json({ success: false, message: 'Battle already finished.' });
        }

        // Score player answers
        let playerScore = 0;
        const scoredPlayerAnswers = [];

        battle.mcqs.forEach((mcq, i) => {
            const pa = playerAnswers.find(a => a.mcq === mcq._id.toString());
            const selectedAnswer = pa?.selectedAnswer || null;
            const timeTaken = pa?.timeTaken || 0;

            let isCorrect = false;
            if (selectedAnswer) {
                let selectedLetter = null;
                mcq.options.forEach((opt, idx) => {
                    if (opt && selectedAnswer && opt.trim().toLowerCase() === selectedAnswer.trim().toLowerCase()) {
                        selectedLetter = String.fromCharCode(65 + idx);
                    }
                });
                isCorrect = selectedLetter === mcq.answer;
            }

            if (isCorrect) {
                playerScore += 1;
            }

            scoredPlayerAnswers.push({
                mcq: mcq._id,
                selectedAnswer,
                isCorrect,
                timeTaken,
            });
        });

        // Generate simulated opponent answers
        let opponentScore = 0;
        let opponentTotalTime = 0;
        const opponentAnswers = [];

        battle.mcqs.forEach((mcq) => {
            const isCorrect = Math.random() * 100 < battle.opponentAccuracy;
            const timeTaken = Math.round(3 + Math.random() * 17);
            opponentTotalTime += timeTaken;

            let selectedAnswer = null;
            if (isCorrect) {
                const correctIdx = mcq.answer.charCodeAt(0) - 65;
                selectedAnswer = mcq.options[correctIdx] || null;
                opponentScore += 1;
            } else {
                const correctIdx = mcq.answer.charCodeAt(0) - 65;
                const wrongOptions = mcq.options.filter((_, idx) => idx !== correctIdx);
                selectedAnswer = wrongOptions[Math.floor(Math.random() * wrongOptions.length)] || null;
            }

            opponentAnswers.push({
                mcq: mcq._id,
                selectedAnswer,
                isCorrect,
                timeTaken,
            });
        });

        // Determine result
        let result = 'draw';
        if (playerScore > opponentScore) result = 'win';
        else if (playerScore < opponentScore) result = 'loss';

        // Update battle
        battle.playerAnswers = scoredPlayerAnswers;
        battle.opponentAnswers = opponentAnswers;
        battle.playerScore = playerScore;
        battle.opponentScore = opponentScore;
        battle.playerTotalTime = playerTotalTime || 0;
        battle.opponentTotalTime = opponentTotalTime;
        battle.result = result;

        await battle.save();

        return res.status(200).json({
            success: true,
            battle: {
                _id: battle._id,
                result,
                playerScore,
                opponentScore,
                opponentName: battle.opponentName,
                playerTotalTime: playerTotalTime || 0,
                opponentTotalTime,
                totalQuestions: battle.mcqs.length,
                playerCorrect: scoredPlayerAnswers.filter(a => a.isCorrect).length,
                opponentCorrect: opponentAnswers.filter(a => a.isCorrect).length,
            },
        });

    } catch (error) {
        console.error('Error finishing battle:', error);
        return res.status(500).json({ success: false, message: 'Failed to finish battle.', error: error.message });
    }
};

// Get battle history for a user
const getBattleHistory = async (req, res) => {
    try {
        const userId = req.user._id;

        const battles = await MuqablaBattle.find({ user: userId, result: { $ne: 'pending' } })
            .sort({ createdAt: -1 })
            .limit(20)
            .populate('subject', 'name icon')
            .select('mode result playerScore opponentScore opponentName createdAt subject');

        const stats = {
            totalBattles: battles.length,
            wins: battles.filter(b => b.result === 'win').length,
            losses: battles.filter(b => b.result === 'loss').length,
            draws: battles.filter(b => b.result === 'draw').length,
        };

        let currentStreak = 0;
        for (const b of battles) {
            if (b.result === 'win') currentStreak++;
            else break;
        }

        stats.winRate = stats.totalBattles > 0 ? Math.round((stats.wins / stats.totalBattles) * 100) : 0;
        stats.currentStreak = currentStreak;

        let bestStreak = 0, tempStreak = 0;
        for (const b of battles) {
            if (b.result === 'win') { tempStreak++; bestStreak = Math.max(bestStreak, tempStreak); }
            else tempStreak = 0;
        }
        stats.bestStreak = bestStreak;

        return res.status(200).json({ success: true, battles, stats });

    } catch (error) {
        console.error('Error fetching battle history:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch battle history.', error: error.message });
    }
};

// Get leaderboard — includes ALL participants (creators AND opponents)
const getLeaderboard = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 5;

        const leaderboard = await MuqablaBattle.aggregate([
            { $match: { result: { $ne: 'pending' } } },
            // Create two entries per battle: one for creator, one for opponent (if real user)
            {
                $facet: {
                    // Stream 1: Battle creators
                    creators: [
                        {
                            $project: {
                                oddsUserId: '$user',
                                totalCorrect: {
                                    $size: {
                                        $filter: {
                                            input: { $ifNull: ['$playerAnswers', []] },
                                            as: 'ans',
                                            cond: { $eq: ['$$ans.isCorrect', true] },
                                        },
                                    },
                                },
                                totalAnswered: { $size: { $ifNull: ['$playerAnswers', []] } },
                                result: '$result',
                                opponentName: '$opponentName',
                            },
                        },
                    ],
                    // Stream 2: Real opponents (not bots — opponent field is a valid ObjectId)
                    opponents: [
                        { $match: { opponent: { $ne: null } } },
                        {
                            $lookup: {
                                from: 'users',
                                localField: 'user',
                                foreignField: '_id',
                                as: 'creatorInfo',
                            },
                        },
                        { $unwind: { path: '$creatorInfo', preserveNullAndEmptyArrays: true } },
                        {
                            $project: {
                                oddsUserId: '$opponent',
                                totalCorrect: {
                                    $size: {
                                        $filter: {
                                            input: { $ifNull: ['$opponentAnswers', []] },
                                            as: 'ans',
                                            cond: { $eq: ['$$ans.isCorrect', true] },
                                        },
                                    },
                                },
                                totalAnswered: { $size: { $ifNull: ['$opponentAnswers', []] } },
                                result: '$opponentResult',
                                opponentName: { $ifNull: ['$creatorInfo.name', 'Unknown'] },
                            },
                        },
                    ],
                },
            },
            // Merge both streams
            {
                $project: {
                    combined: { $concatArrays: ['$creators', '$opponents'] },
                },
            },
            { $unwind: '$combined' },
            { $replaceRoot: { newRoot: '$combined' } },
            // Group by user
            {
                $group: {
                    _id: '$oddsUserId',
                    totalBattles: { $sum: 1 },
                    totalCorrect: { $sum: '$totalCorrect' },
                    totalAnswered: { $sum: '$totalAnswered' },
                    wins: { $sum: { $cond: [{ $eq: ['$result', 'win'] }, 1, 0] } },
                    losses: { $sum: { $cond: [{ $eq: ['$result', 'loss'] }, 1, 0] } },
                    draws: { $sum: { $cond: [{ $eq: ['$result', 'draw'] }, 1, 0] } },
                    lastBattleResult: { $last: '$result' },
                    lastOpponentName: { $last: '$opponentName' },
                },
            },
            {
                $addFields: {
                    winRate: {
                        $cond: [
                            { $gt: ['$totalBattles', 0] },
                            { $round: [{ $multiply: [{ $divide: ['$wins', '$totalBattles'] }, 100] }, 0] },
                            0,
                        ],
                    },
                },
            },
            { $sort: { totalCorrect: -1, winRate: -1, wins: -1 } },
            { $limit: limit },
            {
                $lookup: {
                    from: 'users',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'userInfo',
                },
            },
            { $unwind: '$userInfo' },
            {
                $project: {
                    _id: 1,
                    name: '$userInfo.name',
                    photo: '$userInfo.photo',
                    totalBattles: 1,
                    totalCorrect: 1,
                    totalAnswered: 1,
                    wins: 1,
                    losses: 1,
                    draws: 1,
                    winRate: 1,
                    totalScore: '$totalCorrect',
                    lastBattleResult: 1,
                    lastOpponentName: 1,
                },
            },
        ]);

        return res.status(200).json({ success: true, leaderboard });
    } catch (error) {
        console.error('Error fetching leaderboard:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch leaderboard.' });
    }
};

// Get a specific battle result with full details
const getBattleResult = async (req, res) => {
    try {
        const { battleId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(battleId)) {
            return res.status(400).json({ success: false, message: 'Invalid battle ID.' });
        }

        const battle = await MuqablaBattle.findById(battleId)
            .populate('mcqs')
            .populate('subject', 'name icon');

        if (!battle) {
            return res.status(404).json({ success: false, message: 'Battle not found.' });
        }

        return res.status(200).json({ success: true, battle });

    } catch (error) {
        console.error('Error fetching battle result:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch battle result.', error: error.message });
    }
};

// Helper: Generate random opponent name
function generateOpponentName() {
    const prefixes = ['Dr.', 'Prof.', 'Sheikh', 'Hakim', 'Ustaz'];
    const names = ['Amir', 'Fatima', 'Yusuf', 'Zainab', 'Hamza', 'Ayesha', 'Omar', 'Maryam', 'Ali', 'Hira', 'Hassan', 'Khadija', 'Ibrahim', 'Sana', 'Bilal'];
    const suffixes = ['Bot', 'AI', ''];
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const name = names[Math.floor(Math.random() * names.length)];
    const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
    return `${prefix} ${name}${suffix ? ' ' + suffix : ''}`;
}

module.exports = {
    startBattle,
    finishBattle,
    getBattleHistory,
    getBattleResult,
    getLeaderboard,
};
