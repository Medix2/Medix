const express = require('express');
const { requireSingIn, isAdmin } = require("../Middlewares/AuthMiddlewares");
const {
    createNotification,
    getNotificationsForStudent,
    updateNotification, 
    deleteNotification, 
    getAllNotifications 
} = require('../Controllers/NotificationControllers');

const notificationRoute = express.Router();

// Admin creates a new notification for a specific subscription
notificationRoute.post('/create-notification', requireSingIn, isAdmin, createNotification);

// Admin gets all notifications
notificationRoute.get('/get-notifications', requireSingIn, isAdmin, getAllNotifications);

// Admin updates an existing notification
notificationRoute.put('/update-notification/:id', requireSingIn, isAdmin, updateNotification);

// Admin deletes a notification
notificationRoute.delete('/delete-notification/:id', requireSingIn, isAdmin, deleteNotification);

// Student gets notifications for their assigned subscription
notificationRoute.get('/student-notifications', requireSingIn, requireSingIn, getNotificationsForStudent); // Students need to be logged in

module.exports = notificationRoute;