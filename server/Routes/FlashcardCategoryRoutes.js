const express = require('express');
const { requireSingIn, isAdmin } = require('../Middlewares/AuthMiddlewares');
const {
    createFlashcardCategory,
    getAllFlashcardCategories,
    updateFlashcardCategory,
    deleteFlashcardCategory
} = require('../Controllers/FlashcardCategoryController');

const route = express.Router();

// Create (admin)
route.post('/create', requireSingIn, isAdmin, createFlashcardCategory);

// Get all (public)
route.get('/get-all', getAllFlashcardCategories);

// Update (admin)
route.put('/update/:id', requireSingIn, isAdmin, updateFlashcardCategory);

// Delete (admin)
route.delete('/delete/:id', requireSingIn, isAdmin, deleteFlashcardCategory);

module.exports = route;
