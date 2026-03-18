import React, { useState, useEffect, useContext } from 'react';
import StudentLayout from '../../Components/StudentLayout';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { AuthContext } from '../../Context/AuthContext';
import { LuBookmark, LuTrash2 } from 'react-icons/lu';
import '../../Styles/PageStyles/SavedQuestions.css';

const API_URL = process.env.REACT_APP_API_URL;

const SavedQuestions = () => {
    const [auth] = useContext(AuthContext);
    const [savedQuestions, setSavedQuestions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [expandedId, setExpandedId] = useState(null);

    useEffect(() => {
        if (auth?.user?._id) fetchSaved();
    }, [auth?.user?._id]);

    const fetchSaved = async () => {
        setIsLoading(true);
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/saved-questions/user/${auth.user._id}`);
            if (data.success) {
                setSavedQuestions(data.data.filter(s => s.mcq)); // filter out deleted MCQs
            }
        } catch (err) {
            toast.error('Failed to load saved questions');
        } finally {
            setIsLoading(false);
        }
    };

    const handleUnsave = async (mcqId) => {
        try {
            await axios.post(`${API_URL}/api/v1/saved-questions/toggle`, {
                userId: auth.user._id,
                mcqId
            });
            setSavedQuestions(prev => prev.filter(s => s.mcq._id !== mcqId));
            toast.success('Question removed');
        } catch (err) {
            toast.error('Failed to remove');
        }
    };

    const toggleExpand = (id) => {
        setExpandedId(prev => prev === id ? null : id);
    };

    return (
        <StudentLayout title="Saved Questions">
            <div className="sq-page">
                <div className="sq-header">
                    <h2 className="sq-title"><LuBookmark /> Saved Questions</h2>
                    <p className="sq-subtitle">{savedQuestions.length} question{savedQuestions.length !== 1 ? 's' : ''} saved</p>
                </div>

                {isLoading ? (
                    <div className="sq-loading">Loading saved questions...</div>
                ) : savedQuestions.length === 0 ? (
                    <div className="sq-empty">
                        <LuBookmark className="sq-empty-icon" />
                        <h3>No Saved Questions</h3>
                        <p>Save questions during tests by clicking the ♡ Save Question button</p>
                    </div>
                ) : (
                    <div className="sq-list">
                        {savedQuestions.map((item) => {
                            const mcq = item.mcq;
                            const isExpanded = expandedId === item._id;
                            const correctAnswer = mcq.answer;
                            const correctOptionIndex = correctAnswer ? correctAnswer.charCodeAt(0) - 65 : -1;

                            return (
                                <div key={item._id} className={`sq-card ${isExpanded ? 'sq-card--expanded' : ''}`}>
                                    <div className="sq-card-header" onClick={() => toggleExpand(item._id)}>
                                        <div className="sq-card-meta">
                                            <span className="sq-tag sq-tag--subject">{mcq.subject?.name || 'N/A'}</span>
                                            <span className="sq-tag sq-tag--chapter">{mcq.chapter?.name || 'N/A'}</span>
                                            <span className="sq-tag sq-tag--topic">{mcq.topic?.name || 'N/A'}</span>
                                        </div>
                                        <button
                                            className="sq-remove-btn"
                                            onClick={(e) => { e.stopPropagation(); handleUnsave(mcq._id); }}
                                            title="Remove"
                                        >
                                            <LuTrash2 />
                                        </button>
                                    </div>

                                    <div className="sq-card-question" onClick={() => toggleExpand(item._id)}>
                                        {mcq.questionImage && (
                                            <img src={mcq.questionImage} alt="Question" className="sq-q-image" />
                                        )}
                                        {mcq.questionText && <p className="sq-q-text">{mcq.questionText}</p>}
                                    </div>

                                    {isExpanded && (
                                        <div className="sq-card-details">
                                            <div className="sq-options">
                                                {mcq.options.map((opt, i) => (
                                                    <div
                                                        key={i}
                                                        className={`sq-option ${i === correctOptionIndex ? 'sq-option--correct' : ''}`}
                                                    >
                                                        <span className="sq-option-letter">{String.fromCharCode(65 + i)}</span>
                                                        <span>{opt}</span>
                                                    </div>
                                                ))}
                                            </div>
                                            {mcq.explanation && (
                                                <div className="sq-explanation">
                                                    <strong>Explanation:</strong> <span style={{ whiteSpace: 'pre-wrap' }}>{mcq.explanation}</span>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </StudentLayout>
    );
};

export default SavedQuestions;
