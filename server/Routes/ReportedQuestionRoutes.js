const express = require('express');
const router = express.Router();
const { requireSingIn, isAdmin } = require('../Middlewares/AuthMiddlewares');
const { reportQuestion, getAllReports, updateReportStatus, deleteReport } = require('../Controllers/ReportedQuestionController');

router.post('/create', requireSingIn, reportQuestion);
router.get('/all', requireSingIn, isAdmin, getAllReports);
router.put('/status/:reportId', requireSingIn, isAdmin, updateReportStatus);
router.delete('/:reportId', requireSingIn, isAdmin, deleteReport);

module.exports = router;
