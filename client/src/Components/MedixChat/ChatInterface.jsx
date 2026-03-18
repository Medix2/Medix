import React, { useState, useRef, useEffect } from 'react';
import { geminiService } from '../../services/geminiService';
import ReactMarkdown from 'react-markdown';

export default function ChatInterface() {
    const [messages, setMessages] = useState([
        { role: 'model', text: 'Assalam-o-Alaikum! I am your Medix Prep AI assistant. How can I help you with your MDCAT, NUMS, or military exam preparation today?' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const chatRef = useRef(null);
    const scrollRef = useRef(null);

    useEffect(() => {
        chatRef.current = geminiService.createChat();
    }, []);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage = input.trim();
        setInput('');
        setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
        setIsLoading(true);

        try {
            const response = await chatRef.current.sendMessage({ message: userMessage });
            setMessages(prev => [...prev, { role: 'model', text: response.text || 'Sorry, I couldn\'t process that.' }]);
        } catch (error) {
            console.error('Chat error:', error);
            setMessages(prev => [...prev, { role: 'model', text: 'An error occurred. Please try again.' }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') handleSend();
    };

    return (
        <div className="mchat-interface">
            <div className="mchat-messages" ref={scrollRef}>
                {messages.map((msg, i) => (
                    <div key={i} className={`mchat-msg-row ${msg.role === 'user' ? 'mchat-msg-user' : 'mchat-msg-bot'}`}>
                        <div className="mchat-avatar">
                            {msg.role === 'user' ? '👤' : '🤖'}
                        </div>
                        <div className={`mchat-bubble ${msg.role === 'user' ? 'mchat-bubble-user' : 'mchat-bubble-bot'}`}>
                            <div className="mchat-bubble-content">
                                <ReactMarkdown>{msg.text}</ReactMarkdown>
                            </div>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="mchat-msg-row mchat-msg-bot">
                        <div className="mchat-avatar">🤖</div>
                        <div className="mchat-bubble mchat-bubble-bot">
                            <div className="mchat-typing">
                                <span></span><span></span><span></span>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="mchat-input-area">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask about MDCAT, NUMS, AFNS..."
                    className="mchat-input"
                />
                <button
                    onClick={handleSend}
                    disabled={!input.trim() || isLoading}
                    className="mchat-send-btn"
                >
                    ➤
                </button>
            </div>
        </div>
    );
}
