const express = require('express');
const { requireSingIn, isAdmin } = require('../Middlewares/AuthMiddlewares');
const { getGuestSettings, updateGuestSettings } = require('../Controllers/GuestSettingsController');

const router = express.Router();

// Public - get guest settings
router.get('/settings', getGuestSettings);

// Admin only - update guest settings
router.put('/settings', requireSingIn, isAdmin, updateGuestSettings);

module.exports = router;
