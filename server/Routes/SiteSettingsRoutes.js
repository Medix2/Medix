const express = require('express');
const router = express.Router();
const { getSettings, updateSettings } = require('../Controllers/SiteSettingsController');
const { requireSingIn, isAdmin } = require('../Middlewares/AuthMiddlewares');

// Public — anyone can check maintenance status
router.get('/get', getSettings);

// Admin only — update settings
router.put('/update', requireSingIn, isAdmin, updateSettings);

module.exports = router;
