const Message = require('../Models/MessageModel');

// Student sends a message
const sendMessage = async (req, res) => {
    try {
        const studentId = req.user._id;
        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({ success: false, message: 'Message cannot be empty.' });
        }

        let conversation = await Message.findOne({ student: studentId });

        if (!conversation) {
            conversation = new Message({
                student: studentId,
                messages: [{ sender: 'student', text: text.trim() }],
                lastMessage: text.trim(),
                lastMessageAt: new Date(),
                isRead: false,
            });
        } else {
            conversation.messages.push({ sender: 'student', text: text.trim() });
            conversation.lastMessage = text.trim();
            conversation.lastMessageAt = new Date();
            conversation.isRead = false;
        }

        await conversation.save();
        return res.status(200).json({ success: true, conversation });
    } catch (error) {
        console.error('Error sending message:', error);
        return res.status(500).json({ success: false, message: 'Failed to send message.' });
    }
};

// Student gets their own conversation
const getMyConversation = async (req, res) => {
    try {
        const studentId = req.user._id;
        const conversation = await Message.findOne({ student: studentId });

        // Mark as read by student when they open the chat
        if (conversation && !conversation.isReadByStudent) {
            conversation.isReadByStudent = true;
            await conversation.save();
        }

        return res.status(200).json({ success: true, conversation });
    } catch (error) {
        console.error('Error fetching conversation:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch conversation.' });
    }
};

// Student checks if they have unread messages (for sidebar bubble)
const checkUnread = async (req, res) => {
    try {
        const studentId = req.user._id;
        const conversation = await Message.findOne({ student: studentId });
        const hasUnread = conversation ? !conversation.isReadByStudent : false;
        return res.status(200).json({ success: true, hasUnread });
    } catch (error) {
        console.error('Error checking unread:', error);
        return res.status(200).json({ success: true, hasUnread: false });
    }
};

// Admin gets all conversations
const getAllConversations = async (req, res) => {
    try {
        const conversations = await Message.find()
            .populate('student', 'name photo city')
            .sort({ lastMessageAt: -1 });
        return res.status(200).json({ success: true, conversations });
    } catch (error) {
        console.error('Error fetching conversations:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch conversations.' });
    }
};

// Admin replies to a conversation
const adminReply = async (req, res) => {
    try {
        const { id } = req.params;
        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({ success: false, message: 'Reply cannot be empty.' });
        }

        const conversation = await Message.findById(id);
        if (!conversation) {
            return res.status(404).json({ success: false, message: 'Conversation not found.' });
        }

        conversation.messages.push({ sender: 'admin', text: text.trim() });
        conversation.lastMessage = text.trim();
        conversation.lastMessageAt = new Date();
        conversation.isRead = true;
        conversation.isReadByStudent = false; // Mark as unread for student

        await conversation.save();

        const populated = await Message.findById(id).populate('student', 'name photo city');
        return res.status(200).json({ success: true, conversation: populated });
    } catch (error) {
        console.error('Error replying:', error);
        return res.status(500).json({ success: false, message: 'Failed to send reply.' });
    }
};

// Admin marks conversation as read
const markAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        await Message.findByIdAndUpdate(id, { isRead: true });
        return res.status(200).json({ success: true });
    } catch (error) {
        console.error('Error marking as read:', error);
        return res.status(500).json({ success: false, message: 'Failed to mark as read.' });
    }
};

// Delete a single message (student or admin)
const deleteMessage = async (req, res) => {
    try {
        const { conversationId, messageId } = req.params;
        const userId = req.user._id;

        const conversation = await Message.findById(conversationId);
        if (!conversation) {
            return res.status(404).json({ success: false, message: 'Conversation not found.' });
        }

        // Students can only delete from their own conversation
        const isAdmin = req.user.role === 1;
        if (!isAdmin && conversation.student.toString() !== userId.toString()) {
            return res.status(403).json({ success: false, message: 'Unauthorized.' });
        }

        const msgIndex = conversation.messages.findIndex(m => m._id.toString() === messageId);
        if (msgIndex === -1) {
            return res.status(404).json({ success: false, message: 'Message not found.' });
        }

        conversation.messages.splice(msgIndex, 1);

        // Update lastMessage
        if (conversation.messages.length > 0) {
            const last = conversation.messages[conversation.messages.length - 1];
            conversation.lastMessage = last.text;
            conversation.lastMessageAt = last.timestamp;
        } else {
            conversation.lastMessage = '';
            conversation.lastMessageAt = new Date();
        }

        await conversation.save();

        // Populate for admin
        if (isAdmin) {
            const populated = await Message.findById(conversationId).populate('student', 'name photo city');
            return res.status(200).json({ success: true, conversation: populated });
        }

        return res.status(200).json({ success: true, conversation });
    } catch (error) {
        console.error('Error deleting message:', error);
        return res.status(500).json({ success: false, message: 'Failed to delete message.' });
    }
};

module.exports = { sendMessage, getMyConversation, getAllConversations, adminReply, markAsRead, checkUnread, deleteMessage };
