import React, { useState, useEffect, useContext, useRef, useCallback } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { AuthContext } from '../../Context/AuthContext';
import { useMuqablaSocket } from '../../Context/MuqablaSocketContext';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import '../../Styles/PageStyles/Muqabla.css';

const API_URL = process.env.REACT_APP_API_URL;

const MuqablaBattle = () => {
    const { battleId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const [auth] = useContext(AuthContext);
    const { socket } = useMuqablaSocket();

    // Battle data from navigation state
    const battleInfo = location.state?.battle;
    const mcqs = location.state?.mcqs || [];
    const isLive = location.state?.isLive || false;

    const [currentQ, setCurrentQ] = useState(0);
    const [playerAnswers, setPlayerAnswers] = useState({});
    const [questionTimes, setQuestionTimes] = useState({});
    const [totalTime, setTotalTime] = useState(0);
    const [qStartTime, setQStartTime] = useState(Date.now());
    const [battleFinished, setBattleFinished] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [showCountdown, setShowCountdown] = useState(true);
    const [countdownNum, setCountdownNum] = useState(3);

    // Opponent progress
    const [opponentProgress, setOpponentProgress] = useState(0);
    const [opponentCorrect, setOpponentCorrect] = useState(0);
    const [opponentDone, setOpponentDone] = useState(false);
    const [waitingForOpponent, setWaitingForOpponent] = useState(false);
    const opponentTimerRef = useRef(null);

    // Per-question timer
    const [qTimeLeft, setQTimeLeft] = useState(battleInfo?.timePerQuestion || 30);
    const qTimerRef = useRef(null);
    const totalTimerRef = useRef(null);
    const battleStartTimeRef = useRef(null);

    // Redirect if no battle data
    useEffect(() => {
        if (!battleInfo || mcqs.length === 0) {
            toast.error('Battle data not found. Returning to lobby.');
            navigate('/student/muqabla');
        }
    }, [battleInfo, mcqs, navigate]);

    // ─── Socket listeners for live battles ───
    useEffect(() => {
        if (!socket || !isLive) return;

        const handleOpponentProgress = (data) => {
            setOpponentProgress(data.totalAnswered);
        };

        const handleOpponentFinished = () => {
            setOpponentDone(true);
        };

        const handleBattleResults = (data) => {
            navigate(`/student/muqabla/result/${data.battleId}`, {
                state: {
                    battleResult: {
                        result: data.result,
                        playerScore: data.playerScore,
                        opponentScore: data.opponentScore,
                        opponentName: data.opponentName,
                        playerCorrect: data.playerCorrect,
                        opponentCorrect: data.opponentCorrect,
                        totalQuestions: data.totalQuestions,
                        battleType: 'live',
                    },
                },
            });
        };

        socket.on('opponent-progress', handleOpponentProgress);
        socket.on('opponent-finished', handleOpponentFinished);
        socket.on('battle-results', handleBattleResults);

        return () => {
            socket.off('opponent-progress', handleOpponentProgress);
            socket.off('opponent-finished', handleOpponentFinished);
            socket.off('battle-results', handleBattleResults);
        };
    }, [socket, isLive, navigate]);

    // Countdown before battle starts
    useEffect(() => {
        if (!showCountdown) return;
        if (countdownNum <= 0) { setShowCountdown(false); return; }
        const t = setTimeout(() => setCountdownNum(prev => prev - 1), 1000);
        return () => clearTimeout(t);
    }, [countdownNum, showCountdown]);

    // Start timers after countdown
    useEffect(() => {
        if (showCountdown || battleFinished || mcqs.length === 0) return;
        battleStartTimeRef.current = Date.now();
        totalTimerRef.current = setInterval(() => setTotalTime(prev => prev + 1), 1000);
        setQTimeLeft(battleInfo?.timePerQuestion || 30);
        setQStartTime(Date.now());
        return () => clearInterval(totalTimerRef.current);
    }, [showCountdown, battleFinished]);

    // Per-question countdown
    useEffect(() => {
        if (showCountdown || battleFinished) return;
        clearInterval(qTimerRef.current);
        setQTimeLeft(battleInfo?.timePerQuestion || 30);
        setQStartTime(Date.now());

        qTimerRef.current = setInterval(() => {
            setQTimeLeft(prev => {
                if (prev <= 1) { clearInterval(qTimerRef.current); handleTimeUp(); return 0; }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(qTimerRef.current);
    }, [currentQ, showCountdown, battleFinished]);

    // Simulate opponent progress — ONLY for solo (bot) battles
    useEffect(() => {
        if (showCountdown || battleFinished || mcqs.length === 0 || isLive) return;

        opponentTimerRef.current = setInterval(() => {
            setOpponentProgress(prev => {
                if (prev >= mcqs.length) { clearInterval(opponentTimerRef.current); return mcqs.length; }
                if (Math.random() > 0.7) {
                    const isCorrect = Math.random() * 100 < (battleInfo?.opponentAccuracy || 75);
                    if (isCorrect) setOpponentCorrect(c => c + 1);
                    return prev + 1;
                }
                return prev;
            });
        }, 1500);

        return () => clearInterval(opponentTimerRef.current);
    }, [showCountdown, battleFinished, mcqs.length, isLive]);

    const handleTimeUp = useCallback(() => {
        if (currentQ < mcqs.length - 1) setCurrentQ(prev => prev + 1);
        else finishBattle();
    }, [currentQ, mcqs.length]);

    const handleAnswer = (optionText) => {
        if (battleFinished || playerAnswers[mcqs[currentQ]._id]) return;

        const timeTaken = Math.round((Date.now() - qStartTime) / 1000);
        const answeredCount = Object.keys(playerAnswers).length + 1;

        setPlayerAnswers(prev => ({ ...prev, [mcqs[currentQ]._id]: optionText }));
        setQuestionTimes(prev => ({ ...prev, [mcqs[currentQ]._id]: timeTaken }));

        // Emit progress to opponent (live battles)
        if (isLive && socket) {
            socket.emit('battle-answer', {
                battleId,
                questionIndex: currentQ,
                totalAnswered: answeredCount,
            });
        }

        setTimeout(() => {
            if (currentQ < mcqs.length - 1) setCurrentQ(prev => prev + 1);
            else finishBattle();
        }, 400);
    };

    const finishBattle = async () => {
        if (battleFinished || submitting) return;
        setBattleFinished(true);
        setSubmitting(true);
        clearInterval(totalTimerRef.current);
        clearInterval(qTimerRef.current);
        clearInterval(opponentTimerRef.current);

        // Calculate elapsed time from ref (avoids stale closure issue with state)
        const elapsedTime = battleStartTimeRef.current ? Math.round((Date.now() - battleStartTimeRef.current) / 1000) : totalTime;

        const answers = mcqs.map(mcq => ({
            mcq: mcq._id,
            selectedAnswer: playerAnswers[mcq._id] || null,
            timeTaken: questionTimes[mcq._id] || 0,
        }));

        if (isLive && socket) {
            // Live battle — emit completion via socket, wait for results
            setWaitingForOpponent(true);
            socket.emit('battle-complete', {
                battleId,
                playerAnswers: answers,
                playerTotalTime: elapsedTime,
            }, (res) => {
                setSubmitting(false);
                // Results will come via 'battle-results' event
            });
        } else {
            // Solo battle — use REST API
            try {
                const { data } = await axios.put(`${API_URL}/api/v1/muqabla/finish/${battleId}`, {
                    playerAnswers: answers,
                    playerTotalTime: elapsedTime,
                });

                if (data.success) {
                    setTimeout(() => {
                        navigate(`/student/muqabla/result/${battleId}`, {
                            state: { battleResult: data.battle },
                        });
                    }, 500);
                }
            } catch (err) {
                console.error('Error finishing battle:', err);
                toast.error('Failed to submit battle results.');
                navigate('/student/muqabla');
            } finally {
                setSubmitting(false);
            }
        }
    };

    const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

    if (!battleInfo || mcqs.length === 0) return null;

    const currentMcq = mcqs[currentQ];
    const answeredCount = Object.keys(playerAnswers).length;
    const progressPct = (answeredCount / mcqs.length) * 100;
    const oppProgressPct = (opponentProgress / mcqs.length) * 100;
    const qTimePct = (qTimeLeft / (battleInfo?.timePerQuestion || 30)) * 100;

    return (
        <div className="muq-battle-page">
            {/* Countdown Overlay */}
            {showCountdown && (
                <div className="muq-countdown-overlay">
                    <div className="muq-countdown-content">
                        <div className="muq-countdown-vs">⚔️</div>
                        <div className="muq-countdown-text">
                            {countdownNum > 0 ? (
                                <span className="muq-countdown-num">{countdownNum}</span>
                            ) : (
                                <span className="muq-countdown-go">GO!</span>
                            )}
                        </div>
                        <p className="muq-countdown-mode">{battleInfo.mode?.toUpperCase()} {isLive ? 'LIVE' : ''} BATTLE</p>
                    </div>
                </div>
            )}

            {/* Top Bar */}
            <div className="muq-battle-topbar">
                <div className="muq-battle-player-bar">
                    <div className="muq-battle-mini-avatar">
                        {auth?.user?.photo ? (
                            <img src={auth.user.photo} alt="You" />
                        ) : (
                            <span>{auth?.user?.name?.[0] || '?'}</span>
                        )}
                    </div>
                    <span className="muq-battle-player-name">{auth?.user?.name?.split(' ')[0] || 'You'}</span>
                    <div className="muq-battle-progress-bar">
                        <div className="muq-battle-progress-fill muq-fill-player" style={{ width: `${progressPct}%` }}></div>
                    </div>
                    <span className="muq-battle-answered">{answeredCount}/{mcqs.length}</span>
                </div>

                <div className="muq-battle-timer-center">
                    <div className={`muq-battle-timer ${qTimeLeft <= 5 ? 'muq-timer-critical' : ''}`}>
                        {qTimeLeft}s
                    </div>
                    <div className="muq-battle-total-time">{formatTime(totalTime)}</div>
                </div>

                <div className="muq-battle-player-bar muq-battle-opp-bar">
                    <span className="muq-battle-answered">{opponentProgress}/{mcqs.length}</span>
                    <div className="muq-battle-progress-bar">
                        <div className="muq-battle-progress-fill muq-fill-opponent" style={{ width: `${oppProgressPct}%` }}></div>
                    </div>
                    <span className="muq-battle-player-name">{battleInfo.opponentName || 'Opponent'}</span>
                    <div className="muq-battle-mini-avatar muq-opp-avatar">
                        <span>{isLive ? '👤' : '🤖'}</span>
                    </div>
                </div>
            </div>

            {/* Question Timer Bar */}
            <div className="muq-q-timer-bar">
                <div className={`muq-q-timer-fill ${qTimeLeft <= 5 ? 'muq-q-timer-danger' : ''}`} style={{ width: `${qTimePct}%` }}></div>
            </div>

            {/* Question Area */}
            {!battleFinished && currentMcq && (
                <div className="muq-battle-question-area">
                    <div className="muq-battle-q-number">
                        Question {currentQ + 1} of {mcqs.length}
                    </div>

                    <div className="muq-battle-q-text">
                        {currentMcq.questionText && <p>{currentMcq.questionText}</p>}
                        {currentMcq.questionImage && (
                            <img src={`${API_URL}${currentMcq.questionImage}`} alt="Question" className="muq-battle-q-img" />
                        )}
                    </div>

                    <div className="muq-battle-options">
                        {currentMcq.options.map((opt, i) => {
                            const letter = String.fromCharCode(65 + i);
                            const isSelected = playerAnswers[currentMcq._id] === opt;
                            return (
                                <button
                                    key={i}
                                    className={`muq-battle-option ${isSelected ? 'muq-option-selected' : ''}`}
                                    onClick={() => handleAnswer(opt)}
                                    disabled={!!playerAnswers[currentMcq._id]}
                                >
                                    <span className="muq-option-letter">{letter}</span>
                                    <span className="muq-option-text">{opt}</span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="muq-battle-nav">
                        <button className="muq-battle-skip" onClick={() => {
                            if (currentQ < mcqs.length - 1) setCurrentQ(prev => prev + 1);
                            else finishBattle();
                        }}>
                            {currentQ < mcqs.length - 1 ? 'Skip →' : 'Finish Battle'}
                        </button>
                    </div>
                </div>
            )}

            {/* Submitting / Waiting state */}
            {battleFinished && (
                <div className="muq-battle-submitting">
                    <div className="muq-battle-submitting-icon">⚔️</div>
                    {waitingForOpponent && !opponentDone ? (
                        <>
                            <h3>Waiting for Opponent...</h3>
                            <p>Your answers are locked in. Waiting for your opponent to finish.</p>
                        </>
                    ) : (
                        <>
                            <h3>Calculating Results...</h3>
                            <p>Comparing your answers with your opponent</p>
                        </>
                    )}
                </div>
            )}
        </div>
    );
};

export default MuqablaBattle;
