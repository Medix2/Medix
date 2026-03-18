import React, { useState, useEffect, useContext, useRef } from 'react';
import { AuthContext } from '../../Context/AuthContext';
import StudentLayout from '../../Components/StudentLayout';
import axios from 'axios';
import { Spin } from 'antd';
import toast from 'react-hot-toast';
import { LuSend, LuTrash2 } from 'react-icons/lu';
import '../../Styles/PageStyles/Messages.css';

const API_URL = process.env.REACT_APP_API_URL;

const TalkToMedix = () => {
    const [auth] = useContext(AuthContext);
    const [conversationId, setConversationId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const fetchConversation = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/messages/my-conversation`);
            if (data.success && data.conversation) {
                setConversationId(data.conversation._id);
                setMessages(data.conversation.messages || []);
            }
        } catch (err) {
            console.error('Error fetching conversation:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchConversation();
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!newMessage.trim() || sending) return;
        setSending(true);
        try {
            const { data } = await axios.post(`${API_URL}/api/v1/messages/send`, { text: newMessage.trim() });
            if (data.success) {
                setConversationId(data.conversation._id);
                setMessages(data.conversation.messages);
                setNewMessage('');
            }
        } catch (err) {
            toast.error('Failed to send message');
            console.error('Error sending message:', err);
        } finally {
            setSending(false);
        }
    };

    const handleDelete = async (messageId) => {
        if (!conversationId) return;
        try {
            const { data } = await axios.delete(`${API_URL}/api/v1/messages/delete/${conversationId}/${messageId}`);
            if (data.success) {
                setMessages(data.conversation.messages);
                toast.success('Message deleted');
            }
        } catch (err) {
            toast.error('Failed to delete message');
            console.error('Error deleting message:', err);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        const now = new Date();
        const isToday = date.toDateString() === now.toDateString();
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        const isYesterday = date.toDateString() === yesterday.toDateString();

        const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        if (isToday) return time;
        if (isYesterday) return `Yesterday ${time}`;
        return `${date.toLocaleDateString([], { month: 'short', day: 'numeric' })} ${time}`;
    };

    return (
        <StudentLayout title="Talk to Medix">
            <div className="ttm-container">
                {/* Header */}
                <div className="ttm-header">
                    <div className="ttm-header-avatar">💬</div>
                    <div className="ttm-header-info">
                        <h3 className="ttm-header-name">Medix Support</h3>
                        <p className="ttm-header-status">We typically reply within a few hours</p>
                    </div>
                </div>

                {/* Messages Area */}
                <div className="ttm-messages">
                    {loading ? (
                        <div className="ttm-loading"><Spin size="large" /></div>
                    ) : messages.length === 0 ? (
                        <div className="ttm-empty">
                            <div className="ttm-empty-icon">👋</div>
                            <h4>Start a conversation</h4>
                            <p>Send us a message and we'll get back to you as soon as possible.</p>
                        </div>
                    ) : (
                        <>
                            {messages.map((msg, idx) => (
                                <div className={`ttm-bubble ttm-bubble-${msg.sender}`} key={msg._id || idx}>
                                    <div className="ttm-bubble-content">
                                        <p className="ttm-bubble-text">{msg.text}</p>
                                        <div className="ttm-bubble-footer">
                                            <span className="ttm-bubble-time">{formatTime(msg.timestamp)}</span>
                                            {msg.sender === 'student' && msg._id && (
                                                <button
                                                    className="ttm-delete-btn"
                                                    onClick={() => handleDelete(msg._id)}
                                                    title="Delete message"
                                                >
                                                    <LuTrash2 size={13} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            <div ref={messagesEndRef} />
                        </>
                    )}
                </div>

                {/* Input Area */}
                <div className="ttm-input-area">
                    <textarea
                        className="ttm-input"
                        placeholder="Type your message..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyDown={handleKeyDown}
                        rows={1}
                    />
                    <button
                        className="ttm-send-btn"
                        onClick={handleSend}
                        disabled={!newMessage.trim() || sending}
                    >
                        {sending ? <Spin size="small" /> : <LuSend />}
                    </button>
                </div>
            </div>
        </StudentLayout>
    );
};

export default TalkToMedix;
