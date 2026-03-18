import React, { useState, useEffect, useContext, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import StudentLayout from '../../Components/StudentLayout';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import '../../Styles/PageStyles/ResultPage.css';
import { AuthContext } from '../../Context/AuthContext';
import { Spin } from 'antd';

const API_URL = process.env.REACT_APP_API_URL;

/* Animated counter hook */
const useCountUp = (end, duration = 1200) => {
    const [count, setCount] = useState(0);
    useEffect(() => {
        let start = 0;
        const step = end / (duration / 16);
        const timer = setInterval(() => {
            start += step;
            if (start >= end) { setCount(end); clearInterval(timer); }
            else setCount(Math.floor(start));
        }, 16);
        return () => clearInterval(timer);
    }, [end, duration]);
    return count;
};

/* Confetti Particle */
const Particle = ({ delay, color }) => {
    const style = {
        '--delay': `${delay}s`,
        '--x': `${Math.random() * 200 - 100}px`,
        '--y': `${Math.random() * -300 - 100}px`,
        '--r': `${Math.random() * 720}deg`,
        '--color': color,
        '--size': `${Math.random() * 6 + 4}px`,
    };
    return <span className="rp-confetti-particle" style={style} />;
};

const TestMCQsResult = () => {
    const { slug } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [attemptData, setAttemptData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [mcqs, setMcqs] = useState([]);
    const [auth] = useContext(AuthContext);
    const [test, setTest] = useState(null);
    const [error, setError] = useState(null);
    const [showContent, setShowContent] = useState(false);

    // Enhanced result fetching
    const fetchLatestResult = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await axios.get(
                `${API_URL}/api/v1/attempts/test-attempts/result/${slug}`,
                {
                    headers: { 'Cache-Control': 'no-cache, no-store, must-revalidate', 'Pragma': 'no-cache', 'Expires': '0' },
                    params: { timestamp: new Date().getTime() }
                }
            );
            if (response.data.success && response.data.attempt) {
                setAttemptData(response.data.attempt);
                if (response.data.attempt.attemptedQuestions) {
                    const mcqData = response.data.attempt.attemptedQuestions
                        .filter(q => q.question)
                        .map(q => q.question);
                    setMcqs(mcqData);
                }
            } else {
                throw new Error('Invalid response format');
            }
        } catch (error) {
            console.error("❌ Error fetching results:", error);
            setError(error.message);
            toast.error('Failed to fetch attempt results.');
            setTimeout(() => navigate('/student/dashboard'), 2000);
        } finally {
            setIsLoading(false);
        }
    };

    // Fetch test details
    useEffect(() => {
        const fetchTest = async () => {
            try {
                const testResponse = await axios.get(
                    `${API_URL}/api/v1/test/get-test/${slug}`,
                    { params: { timestamp: new Date().getTime() } }
                );
                setTest(testResponse.data.test);
            } catch (error) {
                console.error('Error fetching test:', error);
            }
        };
        fetchTest();
    }, [slug]);

    // Fetch attempt data
    useEffect(() => {
        if (auth?.user?._id) {
            fetchLatestResult();
        }
    }, [slug, location.key, auth?.user?._id]);

    // Trigger staggered animations
    useEffect(() => {
        if (attemptData && attemptData.attemptedQuestions?.length > 0) {
            setTimeout(() => setShowContent(true), 100);
        }
    }, [attemptData]);

    // Calculate statistics using pre-computed isCorrect from backend
    let totalMcqs = 0, correctAnswers = 0, incorrectAnswers = 0, unattemptedMcqs = 0, timeTakenSeconds = 0;

    if (attemptData) {
        const attemptedQuestions = attemptData.attemptedQuestions || [];
        totalMcqs = attemptedQuestions.length;

        if (attemptData.startTime && attemptData.endTime) {
            timeTakenSeconds = Math.floor((new Date(attemptData.endTime).getTime() - new Date(attemptData.startTime).getTime()) / 1000);
        } else if (attemptData.timeTaken) {
            timeTakenSeconds = attemptData.timeTaken;
        }

        attemptedQuestions.forEach((q) => {
            if (!q.selectedAnswer) {
                unattemptedMcqs++;
            } else if (q.isCorrect === true) {
                correctAnswers++;
            } else {
                incorrectAnswers++;
            }
        });
    }

    // Loading state
    if (isLoading) {
        return <StudentLayout title="Results"><div className="rp-loading"><Spin size="large" /></div></StudentLayout>;
    }

    // Error state
    if (error) {
        return (
            <StudentLayout title="Error">
                <div className="rp-loading">
                    <div style={{ textAlign: 'center' }}>
                        <h4 style={{ color: '#f43f5e' }}>Unable to Load Results</h4>
                        <p style={{ color: '#6b7280' }}>{error}</p>
                        <button className="rp-btn rp-btn--ghost" onClick={() => navigate('/student/dashboard')}>Return to Dashboard</button>
                    </div>
                </div>
            </StudentLayout>
        );
    }

    // No data state
    if (!attemptData || !attemptData.attemptedQuestions || attemptData.attemptedQuestions.length === 0) {
        return (
            <StudentLayout title="No Results">
                <div className="rp-loading">
                    <div style={{ textAlign: 'center' }}>
                        <h4 style={{ color: '#f59e0b' }}>No Results Found</h4>
                        <p style={{ color: '#6b7280' }}>Unable to find test results.</p>
                        <button className="rp-btn rp-btn--ghost" onClick={() => navigate('/student/dashboard')}>Return to Dashboard</button>
                    </div>
                </div>
            </StudentLayout>
        );
    }

    const percentage = totalMcqs > 0 ? Math.round((correctAnswers / totalMcqs) * 100) : 0;
    const circumference = 2 * Math.PI * 90;
    const strokeOffset = circumference - (circumference * percentage) / 100;

    const formatTime = (s) => `${Math.floor(s / 60)}m ${(s % 60).toString().padStart(2, '0')}s`;

    const getGrade = () => {
        if (percentage >= 90) return { label: 'Outstanding!', sub: 'Exceptional performance', emoji: '🏆', color: '#22c55e', gradient: 'linear-gradient(135deg, #22c55e, #10b981)' };
        if (percentage >= 75) return { label: 'Great Job!', sub: 'Well done on this test', emoji: '🎯', color: '#3b82f6', gradient: 'linear-gradient(135deg, #3b82f6, #6366f1)' };
        if (percentage >= 50) return { label: 'Good Effort!', sub: 'Room for improvement', emoji: '💪', color: '#f59e0b', gradient: 'linear-gradient(135deg, #f59e0b, #f97316)' };
        return { label: 'Keep Practicing!', sub: 'Practice makes perfect', emoji: '📚', color: '#f43f5e', gradient: 'linear-gradient(135deg, #f43f5e, #e11d48)' };
    };

    const grade = getGrade();
    const confettiColors = ['#22c55e', '#3b82f6', '#f59e0b', '#f43f5e', '#8b5cf6', '#ec4899'];

    return (
        <StudentLayout title="Test Results">
            <div className={`rp-page ${showContent ? 'rp-page--visible' : ''}`}>

                {/* Confetti burst */}
                {percentage >= 50 && (
                    <div className="rp-confetti">
                        {Array.from({ length: 40 }).map((_, i) => (
                            <Particle key={i} delay={Math.random() * 0.8} color={confettiColors[i % confettiColors.length]} />
                        ))}
                    </div>
                )}

                {/* Glowing background orbs */}
                <div className="rp-bg-orb rp-bg-orb--1" />
                <div className="rp-bg-orb rp-bg-orb--2" />
                <div className="rp-bg-orb rp-bg-orb--3" />

                {/* === Score Ring Hero === */}
                <div className="rp-hero">
                    <div className="rp-ring-container">
                        <svg className="rp-ring-svg" viewBox="0 0 200 200">
                            <defs>
                                <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor={grade.color} />
                                    <stop offset="100%" stopColor={grade.color} stopOpacity="0.4" />
                                </linearGradient>
                                <filter id="glow">
                                    <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                                    <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
                                </filter>
                            </defs>
                            <circle className="rp-ring-bg" cx="100" cy="100" r="90" />
                            <circle
                                className="rp-ring-progress"
                                cx="100" cy="100" r="90"
                                style={{
                                    strokeDasharray: circumference,
                                    strokeDashoffset: showContent ? strokeOffset : circumference,
                                    stroke: 'url(#scoreGradient)',
                                    filter: 'url(#glow)'
                                }}
                            />
                        </svg>
                        <div className="rp-ring-content">
                            <AnimatedScore target={percentage} show={showContent} />
                            <span className="rp-ring-label">SCORE</span>
                        </div>
                    </div>

                    <div className="rp-hero-text">
                        <div className="rp-hero-emoji">{grade.emoji}</div>
                        <h1 className="rp-hero-title" style={{ background: grade.gradient, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                            {grade.label}
                        </h1>
                        <p className="rp-hero-sub">{grade.sub}</p>
                    </div>
                </div>

                {/* === Stats Bar === */}
                <div className="rp-stats-row">
                    <StatCard value={correctAnswers} label="Correct" color="#22c55e" icon="✓" delay={0} show={showContent} />
                    <StatCard value={incorrectAnswers} label="Incorrect" color="#f43f5e" icon="✗" delay={1} show={showContent} />
                    <StatCard value={unattemptedMcqs} label="Skipped" color="#6b7280" icon="○" delay={2} show={showContent} />
                    <StatCard value={totalMcqs} label="Total" color="#3b82f6" icon="Σ" delay={3} show={showContent} />
                </div>

                {/* === Details Strip === */}
                <div className="rp-details-strip">
                    <div className="rp-detail-item">
                        <span className="rp-detail-icon">⏱</span>
                        <div>
                            <span className="rp-detail-value">{timeTakenSeconds > 0 ? formatTime(timeTakenSeconds) : 'N/A'}</span>
                            <span className="rp-detail-label">Time Taken</span>
                        </div>
                    </div>
                    <div className="rp-detail-divider" />
                    <div className="rp-detail-item">
                        <span className="rp-detail-icon">🎯</span>
                        <div>
                            <span className="rp-detail-value">{correctAnswers}/{totalMcqs}</span>
                            <span className="rp-detail-label">Questions Right</span>
                        </div>
                    </div>
                    <div className="rp-detail-divider" />
                    <div className="rp-detail-item">
                        <span className="rp-detail-icon">📊</span>
                        <div>
                            <span className="rp-detail-value">{percentage}%</span>
                            <span className="rp-detail-label">Accuracy Rate</span>
                        </div>
                    </div>
                </div>

                {/* === Breakdown Bar === */}
                <div className="rp-breakdown">
                    <div className="rp-breakdown-bar">
                        {correctAnswers > 0 && <div className="rp-bar-segment rp-bar--correct" style={{ width: `${(correctAnswers / totalMcqs) * 100}%` }}>{correctAnswers}</div>}
                        {incorrectAnswers > 0 && <div className="rp-bar-segment rp-bar--incorrect" style={{ width: `${(incorrectAnswers / totalMcqs) * 100}%` }}>{incorrectAnswers}</div>}
                        {unattemptedMcqs > 0 && <div className="rp-bar-segment rp-bar--skipped" style={{ width: `${(unattemptedMcqs / totalMcqs) * 100}%` }}>{unattemptedMcqs}</div>}
                    </div>
                    <div className="rp-breakdown-legend">
                        <span><i style={{ background: '#22c55e' }} /> Correct</span>
                        <span><i style={{ background: '#f43f5e' }} /> Incorrect</span>
                        <span><i style={{ background: '#6b7280' }} /> Skipped</span>
                    </div>
                </div>

                {/* === Action Buttons === */}
                <div className="rp-actions">
                    {test && test.showAnswers === true && (
                        <button className="rp-btn rp-btn--primary" onClick={() => navigate(`/student/test-mcqs-answers/${slug}`, { state: { attemptData, mcqs } })}>
                            <span className="rp-btn-icon">📋</span> Review Answers
                        </button>
                    )}
                    <button className="rp-btn rp-btn--ghost" onClick={() => navigate('/student/dashboard')}>
                        Back to Dashboard
                    </button>
                </div>
            </div>
        </StudentLayout>
    );
};

/* Animated Score Number */
const AnimatedScore = ({ target, show }) => {
    const count = useCountUp(show ? target : 0, 1500);
    return <span className="rp-ring-number">{count}<span className="rp-ring-pct">%</span></span>;
};

/* Stat Card Component */
const StatCard = ({ value, label, color, icon, delay, show }) => {
    const animCount = useCountUp(show ? value : 0, 1000 + delay * 200);
    return (
        <div className="rp-stat-card" style={{ '--accent': color, '--delay': `${delay * 0.1}s` }}>
            <span className="rp-stat-icon" style={{ background: `${color}15`, color }}>{icon}</span>
            <span className="rp-stat-value">{animCount}</span>
            <span className="rp-stat-label">{label}</span>
        </div>
    );
};

export default TestMCQsResult;