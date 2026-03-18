const express = require('express');
const router = express.Router();
const { requireSingIn } = require('../Middlewares/AuthMiddlewares');
const {
    startBattle,
    finishBattle,
    getBattleHistory,
    getBattleResult,
    getLeaderboard,
} = require('../Controllers/MuqablaController');

// All routes require authentication
router.post('/start', requireSingIn, startBattle);
router.put('/finish/:battleId', requireSingIn, finishBattle);
router.get('/history', requireSingIn, getBattleHistory);
router.get('/result/:battleId', requireSingIn, getBattleResult);
router.get('/leaderboard', requireSingIn, getLeaderboard);

module.exports = router;
