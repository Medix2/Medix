import React, { useState, useEffect, useRef } from 'react';
import Layout from '../../Components/Layout';
import axios from 'axios';
import { Spin } from 'antd';
import toast from 'react-hot-toast';
import { LuSend, LuTrash2 } from 'react-icons/lu';
import '../../Styles/PageStyles/Messages.css';

const API_URL = process.env.REACT_APP_API_URL;

const ManageMessages = () => {
    const [conversations, setConversations] = useState([]);
    const [selectedConv, setSelectedConv] = useState(null);
    const [replyText, setReplyText] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const fetchConversations = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/messages/all`);
            if (data.success) {
                setConversations(data.conversations);
                if (selectedConv) {
                    const updated = data.conversations.find(c => c._id === selectedConv._id);
                    if (updated) setSelectedConv(updated);
                }
            }
        } catch (err) {
            console.error('Error fetching conversations:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchConversations();
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [selectedConv]);

    const handleSelectConv = async (conv) => {
        setSelectedConv(conv);
        setReplyText('');
        if (!conv.isRead) {
            try {
                await axios.put(`${API_URL}/api/v1/messages/read/${conv._id}`);
                setConversations(prev => prev.map(c => c._id === conv._id ? { ...c, isRead: true } : c));
            } catch (err) {
                console.error('Error marking as read:', err);
            }
        }
    };

    const handleReply = async () => {
        if (!replyText.trim() || !selectedConv || sending) return;
        setSending(true);
        try {
            const { data } = await axios.post(`${API_URL}/api/v1/messages/reply/${selectedConv._id}`, { text: replyText.trim() });
            if (data.success) {
                setSelectedConv(data.conversation);
                setConversations(prev => prev.map(c => c._id === data.conversation._id ? data.conversation : c));
                setReplyText('');
            }
        } catch (err) {
            toast.error('Failed to send reply');
        } finally {
            setSending(false);
        }
    };

    const handleDeleteMessage = async (messageId) => {
        if (!selectedConv) return;
        try {
            const { data } = await axios.delete(`${API_URL}/api/v1/messages/admin-delete/${selectedConv._id}/${messageId}`);
            if (data.success) {
                setSelectedConv(data.conversation);
                setConversations(prev => prev.map(c => c._id === data.conversation._id ? data.conversation : c));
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
            handleReply();
        }
    };

    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        const now = new Date();
        const isToday = date.toDateString() === now.toDateString();
        const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        if (isToday) return time;
        return `${date.toLocaleDateString([], { month: 'short', day: 'numeric' })} ${time}`;
    };

    const getInitials = (name) => {
        if (!name) return '?';
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    };

    const unreadCount = conversations.filter(c => !c.isRead).length;

    return (
        <Layout title="Student Messages">
            <div className="amsg-container">
                {/* Conversation List */}
                <div className="amsg-list">
                    <div className="amsg-list-header">
                        💬 Messages {unreadCount > 0 && <span style={{ color: '#f43f5e', marginLeft: 6 }}>({unreadCount} new)</span>}
                    </div>
                    <div className="amsg-list-scroll">
                        {loading ? (
                            <div style={{ padding: '2rem', textAlign: 'center' }}><Spin /></div>
                        ) : conversations.length === 0 ? (
                            <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b', fontSize: '0.82rem' }}>No messages yet</div>
                        ) : (
                            conversations.map(conv => (
                                <div
                                    className={`amsg-conv-item ${selectedConv?._id === conv._id ? 'amsg-conv-active' : ''}`}
                                    key={conv._id}
                                    onClick={() => handleSelectConv(conv)}
                                >
                                    <div className="amsg-conv-avatar">
                                        {conv.student?.photo ? (
                                            <img src={conv.student.photo} alt={conv.student.name} />
                                        ) : (
                                            getInitials(conv.student?.name)
                                        )}
                                    </div>
                                    <div className="amsg-conv-info">
                                        <div className="amsg-conv-name">
                                            {conv.student?.name || 'Unknown'}
                                            {!conv.isRead && <span className="amsg-unread-dot" />}
                                        </div>
                                        <div className="amsg-conv-preview">{conv.lastMessage}</div>
                                    </div>
                                    <div className="amsg-conv-time">{formatTime(conv.lastMessageAt)}</div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Chat Panel */}
                {selectedConv ? (
                    <div className="amsg-chat">
                        <div className="amsg-chat-header">
                            <div className="amsg-conv-avatar">
                                {selectedConv.student?.photo ? (
                                    <img src={selectedConv.student.photo} alt={selectedConv.student.name} />
                                ) : (
                                    getInitials(selectedConv.student?.name)
                                )}
                            </div>
                            <div>
                                <div className="amsg-chat-name">{selectedConv.student?.name}</div>
                                <div className="amsg-chat-city">{selectedConv.student?.city || ''}</div>
                            </div>
                        </div>

                        <div className="amsg-chat-messages">
                            {selectedConv.messages.map((msg, idx) => (
                                <div className={`amsg-bubble amsg-bubble-${msg.sender}`} key={msg._id || idx}>
                                    <div className="amsg-bubble-content">
                                        <p className="amsg-bubble-text">{msg.text}</p>
                                        <div className="amsg-bubble-footer">
                                            <span className="amsg-bubble-time">{formatTime(msg.timestamp)}</span>
                                            {msg._id && (
                                                <button
                                                    className="ttm-delete-btn"
                                                    onClick={() => handleDeleteMessage(msg._id)}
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
                        </div>

                        <div className="amsg-chat-input">
                            <textarea
                                placeholder="Type your reply..."
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                onKeyDown={handleKeyDown}
                                rows={1}
                            />
                            <button
                                className="amsg-reply-btn"
                                onClick={handleReply}
                                disabled={!replyText.trim() || sending}
                            >
                                {sending ? <Spin size="small" /> : <LuSend />}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="amsg-empty">
                        <div className="amsg-empty-icon">💬</div>
                        <h4>Select a conversation</h4>
                        <p>Click on a student's message to view and reply</p>
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default ManageMessages;
