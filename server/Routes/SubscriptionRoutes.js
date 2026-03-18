const express = require('express');
const { requireSingIn, isAdmin } = require("../Middlewares/AuthMiddlewares");
const route = express.Router();
const {
    createSubscription,
    getAllSubscriptions,
    getSubscriptionById,
    updateSubscription,
    deleteSubscription,
    assignSubscriptionToStudent,
    getStudentSubscriptions,
    addTestSessionToSubscription,
    removeTestSessionFromSubscription,
    removeSubscriptionFromStudent
} = require('../Controllers/SubscriptionController');
const { generalUpload } = require('../Middlewares/Multer'); 

// Create Subscription with Image Upload (using generalUpload middleware for single image)
route.post('/create-subscription', requireSingIn, isAdmin, generalUpload.single('image'), createSubscription);

// Get All Subscriptions
route.get('/get-subscriptions', getAllSubscriptions);

// Get Subscription by ID
route.get('/get-subscription/:id', getSubscriptionById);

// Update Subscription with Image Upload (using generalUpload middleware for optional single image)
route.put('/update-subscription/:id', requireSingIn, isAdmin, generalUpload.single('image'), updateSubscription);

// Delete Subscription
route.delete('/delete-subscription/:id', requireSingIn, isAdmin, deleteSubscription);

// Assign/Update Subscription to Student
route.post("/assign-subscription/:studentId", requireSingIn, isAdmin, assignSubscriptionToStudent);

// Get Student Subscriptions
route.get("/student-subscriptions/:studentId", requireSingIn, isAdmin, getStudentSubscriptions);

// Remove specific subscription entry from student
route.delete("/remove-subscription/:studentId/:subscriptionEntryId", requireSingIn, isAdmin, removeSubscriptionFromStudent);

// Add Test Session to Subscription
route.post('/add-test-session/:subscriptionId/:testSessionId', requireSingIn, isAdmin, addTestSessionToSubscription);

// Remove Test Session from Subscription
route.delete('/remove-test-session/:subscriptionId/:testSessionId', requireSingIn, isAdmin, removeTestSessionFromSubscription);

module.exports = route;