const express = require('express');
const router = express.Router();
const { requireSingIn } = require('../Middlewares/AuthMiddlewares');
const { toggleSaveQuestion, getSavedQuestions, checkSaved, checkSavedBulk } = require('../Controllers/SavedQuestionController');

router.post('/toggle', requireSingIn, toggleSaveQuestion);
router.get('/user/:userId', requireSingIn, getSavedQuestions);
router.get('/check', requireSingIn, checkSaved);
router.post('/check-bulk', requireSingIn, checkSavedBulk);

module.exports = router;
