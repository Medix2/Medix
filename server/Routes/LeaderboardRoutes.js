const express = require("express");
const { requireSingIn, optionalAuth } = require("../Middlewares/AuthMiddlewares");
const { getLeaderboard, getTestLeaderboard, getTestsForLeaderboard } = require("../Controllers/LeaderboardController");

const route = express.Router();

// Get leaderboard with optional time filter and search (public - token optional)
route.get('/rankings', optionalAuth, getLeaderboard);

// Get list of tests for per-test leaderboard dropdown
route.get('/tests', requireSingIn, getTestsForLeaderboard);

// Get per-test leaderboard
route.get('/test/:testId', requireSingIn, getTestLeaderboard);

module.exports = route;
