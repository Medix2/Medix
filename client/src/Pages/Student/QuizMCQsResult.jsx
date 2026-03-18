import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import StudentLayout from '../../Components/StudentLayout';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import '../../Styles/PageStyles/ResultPage.css';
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

const QuizMCQsResult = () => {
    const { quizId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [attemptData, setAttemptData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [mcqs, setMcqs] = useState([]);
    const [showContent, setShowContent] = useState(false);
    const ringRef = useRef(null);

    const fetchResult = async () => {
        setIsLoading(true);
        try {
            const timestamp = new Date().getTime();
            const response = await axios.get(
                `${API_URL}/api/v1/attempts/quiz-attempts/result/${quizId}?t=${timestamp}`,
                { headers: { 'Cache-Control': 'no-cache, no-store, must-revalidate', 'Pragma': 'no-cache', 'Expires': '0' } }
            );
            setAttemptData(response.data.attempt);
        } catch (error) {
            toast.error('Failed to fetch attempt results.');
            navigate('/student/dashboard');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        setAttemptData(null); setMcqs([]); setIsLoading(true);
        fetchResult();
    }, [quizId, navigate, location.key]);

    useEffect(() => {
        const fetchMcqs = async () => {
            if (attemptData?.attemptedQuestions) {
                try {
                    const mcqIds = attemptData.attemptedQuestions.filter(q => q?.question?._id).map(q => q.question._id);
                    const fetched = await Promise.all(mcqIds.map(async id => (await axios.get(`${API_URL}/api/v1/mcqs/single-mcq/${id}`)).data.mcq));
                    setMcqs(fetched);
                } catch { toast.error('Failed to fetch MCQs.'); }
            }
        };
        fetchMcqs();
    }, [attemptData]);

    // Trigger staggered animations
    useEffect(() => {
        if (mcqs.length > 0) {
            setTimeout(() => setShowContent(true), 100);
        }
    }, [mcqs]);

    if (isLoading || !attemptData || !mcqs || mcqs.length === 0) {
        return <StudentLayout title="Results"><div className="rp-loading"><Spin size="large" /></div></StudentLayout>;
    }

    const { attemptedQuestions } = attemptData;
    const totalMcqs = attemptedQuestions.length;
    let correctAnswers = 0, incorrectAnswers = 0, unattemptedMcqs = 0;

    // Calculate time taken from location state or attempt data
    let timeTaken = 0;
    if (location.state?.timeTaken !== undefined) {
        timeTaken = location.state.timeTaken;
    } else if (attemptData.timeTaken) {
        timeTaken = attemptData.timeTaken;
    } else if (attemptData.startTime && attemptData.endTime) {
        const start = new Date(attemptData.startTime).getTime();
        const end = new Date(attemptData.endTime).getTime();
        timeTaken = Math.floor((end - start) / 1000);
    }

    attemptedQuestions.forEach(q => {
        if (!q.question?._id) return;
        if (!q.selectedAnswer) {
            unattemptedMcqs++;
        } else if (q.isCorrect !== undefined && q.isCorrect !== null) {
            if (q.isCorrect) correctAnswers++;
            else incorrectAnswers++;
        } else {
            const mcq = mcqs.find(m => m && String(m._id) === String(q.question._id));
            if (!mcq) { incorrectAnswers++; return; }
            const correct = mcq.options[mcq.answer.charCodeAt(0) - 65];
            if (correct && q.selectedAnswer && correct.trim().toLowerCase() === q.selectedAnswer.trim().toLowerCase()) {
                correctAnswers++;
            } else {
                incorrectAnswers++;
            }
        }
    });

    const percentage = totalMcqs > 0 ? Math.round((correctAnswers / totalMcqs) * 100) : 0;
    const circumference = 2 * Math.PI * 90;
    const strokeOffset = circumference - (circumference * percentage) / 100;

    const formatTime = (s) => `${Math.floor(s / 60)}m ${(s % 60).toString().padStart(2, '0')}s`;

    const getGrade = () => {
        if (percentage >= 90) return { label: 'Outstanding!', sub: 'Exceptional performance', emoji: '🏆', color: '#22c55e', gradient: 'linear-gradient(135deg, #22c55e, #10b981)' };
        if (percentage >= 75) return { label: 'Great Job!', sub: 'Well done on this attempt', emoji: '🎯', color: '#3b82f6', gradient: 'linear-gradient(135deg, #3b82f6, #6366f1)' };
        if (percentage >= 50) return { label: 'Good Effort!', sub: 'Room for improvement', emoji: '💪', color: '#f59e0b', gradient: 'linear-gradient(135deg, #f59e0b, #f97316)' };
        return { label: 'Keep Practicing!', sub: 'Practice makes perfect', emoji: '📚', color: '#f43f5e', gradient: 'linear-gradient(135deg, #f43f5e, #e11d48)' };
    };

    const grade = getGrade();
    const confettiColors = ['#22c55e', '#3b82f6', '#f59e0b', '#f43f5e', '#8b5cf6', '#ec4899'];

    return (
        <StudentLayout title="Results">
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
                            <span className="rp-detail-value">{formatTime(timeTaken)}</span>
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
                    <button className="rp-btn rp-btn--primary" onClick={() => navigate(`/student/quiz-mcqs-answers/${quizId}`, { state: { attemptData, mcqs } })}>
                        <span className="rp-btn-icon">📋</span> Review Answers
                    </button>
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

export default QuizMCQsResult;