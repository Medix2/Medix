const express = require('express');
const { requireSingIn, isAdmin } = require('../Middlewares/AuthMiddlewares');
const {
    sendMessage,
    getMyConversation,
    getAllConversations,
    adminReply,
    markAsRead,
    checkUnread,
    deleteMessage,
} = require('../Controllers/MessageController');

const messageRoute = express.Router();

// Student routes
messageRoute.post('/send', requireSingIn, sendMessage);
messageRoute.get('/my-conversation', requireSingIn, getMyConversation);
messageRoute.get('/check-unread', requireSingIn, checkUnread);
messageRoute.delete('/delete/:conversationId/:messageId', requireSingIn, deleteMessage);

// Admin routes
messageRoute.get('/all', requireSingIn, isAdmin, getAllConversations);
messageRoute.post('/reply/:id', requireSingIn, isAdmin, adminReply);
messageRoute.put('/read/:id', requireSingIn, isAdmin, markAsRead);
messageRoute.delete('/admin-delete/:conversationId/:messageId', requireSingIn, isAdmin, deleteMessage);

module.exports = messageRoute;
