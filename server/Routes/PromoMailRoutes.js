const express = require('express');
const { requireSingIn, isAdmin } = require('../Middlewares/AuthMiddlewares');
const { previewRecipients, sendPromoMail } = require('../Controllers/PromoMailController');

const router = express.Router();

// Preview recipient count (no email sent)
router.post('/preview', requireSingIn, isAdmin, previewRecipients);

// Send promotional email
router.post('/send', requireSingIn, isAdmin, sendPromoMail);

module.exports = router;
