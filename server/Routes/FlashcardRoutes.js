const express = require('express');
const { requireSingIn, isAdmin } = require('../Middlewares/AuthMiddlewares');
const { csvUpload } = require('../Middlewares/Multer');
const { createFlashcard, getAllFlashcards, updateFlashcard, deleteFlashcard, importFlashcardsCSV } = require('../Controllers/FlashcardController');

const route = express.Router();

// Create flashcard (admin)
route.post('/create', requireSingIn, isAdmin, createFlashcard);

// Get all flashcards (with filters)
route.get('/get-all', getAllFlashcards);

// Delete flashcard (admin)
route.delete('/delete/:id', requireSingIn, isAdmin, deleteFlashcard);

// Update flashcard (admin)
route.put('/update/:id', requireSingIn, isAdmin, updateFlashcard);

// Import CSV (admin)
route.post('/import-csv', requireSingIn, isAdmin, csvUpload.single('csvFile'), importFlashcardsCSV);

module.exports = route;
