const express = require('express');
const router = express.Router();
const { getStudentDashboard } = require('../Controllers/DashboardController');

// GET /api/v1/dashboard/student/:userId — consolidated student dashboard data
router.get('/student/:userId', getStudentDashboard);

module.exports = router;
