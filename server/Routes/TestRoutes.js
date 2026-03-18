const express = require('express');
const { requireSingIn, isAdmin } = require('../Middlewares/AuthMiddlewares');
const route = express.Router();
const {
    createTest,
    getAllTests,
    getTestById,
    getTestsBySession,
    getTestForPdf,
    updateTest,
    deleteTest,
} = require('../Controllers/TestController');

// Create Test
route.post('/create-test', requireSingIn, isAdmin, createTest);

// Get All Tests
route.get('/get-tests', getAllTests);

// Get Tests by Session ID (optimized)
route.get('/get-tests-by-session/:sessionId', getTestsBySession);

// Get single Test
route.get('/get-test/:slug', getTestById);

// Get Test with full MCQ data for PDF
route.get('/get-test-pdf/:id', requireSingIn, isAdmin, getTestForPdf);

// Update Test
route.put('/update-test/:id', requireSingIn, isAdmin, updateTest);

// Delete Test
route.delete('/delete-test/:id', requireSingIn, isAdmin, deleteTest);

module.exports = route;