const express = require('express');
const { requireSingIn, isAdmin } = require('../Middlewares/AuthMiddlewares');
const {
    createUpdate,
    getAllUpdates,
    editUpdate,
    deleteUpdate,
    getUpdatesForStudent,
    getLatestUpdateTimestamp,
} = require('../Controllers/UpdateController');

const updateRoute = express.Router();

// Admin routes
updateRoute.post('/create', requireSingIn, isAdmin, createUpdate);
updateRoute.get('/all', requireSingIn, isAdmin, getAllUpdates);
updateRoute.put('/edit/:id', requireSingIn, isAdmin, editUpdate);
updateRoute.delete('/delete/:id', requireSingIn, isAdmin, deleteUpdate);

// Student routes
updateRoute.get('/student', requireSingIn, getUpdatesForStudent);
updateRoute.get('/latest-timestamp', requireSingIn, getLatestUpdateTimestamp);

module.exports = updateRoute;
