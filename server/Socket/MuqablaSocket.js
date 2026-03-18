const MuqablaBattle = require('../Models/MuqablaBattleModel');
const MCQ = require('../Models/McqModel');
const mongoose = require('mongoose');

// In-memory stores
const onlineUsers = new Map();      // userId → { socketId, name, photo }
const waitingBattles = new Map();   // battleId → battle doc
const battleRooms = new Map();      // battleId → { players: { [userId]: socketId }, answers: { [userId]: [] } }

const MODE_CONFIG = {
    quick: { count: 10, timePerQ: 30 },
    classic: { count: 25, timePerQ: 36 },
    ranked: { count: 50, timePerQ: 36 },
};

function generateJoinCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return code;
}

function initMuqablaSocket(io) {
    io.on('connection', (socket) => {
        let currentUserId = null;

        // ─── GO ONLINE ───
        socket.on('go-online', (userData) => {
            if (!userData?.userId) return;
            currentUserId = userData.userId;
            onlineUsers.set(userData.userId, {
                socketId: socket.id,
                name: userData.name || 'Unknown',
                photo: userData.photo || null,
            });
            broadcastOnlineList(io);
        });

        // ─── GET ONLINE STUDENTS ───
        socket.on('get-online-students', () => {
            socket.emit('online-list', getOnlineList(currentUserId));
        });

        // ─── GET OPEN BATTLES ───
        socket.on('get-open-battles', () => {
            socket.emit('open-battles', getOpenBattles(currentUserId));
        });

        // ─── CREATE BATTLE (waiting for opponent) ───
        socket.on('create-battle', async (data, callback) => {
            try {
                if (!currentUserId) return callback?.({ success: false, message: 'Not authenticated' });

                const { mode, battleName, contentSummary, selectedTopics, selectedChapters, selectedSubjects } = data;
                if (!mode || !MODE_CONFIG[mode]) return callback?.({ success: false, message: 'Invalid mode' });

                const config = MODE_CONFIG[mode];

                // Build MCQ match query
                let matchQuery = {};
                if (selectedTopics?.length > 0) {
                    matchQuery.topic = { $in: selectedTopics.map(id => new mongoose.Types.ObjectId(id)) };
                } else if (selectedChapters?.length > 0) {
                    matchQuery.chapter = { $in: selectedChapters.map(id => new mongoose.Types.ObjectId(id)) };
                } else if (selectedSubjects?.length > 0) {
                    matchQuery.subject = { $in: selectedSubjects.map(id => new mongoose.Types.ObjectId(id)) };
                } else {
                    return callback?.({ success: false, message: 'Select content for the battle' });
                }

                // Fetch MCQs
                const mcqs = await MCQ.aggregate([
                    { $match: matchQuery },
                    { $sample: { size: config.count } },
                ]);

                if (mcqs.length === 0) {
                    return callback?.({ success: false, message: 'No MCQs found for selected content' });
                }

                const joinCode = generateJoinCode();
                const subjectId = mcqs[0]?.subject || (selectedSubjects?.[0]) || null;
                const creatorInfo = onlineUsers.get(currentUserId);

                const battle = new MuqablaBattle({
                    battleName: battleName || '',
                    battleType: 'live',
                    joinCode,
                    status: 'waiting',
                    user: currentUserId,
                    mode,
                    subject: subjectId,
                    mcqs: mcqs.map(m => m._id),
                    opponentName: '',
                });

                const saved = await battle.save();

                // Store in waiting map
                waitingBattles.set(saved._id.toString(), {
                    battleId: saved._id.toString(),
                    joinCode,
                    mode,
                    battleName: battleName || '',
                    creatorId: currentUserId,
                    creatorName: creatorInfo?.name || 'Unknown',
                    creatorPhoto: creatorInfo?.photo || null,
                    contentSummary: contentSummary || '',
                    mcqs,
                    timePerQuestion: config.timePerQ,
                });

                // Join socket room
                socket.join(`battle-${saved._id}`);

                // Broadcast updated open battles
                broadcastOpenBattles(io);

                callback?.({
                    success: true,
                    battleId: saved._id.toString(),
                    joinCode,
                });

            } catch (err) {
                console.error('create-battle error:', err);
                callback?.({ success: false, message: 'Failed to create battle' });
            }
        });

        // ─── INVITE PLAYER ───
        socket.on('invite-player', (data) => {
            const { targetUserId, battleId, joinCode } = data;
            const targetUser = onlineUsers.get(targetUserId);
            const senderInfo = onlineUsers.get(currentUserId);
            const battleData = waitingBattles.get(battleId);
            if (targetUser && senderInfo) {
                io.to(targetUser.socketId).emit('battle-invite', {
                    battleId,
                    joinCode,
                    fromUserId: currentUserId,
                    fromName: senderInfo.name,
                    fromPhoto: senderInfo.photo,
                    mode: battleData?.mode || 'quick',
                    battleName: battleData?.battleName || '',
                    contentSummary: battleData?.contentSummary || '',
                });
            }
        });

        // ─── JOIN BATTLE ───
        socket.on('join-battle', async (data, callback) => {
            try {
                if (!currentUserId) return callback?.({ success: false, message: 'Not authenticated' });

                const { joinCode, battleId: directBattleId } = data;

                // Find battle by join code or direct ID
                let battleData = null;
                let battleId = null;

                if (directBattleId && waitingBattles.has(directBattleId)) {
                    battleData = waitingBattles.get(directBattleId);
                    battleId = directBattleId;
                } else if (joinCode) {
                    for (const [id, b] of waitingBattles) {
                        if (b.joinCode === joinCode.toUpperCase()) {
                            battleData = b;
                            battleId = id;
                            break;
                        }
                    }
                }

                if (!battleData) return callback?.({ success: false, message: 'Battle not found or already started' });
                if (battleData.creatorId === currentUserId) return callback?.({ success: false, message: 'Cannot join your own battle' });

                // Update DB
                const joinerInfo = onlineUsers.get(currentUserId);
                await MuqablaBattle.findByIdAndUpdate(battleId, {
                    opponent: currentUserId,
                    opponentName: joinerInfo?.name || 'Opponent',
                    status: 'in-progress',
                });

                // Setup battle room
                socket.join(`battle-${battleId}`);
                battleRooms.set(battleId, {
                    players: {
                        [battleData.creatorId]: onlineUsers.get(battleData.creatorId)?.socketId,
                        [currentUserId]: socket.id,
                    },
                    answers: {
                        [battleData.creatorId]: [],
                        [currentUserId]: [],
                    },
                    mcqs: battleData.mcqs,
                    finished: {},
                });

                // Prepare MCQs for players (without answers)
                const mcqsForPlayers = battleData.mcqs.map(m => ({
                    _id: m._id,
                    questionText: m.questionText,
                    questionImage: m.questionImage,
                    options: m.options,
                    difficulty: m.difficulty,
                }));

                const battleInfo = {
                    _id: battleId,
                    mode: battleData.mode,
                    totalQuestions: battleData.mcqs.length,
                    timePerQuestion: battleData.timePerQuestion,
                };

                // Notify creator
                const creatorSocket = onlineUsers.get(battleData.creatorId)?.socketId;
                if (creatorSocket) {
                    io.to(creatorSocket).emit('battle-start', {
                        battle: {
                            ...battleInfo,
                            opponentName: joinerInfo?.name || 'Opponent',
                        },
                        mcqs: mcqsForPlayers,
                    });
                }

                // Remove from waiting
                waitingBattles.delete(battleId);
                broadcastOpenBattles(io);

                // Reply to joiner
                callback?.({
                    success: true,
                    battle: {
                        ...battleInfo,
                        opponentName: battleData.creatorName,
                    },
                    mcqs: mcqsForPlayers,
                });

            } catch (err) {
                console.error('join-battle error:', err);
                callback?.({ success: false, message: 'Failed to join battle' });
            }
        });

        // ─── BATTLE ANSWER (real-time progress) ───
        socket.on('battle-answer', (data) => {
            const { battleId, questionIndex, totalAnswered } = data;
            // Relay progress to opponent
            socket.to(`battle-${battleId}`).emit('opponent-progress', {
                questionIndex,
                totalAnswered,
            });
        });

        // ─── BATTLE COMPLETE ───
        socket.on('battle-complete', async (data, callback) => {
            try {
                const { battleId, playerAnswers, playerTotalTime } = data;
                const room = battleRooms.get(battleId);
                if (!room) return callback?.({ success: false });

                const battle = await MuqablaBattle.findById(battleId).populate('mcqs');
                if (!battle) return callback?.({ success: false });

                // Store this player's answers
                room.answers[currentUserId] = playerAnswers;
                room.finished[currentUserId] = { playerAnswers, playerTotalTime };

                // Score this player
                let score = 0;
                const scored = [];
                battle.mcqs.forEach((mcq) => {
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
                        const speedBonus = Math.max(0, Math.min(15, Math.round(15 * (1 - timeTaken / 25))));
                        score += 10 + speedBonus;
                    }
                    scored.push({ mcq: mcq._id, selectedAnswer, isCorrect, timeTaken });
                });

                // Notify opponent that this player finished
                socket.to(`battle-${battleId}`).emit('opponent-finished');

                // Check if both players finished
                const playerIds = Object.keys(room.players);
                const bothFinished = playerIds.every(id => room.finished[id]);

                if (bothFinished) {
                    // Calculate both scores
                    const creatorId = battle.user.toString();
                    const opponentId = battle.opponent.toString();

                    const creatorData = room.finished[creatorId];
                    const opponentData = room.finished[opponentId];

                    // Score creator
                    let creatorScore = 0;
                    const creatorScored = [];
                    battle.mcqs.forEach((mcq) => {
                        const pa = creatorData.playerAnswers.find(a => a.mcq === mcq._id.toString());
                        const selectedAnswer = pa?.selectedAnswer || null;
                        const timeTaken = pa?.timeTaken || 0;
                        let isCorrect = false;
                        if (selectedAnswer) {
                            let sl = null;
                            mcq.options.forEach((opt, idx) => {
                                if (opt && selectedAnswer && opt.trim().toLowerCase() === selectedAnswer.trim().toLowerCase()) {
                                    sl = String.fromCharCode(65 + idx);
                                }
                            });
                            isCorrect = sl === mcq.answer;
                        }
                        if (isCorrect) {
                            const sb = Math.max(0, Math.min(15, Math.round(15 * (1 - timeTaken / 25))));
                            creatorScore += 10 + sb;
                        }
                        creatorScored.push({ mcq: mcq._id, selectedAnswer, isCorrect, timeTaken });
                    });

                    // Score opponent
                    let oppScore = 0;
                    const oppScored = [];
                    battle.mcqs.forEach((mcq) => {
                        const pa = opponentData.playerAnswers.find(a => a.mcq === mcq._id.toString());
                        const selectedAnswer = pa?.selectedAnswer || null;
                        const timeTaken = pa?.timeTaken || 0;
                        let isCorrect = false;
                        if (selectedAnswer) {
                            let sl = null;
                            mcq.options.forEach((opt, idx) => {
                                if (opt && selectedAnswer && opt.trim().toLowerCase() === selectedAnswer.trim().toLowerCase()) {
                                    sl = String.fromCharCode(65 + idx);
                                }
                            });
                            isCorrect = sl === mcq.answer;
                        }
                        if (isCorrect) {
                            const sb = Math.max(0, Math.min(15, Math.round(15 * (1 - timeTaken / 25))));
                            oppScore += 10 + sb;
                        }
                        oppScored.push({ mcq: mcq._id, selectedAnswer, isCorrect, timeTaken });
                    });

                    // Determine results
                    let creatorResult = 'draw', opponentResult = 'draw';
                    if (creatorScore > oppScore) { creatorResult = 'win'; opponentResult = 'loss'; }
                    else if (creatorScore < oppScore) { creatorResult = 'loss'; opponentResult = 'win'; }

                    // Update DB
                    battle.playerAnswers = creatorScored;
                    battle.opponentAnswers = oppScored;
                    battle.playerScore = creatorScore;
                    battle.opponentScore = oppScore;
                    battle.playerTotalTime = creatorData.playerTotalTime || 0;
                    battle.opponentTotalTime = opponentData.playerTotalTime || 0;
                    battle.result = creatorResult;
                    battle.opponentResult = opponentResult;
                    battle.status = 'completed';
                    battle.playerFinished = true;
                    battle.opponentFinished = true;
                    await battle.save();

                    const creatorInfo = onlineUsers.get(creatorId);
                    const opponentInfo = onlineUsers.get(opponentId);

                    // Emit results to both players
                    const creatorSocketId = room.players[creatorId];
                    const opponentSocketId = room.players[opponentId];

                    if (creatorSocketId) {
                        io.to(creatorSocketId).emit('battle-results', {
                            battleId,
                            result: creatorResult,
                            playerScore: creatorScore,
                            opponentScore: oppScore,
                            opponentName: opponentInfo?.name || battle.opponentName,
                            playerCorrect: creatorScored.filter(a => a.isCorrect).length,
                            opponentCorrect: oppScored.filter(a => a.isCorrect).length,
                            totalQuestions: battle.mcqs.length,
                        });
                    }

                    if (opponentSocketId) {
                        io.to(opponentSocketId).emit('battle-results', {
                            battleId,
                            result: opponentResult,
                            playerScore: oppScore,
                            opponentScore: creatorScore,
                            opponentName: creatorInfo?.name || 'Creator',
                            playerCorrect: oppScored.filter(a => a.isCorrect).length,
                            opponentCorrect: creatorScored.filter(a => a.isCorrect).length,
                            totalQuestions: battle.mcqs.length,
                        });
                    }

                    // Cleanup
                    battleRooms.delete(battleId);
                }

                callback?.({ success: true, score, correct: scored.filter(a => a.isCorrect).length });

            } catch (err) {
                console.error('battle-complete error:', err);
                callback?.({ success: false });
            }
        });

        // ─── CANCEL BATTLE ───
        socket.on('cancel-battle', async (data) => {
            const { battleId } = data;
            if (waitingBattles.has(battleId)) {
                waitingBattles.delete(battleId);
                await MuqablaBattle.findByIdAndUpdate(battleId, { status: 'cancelled' });
                broadcastOpenBattles(io);
            }
        });

        // ─── DISCONNECT ───
        socket.on('disconnect', () => {
            if (currentUserId) {
                onlineUsers.delete(currentUserId);
                broadcastOnlineList(io);

                // Cancel any waiting battles by this user
                for (const [id, b] of waitingBattles) {
                    if (b.creatorId === currentUserId) {
                        waitingBattles.delete(id);
                        MuqablaBattle.findByIdAndUpdate(id, { status: 'cancelled' }).catch(() => {});
                    }
                }
                broadcastOpenBattles(io);
            }
        });
    });
}

// ─── Helpers ───
function getOnlineList(excludeUserId) {
    const list = [];
    for (const [userId, info] of onlineUsers) {
        if (userId !== excludeUserId) {
            list.push({ userId, name: info.name, photo: info.photo });
        }
    }
    return list;
}

function getOpenBattles(excludeUserId) {
    const list = [];
    for (const [, b] of waitingBattles) {
        if (b.creatorId !== excludeUserId) {
            list.push({
                battleId: b.battleId,
                joinCode: b.joinCode,
                mode: b.mode,
                battleName: b.battleName,
                creatorName: b.creatorName,
                creatorPhoto: b.creatorPhoto,
            });
        }
    }
    return list;
}

function broadcastOnlineList(io) {
    for (const [userId, info] of onlineUsers) {
        io.to(info.socketId).emit('online-list', getOnlineList(userId));
    }
}

function broadcastOpenBattles(io) {
    for (const [userId, info] of onlineUsers) {
        io.to(info.socketId).emit('open-battles', getOpenBattles(userId));
    }
}

module.exports = { initMuqablaSocket };
