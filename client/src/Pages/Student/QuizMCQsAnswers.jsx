import React, { useState, useEffect, useContext } from 'react';
import { useLocation, useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { AuthContext } from '../../Context/AuthContext';
import { FaChevronLeft, FaChevronRight, FaAngleDoubleLeft, FaAngleDoubleRight, FaThLarge, FaExclamationTriangle } from 'react-icons/fa';
import { LuArrowLeft } from 'react-icons/lu';
import '../../Styles/PageStyles/CategoryPage.css';
import { Spin } from 'antd';
import StudentLayout from '../../Components/StudentLayout';

const API_URL = process.env.REACT_APP_API_URL;

const QuizMCQsAnswers = () => {
    const location = useLocation();
    const { quizId } = useParams();
    const navigate = useNavigate();
    const [attemptData, setAttemptData] = useState(location.state?.attemptData);
    const [mcqs, setMcqs] = useState(location.state?.mcqs || []);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [auth] = useContext(AuthContext);
    const [showNavigator, setShowNavigator] = useState(true);
    const [filterStatus, setFilterStatus] = useState('all');
    const [showReportModal, setShowReportModal] = useState(false);
    const [reportIssues, setReportIssues] = useState([]);
    const [reportDescription, setReportDescription] = useState('');
    const [reportSubmitting, setReportSubmitting] = useState(false);

    const issueTypeOptions = ['Wrong Answer', 'Incorrect Explanation', 'Incorrect Question', 'Incorrect Options'];

    const toggleIssue = (issue) => {
        setReportIssues(prev => prev.includes(issue) ? prev.filter(i => i !== issue) : [...prev, issue]);
    };

    const handleReportSubmit = async () => {
        if (!reportIssues.length) return toast.error('Please select at least one issue type.');
        setReportSubmitting(true);
        try {
            const { data } = await axios.post(`${API_URL}/api/v1/reported-questions/create`, {
                userId: auth.user._id,
                mcqId: currentMcq._id,
                issueTypes: reportIssues,
                description: reportDescription
            });
            if (data.success) {
                toast.success('Question reported successfully!');
                setShowReportModal(false);
                setReportIssues([]);
                setReportDescription('');
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to report.');
        } finally {
            setReportSubmitting(false);
        }
    };

    useEffect(() => {
        if (!attemptData || !mcqs.length) {
            const fetchAttempt = async () => {
                setIsLoading(true);
                try {
                    if (!auth?.user?._id) {
                        toast.error('You must be logged in to view answers.');
                        navigate('/');
                        return;
                    }
                    const response = await axios.get(`${API_URL}/api/v1/attempts/quiz-attempts/result/${quizId}`, {
                        headers: {
                            'Cache-Control': 'no-cache, no-store, must-revalidate',
                            'Pragma': 'no-cache',
                            'Expires': '0',
                        },
                    });
                    setAttemptData(response.data.attempt);

                    const mcqIds = response.data.attempt.attemptedQuestions.map(q => q.question._id);
                    const mcqPromises = mcqIds.map(async (mcqId) => {
                        const mcqResponse = await axios.get(`${API_URL}/api/v1/mcqs/single-mcq/${mcqId}`);
                        return mcqResponse.data.mcq;
                    });
                    const fetchedMcqs = await Promise.all(mcqPromises);
                    setMcqs(fetchedMcqs);
                } catch (error) {
                    console.error('Error fetching attempt data:', error);
                    toast.error('Failed to fetch attempt data.');
                    navigate('/student/dashboard');
                } finally {
                    setIsLoading(false);
                }
            };
            fetchAttempt();
        }
    }, [quizId, navigate, auth?.user?._id, location.state]);

    if (isLoading || !attemptData || !attemptData.attemptedQuestions || mcqs.length === 0) {
        return (
            <StudentLayout title="Loading Answers">
                <div className="d-flex justify-content-center p-5"><Spin size="large" /></div>
            </StudentLayout>
        );
    }

    const currentQuestion = attemptData.attemptedQuestions[currentQuestionIndex];
    const currentMcq = mcqs[currentQuestionIndex];
    const totalQuestions = attemptData.attemptedQuestions.length;

    const getAnswerState = (index) => {
        const q = attemptData.attemptedQuestions[index];
        const mcq = mcqs[index];
        if (!q || !mcq) return 'skipped';
        if (!q.selectedAnswer) return 'skipped';
        const correctIndex = mcq.answer.charCodeAt(0) - 65;
        const selectedIndex = mcq.options.indexOf(q.selectedAnswer);
        return selectedIndex === correctIndex ? 'correct' : 'incorrect';
    };

    const getQuestionStateClass = (index) => {
        let classes = [];
        if (index === currentQuestionIndex) classes.push('current');
        const state = getAnswerState(index);
        if (state === 'correct') classes.push('answer-correct');
        else if (state === 'incorrect') classes.push('answer-incorrect');
        else classes.push('answer-skipped');
        return classes.join(' ');
    };

    const jumpToQuestion = (index) => setCurrentQuestionIndex(index);

    // Compute stats
    let correctCount = 0, incorrectCount = 0, skippedCount = 0;
    attemptData.attemptedQuestions.forEach((_, i) => {
        const s = getAnswerState(i);
        if (s === 'correct') correctCount++;
        else if (s === 'incorrect') incorrectCount++;
        else skippedCount++;
    });

    return (
        <>
            <div className="watermarkText">MEDIX</div>

            <div className="mcq-enhanced-layout">
                {/* Question Navigator Sidebar */}
                {showNavigator && (
                    <div className="question-navigator">
                        <div className="navigator-header">
                            <div className="navigator-icon" style={{ cursor: 'pointer' }} onClick={() => navigate(-1)}>
                                <LuArrowLeft />
                            </div>
                            <div>
                                <h4 className="navigator-title">Answer Review</h4>
                                <p className="navigator-subtitle">
                                    {correctCount} correct · {incorrectCount} wrong · {skippedCount} skipped
                                </p>
                            </div>
                        </div>

                        {/* Filter Dropdown */}
                        <select
                            className="filter-select"
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            style={{ marginBottom: '1rem', width: '100%' }}
                        >
                            <option value="all">All Questions</option>
                            <option value="correct">Correct</option>
                            <option value="incorrect">Incorrect</option>
                            <option value="skipped">Skipped</option>
                        </select>

                        {/* Question Grid */}
                        <div className="question-grid">
                            {mcqs.map((_, index) => {
                                const state = getAnswerState(index);
                                if (filterStatus !== 'all' && state !== filterStatus) return null;
                                return (
                                    <div
                                        key={index}
                                        className={`question-num ${getQuestionStateClass(index)}`}
                                        onClick={() => jumpToQuestion(index)}
                                    >
                                        {index + 1}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Main Question Area */}
                <div className="mcq-main-area">
                    {currentMcq && currentQuestion && (
                        <div className="question-content">
                            {/* Toolbar with Report */}
                            <div className="mcq-action-toolbar">
                                <button
                                    className="toolbar-btn report-btn"
                                    onClick={() => { setShowReportModal(true); setReportIssues([]); setReportDescription(''); }}
                                >
                                    <FaExclamationTriangle /> Report Question
                                </button>
                            </div>

                            <div className="question-header">
                                <span className="question-number-badge">
                                    Question {currentQuestionIndex + 1} of {totalQuestions}
                                </span>
                                {(() => {
                                    const state = getAnswerState(currentQuestionIndex);
                                    return (
                                        <span className={`review-status-badge review-status-badge--${state}`}>
                                            {state === 'correct' ? '✓ Correct' : state === 'incorrect' ? '✗ Wrong' : '○ Skipped'}
                                        </span>
                                    );
                                })()}
                            </div>

                            {/* Question */}
                            {currentMcq.questionImage ? (
                                <img src={currentMcq.questionImage} alt="Question" className="img-fluid mb-3" style={{ maxWidth: '400px', borderRadius: '12px' }} />
                            ) : (
                                <p className="question-text-enhanced">{currentMcq.questionText}</p>
                            )}

                            {/* Options */}
                            <div className="options-container">
                                {currentMcq.options.map((option, optionIndex) => {
                                    const correctIndex = currentMcq.answer.charCodeAt(0) - 65;
                                    const isSelected = option === currentQuestion.selectedAnswer;
                                    const isCorrect = optionIndex === correctIndex;

                                    let optionClass = 'option-enhanced review-option';
                                    if (isCorrect) optionClass += ' review-correct';
                                    if (isSelected && !isCorrect) optionClass += ' review-incorrect';

                                    return (
                                        <div key={optionIndex} className={optionClass}>
                                            <span className="option-letter">
                                                {String.fromCharCode(65 + optionIndex)}
                                            </span>
                                            <span className="option-text">{option}</span>
                                            {isCorrect && <span className="review-icon review-icon--correct">✓</span>}
                                            {isSelected && !isCorrect && <span className="review-icon review-icon--incorrect">✗</span>}
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Explanation */}
                            {(currentMcq.explanation || currentMcq.explanationImage) && (
                                <div className="review-explanation">
                                    <strong>💡 Explanation:</strong>
                                    {currentMcq.explanationImage ? (
                                        <img src={currentMcq.explanationImage} alt="Explanation" className="img-fluid mt-2" style={{ maxWidth: '400px', borderRadius: '10px' }} />
                                    ) : (
                                        <p style={{ margin: '0.5rem 0 0', whiteSpace: 'pre-wrap' }}>{currentMcq.explanation}</p>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Bottom Navigation */}
                    <div className="mcq-bottom-nav">
                        <div className="nav-group">
                            <button
                                className="nav-btn secondary"
                                onClick={() => setShowNavigator(!showNavigator)}
                                title="Toggle Navigator"
                            >
                                <FaThLarge />
                            </button>
                            <button
                                className="nav-btn secondary"
                                onClick={() => jumpToQuestion(0)}
                                disabled={currentQuestionIndex === 0}
                            >
                                <FaAngleDoubleLeft />
                            </button>
                            <button
                                className="nav-btn secondary"
                                onClick={() => jumpToQuestion(Math.max(0, currentQuestionIndex - 1))}
                                disabled={currentQuestionIndex === 0}
                            >
                                <FaChevronLeft /> Previous
                            </button>
                        </div>

                        <span className="nav-counter">
                            {currentQuestionIndex + 1} / {totalQuestions}
                        </span>

                        <div className="nav-group">
                            {currentQuestionIndex === totalQuestions - 1 ? (
                                <button className="nav-btn primary" onClick={() => navigate(-1)}>
                                    Done
                                </button>
                            ) : (
                                <button
                                    className="nav-btn primary"
                                    onClick={() => jumpToQuestion(currentQuestionIndex + 1)}
                                >
                                    Next <FaChevronRight />
                                </button>
                            )}
                            <button
                                className="nav-btn secondary"
                                onClick={() => jumpToQuestion(totalQuestions - 1)}
                                disabled={currentQuestionIndex === totalQuestions - 1}
                            >
                                <FaAngleDoubleRight />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Report Modal */}
            {showReportModal && (
                <div className="report-modal-overlay" onClick={() => setShowReportModal(false)}>
                    <div className="report-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="report-modal-header">
                            <h3>Question Report</h3>
                            <button className="report-modal-close" onClick={() => setShowReportModal(false)}>×</button>
                        </div>

                        <p className="report-modal-subtitle">
                            Please file the report with complete detail to ensure effective resolution. Once your report is reviewed, you will receive a response. Thank you for your cooperation.
                        </p>

                        <div className="report-modal-body">
                            <div className="report-modal-left">
                                <label className="report-label">Describe the Issue</label>
                                <textarea
                                    className="report-textarea"
                                    placeholder="Please describe the issue here."
                                    value={reportDescription}
                                    onChange={(e) => setReportDescription(e.target.value)}
                                    rows={5}
                                />
                            </div>

                            <div className="report-modal-right">
                                <label className="report-label">Select the issue type:</label>
                                <div className="report-checkboxes">
                                    {issueTypeOptions.map((issue) => (
                                        <label key={issue} className="report-checkbox-item">
                                            <input
                                                type="checkbox"
                                                checked={reportIssues.includes(issue)}
                                                onChange={() => toggleIssue(issue)}
                                            />
                                            <span>{issue}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="report-modal-footer">
                            <button
                                className="report-submit-btn"
                                onClick={handleReportSubmit}
                                disabled={reportSubmitting}
                            >
                                {reportSubmitting ? 'Submitting...' : '⚠ Report'}
                            </button>
                            <button className="report-cancel-btn" onClick={() => setShowReportModal(false)}>Cancel</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default QuizMCQsAnswers;