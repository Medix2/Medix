const express = require('express');
const { requireSingIn, isAdmin } = require('../Middlewares/AuthMiddlewares');
const {
    createPromoCode,
    getAllPromoCodes,
    getActivePromoCodes,
    updatePromoCode,
    deletePromoCode
} = require('../Controllers/PromoCodeController');

const route = express.Router();

// Create (admin only)
route.post('/create', requireSingIn, isAdmin, createPromoCode);

// Get all (admin only)
route.get('/get-all', requireSingIn, isAdmin, getAllPromoCodes);

// Get active codes (public - used in registration)
route.get('/active', getActivePromoCodes);

// Update (admin only)
route.put('/update/:id', requireSingIn, isAdmin, updatePromoCode);

// Delete (admin only)
route.delete('/delete/:id', requireSingIn, isAdmin, deletePromoCode);

module.exports = route;
