const express = require("express");
const { requireSingIn, isAdmin } = require("../Middlewares/AuthMiddlewares");
const {
    getTargetGoal,
    updateTargetGoal
} = require("../Controllers/TargetGoalController");

const route = express.Router();

// Public route — students fetch this
route.get('/', getTargetGoal);

// Admin route — update settings
route.put('/update', requireSingIn, isAdmin, updateTargetGoal);

module.exports = route;
