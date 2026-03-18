import React, { useState, useEffect, useContext } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { AuthContext } from '../../Context/AuthContext';
import StudentLayout from '../../Components/StudentLayout';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Spin } from 'antd';
import '../../Styles/PageStyles/Muqabla.css';

const API_URL = process.env.REACT_APP_API_URL;

const MuqablaResult = () => {
    const { battleId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const [auth] = useContext(AuthContext);

    const [battle, setBattle] = useState(location.state?.battleResult || null);
    const [fullBattle, setFullBattle] = useState(null);
    const [loading, setLoading] = useState(!battle);
    const [showContent, setShowContent] = useState(false);
    const [showReview, setShowReview] = useState(false);
    const [reviewIndex, setReviewIndex] = useState(0);

    // Fetch full battle data
    useEffect(() => {
        const fetchResult = async () => {
            try {
                const { data } = await axios.get(`${API_URL}/api/v1/muqabla/result/${battleId}`);
                if (data.success) {
                    setFullBattle(data.battle);
                    if (!battle) {
                        setBattle({
                            _id: data.battle._id,
                            result: data.battle.result,
                            playerScore: data.battle.playerScore,
                            opponentScore: data.battle.opponentScore,
                            opponentName: data.battle.opponentName,
                            playerTotalTime: data.battle.playerTotalTime,
                            opponentTotalTime: data.battle.opponentTotalTime,
                            totalQuestions: data.battle.mcqs?.length || 0,
                            playerCorrect: data.battle.playerAnswers?.filter(a => a.isCorrect).length || 0,
                            opponentCorrect: data.battle.opponentAnswers?.filter(a => a.isCorrect).length || 0,
                        });
                    }
                }
            } catch (err) {
                console.error('Error fetching battle result:', err);
                toast.error('Failed to load battle results.');
            } finally {
                setLoading(false);
            }
        };
        fetchResult();
    }, [battleId]);

    useEffect(() => {
        if (battle) setTimeout(() => setShowContent(true), 200);
    }, [battle]);

    const formatTime = (s) => {
        if (!s) return '0:00';
        return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    };

    if (loading) {
        return (
            <StudentLayout title="Battle Result">
                <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><Spin size="large" /></div>
            </StudentLayout>
        );
    }

    if (!battle) {
        return (
            <StudentLayout title="Battle Result">
                <div style={{ textAlign: 'center', padding: '4rem', color: '#64748b' }}>
                    <h3>Battle not found</h3>
                    <button className="muq-cta-btn muq-cta-btn--primary" onClick={() => navigate('/student/muqabla')} style={{ marginTop: '1rem', cursor: 'pointer', opacity: 1 }}>
                        Back to Lobby
                    </button>
                </div>
            </StudentLayout>
        );
    }

    const isWin = battle.result === 'win';
    const isLoss = battle.result === 'loss';
    const isDraw = battle.result === 'draw';
    const totalQ = battle.totalQuestions || 0;
    const playerPct = totalQ > 0 ? Math.round((battle.playerCorrect / totalQ) * 100) : 0;
    const opponentPct = totalQ > 0 ? Math.round((battle.opponentCorrect / totalQ) * 100) : 0;

    // Build review data from fullBattle
    const reviewData = fullBattle?.mcqs?.map((mcq, idx) => {
        const playerAns = fullBattle.playerAnswers?.find(a => (a.mcq?._id || a.mcq)?.toString() === mcq._id?.toString());
        const correctIdx = mcq.answer ? mcq.answer.charCodeAt(0) - 65 : -1;
        const correctAnswer = correctIdx >= 0 && correctIdx < mcq.options.length ? mcq.options[correctIdx] : null;

        return {
            index: idx + 1,
            questionText: mcq.questionText,
            questionImage: mcq.questionImage,
            options: mcq.options,
            correctAnswer,
            correctLetter: mcq.answer,
            selectedAnswer: playerAns?.selectedAnswer || null,
            isCorrect: playerAns?.isCorrect || false,
            timeTaken: playerAns?.timeTaken || 0,
            skipped: !playerAns?.selectedAnswer,
        };
    }) || [];

    const currentReview = reviewData[reviewIndex];

    return (
        <StudentLayout title="Battle Result">
            <div className={`muq-result-page ${showContent ? 'muq-visible' : ''}`}>

                {/* Result Banner */}
                <div className={`muq-result-banner muq-result-${battle.result}`}>
                    <div className="muq-result-banner-orb"></div>
                    <div className="muq-result-emoji">
                        {isWin ? '🏆' : isLoss ? '💔' : '🤝'}
                    </div>
                    <h1 className="muq-result-title">
                        {isWin ? 'Victory!' : isLoss ? 'Defeat' : 'Draw!'}
                    </h1>
                    <p className="muq-result-subtitle">
                        {isWin ? 'You crushed it! Great battle!' : isLoss ? 'Better luck next time!' : 'What a close match!'}
                    </p>
                </div>

                {/* Score Comparison */}
                <div className="muq-result-scores">
                    <div className="muq-result-player">
                        <div className="muq-result-avatar">
                            {auth?.user?.photo ? (
                                <img src={auth.user.photo} alt="You" />
                            ) : (
                                <span>{auth?.user?.name?.[0] || '?'}</span>
                            )}
                        </div>
                        <div className="muq-result-name">{auth?.user?.name?.split(' ')[0] || 'You'}</div>
                        <div className={`muq-result-score ${isWin ? 'muq-score-winner' : ''}`}>{battle.playerScore}</div>
                        <div className="muq-result-pts">correct</div>
                    </div>

                    <div className="muq-result-vs">VS</div>

                    <div className="muq-result-player">
                        <div className="muq-result-avatar muq-result-opp-avatar">
                            <span>🤖</span>
                        </div>
                        <div className="muq-result-name">{battle.opponentName || 'Opponent'}</div>
                        <div className={`muq-result-score ${isLoss ? 'muq-score-winner' : ''}`}>{battle.opponentScore}</div>
                        <div className="muq-result-pts">correct</div>
                    </div>
                </div>

                {/* Stats Comparison */}
                <div className="muq-result-stats">
                    <div className="muq-result-stat-row">
                        <span className="muq-stat-left">{battle.playerCorrect}/{totalQ}</span>
                        <span className="muq-stat-center">Correct Answers</span>
                        <span className="muq-stat-right">{battle.opponentCorrect}/{totalQ}</span>
                    </div>
                    <div className="muq-result-stat-row">
                        <span className="muq-stat-left">{playerPct}%</span>
                        <span className="muq-stat-center">Accuracy</span>
                        <span className="muq-stat-right">{opponentPct}%</span>
                    </div>
                    <div className="muq-result-stat-row">
                        <span className="muq-stat-left">{formatTime(battle.playerTotalTime)}</span>
                        <span className="muq-stat-center">Time Taken</span>
                        <span className="muq-stat-right">{formatTime(battle.opponentTotalTime)}</span>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="muq-result-actions">
                    <button className="muq-result-btn muq-result-btn--primary" onClick={() => navigate('/student/muqabla')}>
                        ⚔️ Play Again
                    </button>
                    <button className="muq-result-btn muq-result-btn--secondary" onClick={() => { setShowReview(!showReview); setReviewIndex(0); }}>
                        {showReview ? '🔼 Hide Answers' : '📋 Review Answers'}
                    </button>
                </div>

                {/* Answer Review — One at a time */}
                {showReview && currentReview && (
                    <div className="muq-review-section">
                        <h3 className="muq-section-title"><span>📋</span> Answer Review</h3>
                        <div className="muq-review-summary">
                            <span className="muq-review-correct">✅ {reviewData.filter(r => r.isCorrect).length} Correct</span>
                            <span className="muq-review-wrong">❌ {reviewData.filter(r => !r.isCorrect && !r.skipped).length} Wrong</span>
                            <span className="muq-review-skipped">⏭️ {reviewData.filter(r => r.skipped).length} Skipped</span>
                        </div>

                        {/* Single question card */}
                        <div className={`muq-review-card ${currentReview.isCorrect ? 'muq-review-correct-card' : currentReview.skipped ? 'muq-review-skipped-card' : 'muq-review-wrong-card'}`}>
                            <div className="muq-review-header">
                                <span className="muq-review-q-num">Q{currentReview.index}</span>
                                <span className={`muq-review-badge ${currentReview.isCorrect ? 'correct' : currentReview.skipped ? 'skipped' : 'wrong'}`}>
                                    {currentReview.isCorrect ? '✅ Correct' : currentReview.skipped ? '⏭️ Skipped' : '❌ Wrong'}
                                </span>
                                {currentReview.timeTaken > 0 && <span className="muq-review-time">⏱ {currentReview.timeTaken}s</span>}
                            </div>

                            <div className="muq-review-q-text">
                                {currentReview.questionText && <p>{currentReview.questionText}</p>}
                                {currentReview.questionImage && (
                                    <img src={`${API_URL}${currentReview.questionImage}`} alt="Question" className="muq-review-q-img" />
                                )}
                            </div>

                            <div className="muq-review-options">
                                {currentReview.options.map((opt, i) => {
                                    const letter = String.fromCharCode(65 + i);
                                    const isCorrectOpt = letter === currentReview.correctLetter;
                                    const isSelectedOpt = opt && currentReview.selectedAnswer && opt.trim().toLowerCase() === currentReview.selectedAnswer.trim().toLowerCase();
                                    let optClass = 'muq-review-option';
                                    if (isCorrectOpt) optClass += ' muq-opt-correct';
                                    if (isSelectedOpt && !currentReview.isCorrect) optClass += ' muq-opt-wrong';

                                    return (
                                        <div className={optClass} key={i}>
                                            <span className="muq-review-opt-letter">{letter}</span>
                                            <span className="muq-review-opt-text">{opt}</span>
                                            {isCorrectOpt && <span className="muq-review-opt-icon">✅</span>}
                                            {isSelectedOpt && !currentReview.isCorrect && <span className="muq-review-opt-icon">❌</span>}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Navigation */}
                        <div className="muq-review-nav">
                            <button className="muq-review-nav-btn" onClick={() => setReviewIndex(prev => prev - 1)} disabled={reviewIndex === 0}>
                                ← Previous
                            </button>
                            <span className="muq-review-counter">{reviewIndex + 1} / {reviewData.length}</span>
                            <button className="muq-review-nav-btn" onClick={() => setReviewIndex(prev => prev + 1)} disabled={reviewIndex >= reviewData.length - 1}>
                                Next →
                            </button>
                        </div>

                        {/* Dot indicators */}
                        <div className="muq-review-dots">
                            {reviewData.map((q, i) => (
                                <button
                                    key={i}
                                    className={`muq-review-dot ${i === reviewIndex ? 'active' : ''} ${q.isCorrect ? 'dot-correct' : q.skipped ? 'dot-skipped' : 'dot-wrong'}`}
                                    onClick={() => setReviewIndex(i)}
                                    title={`Q${i + 1}`}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </StudentLayout>
    );
};

export default MuqablaResult;
