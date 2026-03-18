import React, { useState, useEffect, useContext, useCallback } from 'react';
import StudentLayout from '../../Components/StudentLayout';
import { useParams, useNavigate, NavLink } from 'react-router-dom';
import axios from "axios";
import { toast } from 'react-hot-toast';
import '../../Styles/PageStyles/CategoryPage.css';
import { AuthContext } from "../../Context/AuthContext";
import { FaArrowLeft, FaHeart, FaRegHeart, FaFlag, FaRegFlag, FaTimes, FaLightbulb, FaCog, FaExclamationTriangle, FaChevronLeft, FaChevronRight, FaAngleDoubleLeft, FaAngleDoubleRight, FaThLarge } from "react-icons/fa";
import { loadAllMCQsInBatches } from '../../utils/mcqBatchLoader';
const API_URL = process.env.REACT_APP_API_URL;

const TopicMCQs = () => {
    const { slug } = useParams();
    const navigate = useNavigate();
    const [topic, setTopic] = useState(null);
    const [mcqs, setMcqs] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showNoMCQs, setShowNoMCQs] = useState(false);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [studentAnswers, setStudentAnswers] = useState({});
    const [timer, setTimer] = useState(0);
    const [isTimerRunning, setIsTimerRunning] = useState(true);
    const [isTimerPaused, setIsTimerPaused] = useState(false);
    const [startTime, setStartTime] = useState(null);
    const [auth] = useContext(AuthContext);
    const [attempted, setAttempted] = useState(false);
    const [attemptId, setAttemptId] = useState(null);
    const [canContinue, setCanContinue] = useState(false);
    const [savedAttemptData, setSavedAttemptData] = useState(null);
    const [results, setResults] = useState(null);
    const [loadingProgress, setLoadingProgress] = useState({ current: 0, total: 0 });
    const [isLoadingBatch, setIsLoadingBatch] = useState(false);

    // Enhanced MCQ Features
    const [flaggedQuestions, setFlaggedQuestions] = useState(new Set());
    const [favoriteQuestions, setFavoriteQuestions] = useState(new Set());
    const [eliminatedOptions, setEliminatedOptions] = useState({});
    const [eliminationMode, setEliminationMode] = useState(false);
    const [viewedQuestions, setViewedQuestions] = useState(new Set([0]));
    const [showNavigator, setShowNavigator] = useState(false);
    const [filterStatus, setFilterStatus] = useState('all');
    const [restoredFromLocal, setRestoredFromLocal] = useState(false);
    const [pendingSession, setPendingSession] = useState(null);
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [showInstructions, setShowInstructions] = useState(true);

    // --- Network Status Handling ---
    useEffect(() => {
        const handleOnline = () => {
            setIsOnline(true);
            if (isTimerPaused && !attempted) {
                setIsTimerPaused(false);
                setIsTimerRunning(true);
                toast.success('Back online. Session resumed.');
            }
        };
        const handleOffline = () => {
            setIsOnline(false);
            if (!attempted) {
                setIsTimerPaused(true);
                setIsTimerRunning(false);
                toast.error('Offline: Session paused. Timer stopped.');
            }
        };
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, [isTimerPaused, attempted]);

    // === SESSION PERSISTENCE ===
    const LOCAL_KEY = `medix_session_${slug}`;

    // Save session to localStorage on every meaningful change
    useEffect(() => {
        if (!slug || mcqs.length === 0 || attempted) return;
        const session = {
            studentAnswers,
            timer,
            currentQuestionIndex,
            startTime: startTime?.toISOString(),
            flaggedQuestions: [...flaggedQuestions],
            viewedQuestions: [...viewedQuestions],
            eliminatedOptions: Object.fromEntries(
                Object.entries(eliminatedOptions).map(([k, v]) => [k, [...v]])
            ),
            savedAt: Date.now(),
        };
        try { localStorage.setItem(LOCAL_KEY, JSON.stringify(session)); } catch (e) { }
    }, [studentAnswers, timer, currentQuestionIndex, flaggedQuestions, viewedQuestions, eliminatedOptions, attempted]);

    // Check for saved session from localStorage (runs once after MCQs load)
    useEffect(() => {
        if (restoredFromLocal || mcqs.length === 0) return;
        try {
            const raw = localStorage.getItem(LOCAL_KEY);
            if (!raw) { setRestoredFromLocal(true); return; }
            const session = JSON.parse(raw);
            // Only restore if saved within last 24 hours
            if (Date.now() - session.savedAt > 24 * 60 * 60 * 1000) {
                localStorage.removeItem(LOCAL_KEY);
                setRestoredFromLocal(true);
                return;
            }
            const hasAnswers = Object.keys(session.studentAnswers || {}).some(k => session.studentAnswers[k]);
            if (hasAnswers || session.currentQuestionIndex > 0) {
                // Show prompt instead of auto-restoring
                setPendingSession(session);
            }
        } catch (e) { console.error('Session check error:', e); }
        setRestoredFromLocal(true);
    }, [mcqs]);

    // Called when student chooses "Continue" on the prompt
    const handleContinueSession = () => {
        if (!pendingSession) return;
        const session = pendingSession;
        setStudentAnswers(session.studentAnswers || {});
        setTimer(session.timer || 0);
        setCurrentQuestionIndex(session.currentQuestionIndex || 0);
        if (session.startTime) setStartTime(new Date(session.startTime));
        if (session.flaggedQuestions) setFlaggedQuestions(new Set(session.flaggedQuestions));
        if (session.viewedQuestions) setViewedQuestions(new Set(session.viewedQuestions));
        if (session.eliminatedOptions) {
            const restored = {};
            Object.entries(session.eliminatedOptions).forEach(([k, v]) => {
                restored[k] = new Set(v);
            });
            setEliminatedOptions(restored);
        }
        setAttempted(false);
        setCanContinue(false);
        setIsTimerRunning(true);
        setIsTimerPaused(false);
        setPendingSession(null);
    };

    // Called when student chooses "Restart" on the prompt
    const handleRestartSession = () => {
        try { localStorage.removeItem(LOCAL_KEY); } catch (e) { }
        setStudentAnswers({});
        setTimer(0);
        setCurrentQuestionIndex(0);
        setStartTime(new Date());
        setIsTimerRunning(true);
        setIsTimerPaused(false);
        setAttempted(false);
        setCanContinue(false);
        setPendingSession(null);
    };

    // Warn on page close / navigation away
    useEffect(() => {
        if (attempted || mcqs.length === 0) return;
        const handleBeforeUnload = (e) => {
            const hasProgress = Object.keys(studentAnswers).some(k => studentAnswers[k]);
            if (hasProgress) {
                e.preventDefault();
                e.returnValue = 'You have unsaved progress. Your session is auto-saved and you can continue later.';
            }
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [studentAnswers, attempted, mcqs]);


    const fetchResult = async () => {
        setIsLoading(true);
        try {
            const timestamp = new Date().getTime();
            const response = await axios.get(
                `${API_URL}/api/v1/attempts/result/${slug}`,
                {
                    headers: {
                        'Cache-Control': 'no-cache, no-store, must-revalidate',
                        'Pragma': 'no-cache',
                        'Expires': '0',
                    },
                    params: { userId: auth?.user?._id } // Ensure userId is sent
                }
            );
            setResults(response.data.attempt);
        } catch (error) {
            console.error("Error fetching results:", error);
            toast.error('Failed to fetch attempt results.');
            navigate('/student/dashboard');
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoBack = () => {
        navigate(-1);
    };

    useEffect(() => {
        const fetchAttemptStatus = async () => {
            if (auth?.user?._id) {
                try {
                    const response = await axios.get(`${API_URL}/api/v1/attempts/check-attempted/${slug}`, {
                        params: { userId: auth.user._id }
                    });
                    if (response.data.attempted) {
                        setAttempted(true);
                        setAttemptId(response.data.attemptId);
                        fetchResult(); // Fetch attempt details if already attempted
                    }
                } catch (error) {
                    console.error('Error checking attempt status:', error);
                }
            }
        };

        fetchAttemptStatus();
    }, [slug, auth?.user?._id]);

    useEffect(() => {
        setStartTime(new Date());
        const fetchTopicAndMcqs = async () => {
            setIsLoadingBatch(true);
            try {
                const topicResponse = await axios.get(`${API_URL}/api/v1/topic/single-topic/${slug}`);
                const topicData = topicResponse.data.topic;
                setTopic(topicData);

                if (topicData.mcqs && topicData.mcqs.length > 0) {
                    // ✅ Use batch loader for optimized MCQ fetching
                    const allMcqs = await loadAllMCQsInBatches(
                        { ids: topicData.mcqs },
                        (current, total) => {
                            setLoadingProgress({ current, total });
                        }
                    );
                    setMcqs(allMcqs);
                }
            } catch (error) {
                toast.error("Failed to fetch topic or MCQs.");
                console.error('Error fetching topic or MCQs:', error);
            } finally {
                setIsLoading(false);
                setIsLoadingBatch(false);
            }
        };

        fetchTopicAndMcqs();
    }, [slug]);

    // Load saved question states when MCQs load
    useEffect(() => {
        const loadSavedStates = async () => {
            if (!mcqs.length || !auth?.user?._id) return;
            try {
                const mcqIds = mcqs.map(m => m._id);
                const { data } = await axios.post(`${API_URL}/api/v1/saved-questions/check-bulk`, {
                    userId: auth.user._id,
                    mcqIds
                });
                if (data.success && data.savedIds) {
                    const savedSet = new Set();
                    mcqs.forEach((mcq, idx) => {
                        if (data.savedIds.includes(mcq._id)) savedSet.add(idx);
                    });
                    setFavoriteQuestions(savedSet);
                }
            } catch (err) {
                console.error('Load saved states error:', err);
            }
        };
        loadSavedStates();
    }, [mcqs, auth?.user?._id]);

    useEffect(() => {
        if (topic && mcqs.length === 0 && !isLoading) {
            const timeoutId = setTimeout(() => {
                setShowNoMCQs(true);
            }, 10000);
            return () => clearTimeout(timeoutId);
        } else {
            setShowNoMCQs(false);
        }
    }, [topic, mcqs, isLoading]);

    useEffect(() => {
        let interval;
        if (isTimerRunning && !isTimerPaused && isOnline && !showInstructions) {
            interval = setInterval(() => {
                setTimer((prevTimer) => prevTimer + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isTimerRunning, isTimerPaused, isOnline, showInstructions]);

    const handleAnswerSelection = (option) => {
        setStudentAnswers({
            ...studentAnswers,
            [currentQuestionIndex]: option,
        });
    };

    const handleNextQuestion = () => {
        if (currentQuestionIndex < mcqs.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        }
    };

    const handlePreviousQuestion = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(currentQuestionIndex - 1);
        }
    };


    const handleFinish = async () => {
        setIsTimerRunning(false);

        const endTime = new Date();
        const timeTaken = Math.floor((endTime - startTime) / 1000) + (savedAttemptData?.timer || 0); // Add previous time

        // let correctAnswers = 0;
        // let incorrectAnswers = 0;
        // let unattemptedMcqs = 0;

        // // Map to capture attempted questions
        // const attemptedQuestions = mcqs.map((mcq, index) => {
        //     return {
        //         question: mcq._id,
        //         selectedAnswer: studentAnswers[index] || null,
        //     };
        // });

        // // Process each attempted question
        // attemptedQuestions.forEach((q, index) => {
        //     const currentMcq = mcqs.find(mcq => mcq && mcq._id === q.question);

        //     if (!currentMcq) return; 

        //     const correctAnswerIndex = currentMcq.answer; 
        //     const correctAnswer = currentMcq.options[correctAnswerIndex.charCodeAt(0) - 65]; 

        //     if (!q.selectedAnswer) {
        //         unattemptedMcqs++;
        //     } else {
        //         if (q.selectedAnswer === correctAnswer) {
        //             correctAnswers++;
        //         } else {
        //             incorrectAnswers++;
        //         }
        //     }
        // });
        // const score = correctAnswers; 

        let score = 0;
        const attemptedQuestions = mcqs.map((mcq, index) => {
            const selectedText = studentAnswers[index] || null;
            let isCorrect = false;

            if (selectedText) {
                let selectedOptionLetter = null;
                mcq.options.forEach((text, i) => {
                    if (text.trim().toLowerCase() === selectedText.trim().toLowerCase()) {
                        selectedOptionLetter = String.fromCharCode(65 + i);
                    }
                });
                isCorrect = selectedOptionLetter === mcq.answer;
                if (isCorrect) score++;
            }

            return {
                question: mcq._id,
                selectedAnswer: selectedText,
                isCorrect,
            };
        });

        try {
            if (!auth?.user?._id) {
                toast.error('You must be logged in to save your attempt.');
                navigate("/");
                return;
            }

            const user = auth.user._id;
            let response;

            // Check if the attempt already exists
            if (attemptId) {
                response = await axios.put(`${API_URL}/api/v1/attempts/update/${attemptId}`, {
                    attemptedQuestions,
                    startTime: savedAttemptData?.startTime || startTime, // Use original start time if available
                    endTime,
                    score,
                    timeTaken,
                });
            } else {
                response = await axios.post(`${API_URL}/api/v1/attempts/save`, {
                    user,
                    topic: topic._id,
                    attemptedQuestions,
                    startTime,
                    endTime,
                    score,
                    timeTaken,
                });
            }

            if (response.status === 200 || response.status === 201) {
                // Clear saved session on successful finish
                try { localStorage.removeItem(LOCAL_KEY); } catch (e) { }
                setTimeout(() => {
                    navigate(`/student/topic-mcqs-result/${slug}`, {
                        state: { mcqs, studentAnswers, timer: timeTaken, score, timeTaken }
                    });
                }, 500);
            } else {
                console.error("Backend returned an error:", response);
                toast.error('Failed to save preparation attempt.');
            }

        } catch (error) {
            console.error("Error during attempt save/update:", error);
            toast.error('Failed to save preparation attempt.');
        }
    };

    const buildStudentAnswers = (attemptedQuestions) => {
        const answers = {};
        attemptedQuestions.forEach((item, index) => {
            answers[index] = item.selectedAnswer;
        });
        return answers;
    };

    const findFirstUnattemptedIndex = (mcqs, studentAnswers) => {
        for (let i = 0; i < mcqs.length; i++) {
            if (!studentAnswers.hasOwnProperty(i) || studentAnswers[i] === null || studentAnswers[i] === undefined) {
                return i;
            }
        }
        return mcqs.length > 0 ? mcqs.length - 1 : 0;
    };

    useEffect(() => {
        if (results && results.attemptedQuestions && mcqs.length > 0) {
            const savedAnswers = buildStudentAnswers(results.attemptedQuestions);
            const totalAttempted = Object.keys(savedAnswers).filter(key => savedAnswers[key] !== null && savedAnswers[key] !== undefined).length;
            if (totalAttempted < mcqs.length) {
                setCanContinue(true);
                setSavedAttemptData({
                    studentAnswers: savedAnswers,
                    timer: results.timeTaken || 0,
                    startTime: results.startTime,
                    currentQuestionIndex: findFirstUnattemptedIndex(mcqs, savedAnswers),
                });
                setStudentAnswers(savedAnswers);
                setTimer(results.timeTaken || 0);
                setCurrentQuestionIndex(findFirstUnattemptedIndex(mcqs, savedAnswers));
            } else {
                setCanContinue(false);
            }
        } else {
            setCanContinue(false);
        }
    }, [results, mcqs]);

    const handlePauseResumeTimer = () => {
        setIsTimerPaused(prevState => !prevState);
    };

    // Enhanced MCQ Helper Functions
    const toggleFlag = (index) => {
        setFlaggedQuestions(prev => {
            const newSet = new Set(prev);
            if (newSet.has(index)) {
                newSet.delete(index);
            } else {
                newSet.add(index);
            }
            return newSet;
        });
    };

    const toggleFavorite = async (index) => {
        const mcq = mcqs[index];
        if (!mcq || !auth?.user?._id) return;
        try {
            const { data } = await axios.post(`${API_URL}/api/v1/saved-questions/toggle`, {
                userId: auth.user._id,
                mcqId: mcq._id
            });
            setFavoriteQuestions(prev => {
                const newSet = new Set(prev);
                if (data.saved) newSet.add(index);
                else newSet.delete(index);
                return newSet;
            });
        } catch (err) {
            console.error('Save toggle error:', err);
        }
    };

    const toggleEliminateOption = (questionIndex, optionIndex) => {
        if (!eliminationMode) return;
        setEliminatedOptions(prev => {
            const questionEliminations = prev[questionIndex] || new Set();
            const newSet = new Set(questionEliminations);
            if (newSet.has(optionIndex)) {
                newSet.delete(optionIndex);
            } else {
                newSet.add(optionIndex);
            }
            return { ...prev, [questionIndex]: newSet };
        });
    };

    const getQuestionStateClass = (index) => {
        let classes = [];
        if (index === currentQuestionIndex) classes.push('current');
        if (studentAnswers.hasOwnProperty(index) && studentAnswers[index]) classes.push('attempted');
        else if (viewedQuestions.has(index) && index !== currentQuestionIndex) classes.push('skipped');
        if (flaggedQuestions.has(index)) classes.push('flagged');
        return classes.join(' ');
    };

    const jumpToQuestion = (index) => {
        setCurrentQuestionIndex(index);
        setViewedQuestions(prev => new Set(prev).add(index));
    };

    // Keyboard Navigation
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (isTimerPaused) return;
            if (e.key === 'ArrowRight' && currentQuestionIndex < mcqs.length - 1) {
                handleNextQuestion();
            } else if (e.key === 'ArrowLeft' && currentQuestionIndex > 0) {
                handlePreviousQuestion();
            } else if (['1', '2', '3', '4'].includes(e.key)) {
                const optionIndex = parseInt(e.key) - 1;
                const currentMcq = mcqs[currentQuestionIndex];
                if (currentMcq && currentMcq.options[optionIndex]) {
                    handleAnswerSelection(currentMcq.options[optionIndex]);
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [currentQuestionIndex, mcqs, isTimerPaused]);

    // Track viewed questions
    useEffect(() => {
        setViewedQuestions(prev => new Set(prev).add(currentQuestionIndex));
    }, [currentQuestionIndex]);

    const renderQuestionContent = (mcq) => {
        if (mcq.questionImage) {
            return <img src={mcq.questionImage} alt="Question" className="img-fluid mb-2" style={{ maxWidth: '400px' }} />;
        }
        return <p className="question-text-enhanced">{mcq.questionText}</p>;
    };

    if (isLoadingBatch || isLoading) {
        const pct = loadingProgress.total > 0
            ? Math.round((loadingProgress.current / loadingProgress.total) * 100)
            : 0;
        return (
            <div className="mcq-loading-screen">
                <div className="mcq-loading-card">
                    <div className="mcq-loading-ring">
                        <svg viewBox="0 0 100 100">
                            <circle className="mcq-loading-ring-bg" cx="50" cy="50" r="42" />
                            {isLoadingBatch && loadingProgress.total > 0 && (
                                <circle
                                    className="mcq-loading-ring-fill"
                                    cx="50" cy="50" r="42"
                                    style={{
                                        strokeDasharray: 2 * Math.PI * 42,
                                        strokeDashoffset: 2 * Math.PI * 42 * (1 - pct / 100)
                                    }}
                                />
                            )}
                        </svg>
                        <div className="mcq-loading-ring-icon">📝</div>
                    </div>

                    <h3 className="mcq-loading-title">Preparing Your Test</h3>

                    {isLoadingBatch && loadingProgress.total > 0 ? (
                        <>
                            <p className="mcq-loading-sub">
                                Loading questions — {loadingProgress.current} of {loadingProgress.total}
                            </p>
                            <div className="mcq-loading-bar">
                                <div className="mcq-loading-bar-fill" style={{ width: `${pct}%` }}>
                                    {pct > 10 && <span>{pct}%</span>}
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            <p className="mcq-loading-sub">
                                Setting up your session<span className="mcq-loading-dots"><span>.</span><span>.</span><span>.</span></span>
                            </p>
                            <div className="mcq-loading-bar">
                                <div className="mcq-loading-bar-fill mcq-loading-bar-indeterminate" />
                            </div>
                        </>
                    )}

                    <p className="mcq-loading-tip">💡 Stay focused, you've got this!</p>
                </div>
            </div>
        );
    }

    if (!topic) {
        return <StudentLayout title="Error">Failed to load topic.</StudentLayout>;
    }

    if (showNoMCQs) {
        return <StudentLayout title={`${topic.name} MCQ's`}>No MCQ's Found in this topic</StudentLayout>;
    }

    // Show session recovery prompt
    if (pendingSession) {
        const answeredCount = Object.keys(pendingSession.studentAnswers || {}).filter(k => pendingSession.studentAnswers[k]).length;
        const savedMins = Math.floor((pendingSession.timer || 0) / 60);
        const savedSecs = (pendingSession.timer || 0) % 60;
        return (
            <StudentLayout title={`${topic?.name || ''} MCQ's`}>
                <div className="mcq-attempted-screen">
                    <div className="mcq-attempted-card">
                        <div className="mcq-attempted-icon">⏸️</div>
                        <h2 className="mcq-attempted-title">Unfinished Session Found</h2>
                        <p className="mcq-attempted-sub">
                            You were already attempting this test and left. You answered <strong>{answeredCount}</strong> question{answeredCount !== 1 ? 's' : ''} and spent <strong>{savedMins}m {savedSecs}s</strong>. Would you like to:
                        </p>
                        <div className="mcq-attempted-actions">
                            <button className="mcq-attempted-btn mcq-attempted-btn--continue" onClick={handleContinueSession}>
                                <span>▶️</span> Continue Where You Left Off
                            </button>
                            <button className="mcq-attempted-btn mcq-attempted-btn--review" onClick={handleRestartSession}>
                                <span>🔄</span> Restart From Beginning
                            </button>
                        </div>
                    </div>
                </div>
            </StudentLayout>
        );
    }

    if (attempted) {
        return (
            <StudentLayout title={`${topic.name} MCQ's`}>
                <div className="mcq-attempted-screen">
                    <div className="mcq-attempted-card">
                        <div className="mcq-attempted-icon">🔄</div>
                        <h2 className="mcq-attempted-title">Previously Attempted</h2>
                        <p className="mcq-attempted-sub">
                            You have already attempted <strong>{topic.name}</strong> MCQs. Choose how you'd like to proceed.
                        </p>
                        <div className="mcq-attempted-actions">
                            <button className="mcq-attempted-btn mcq-attempted-btn--reattempt" onClick={() => {
                                try { localStorage.removeItem(LOCAL_KEY); } catch (e) { }
                                setAttempted(false);
                                setStudentAnswers({});
                                setTimer(0);
                                setStartTime(new Date());
                                setIsTimerRunning(true);
                                setCurrentQuestionIndex(0);
                            }}>
                                <span>🔁</span> Reattempt
                            </button>
                            <button className="mcq-attempted-btn mcq-attempted-btn--review" onClick={() => navigate(`/student/topic-mcqs-answers/${slug}`)}>
                                <span>📋</span> View Answers
                            </button>
                            {canContinue && (
                                <button className="mcq-attempted-btn mcq-attempted-btn--continue" onClick={() => {
                                    if (savedAttemptData) {
                                        setAttempted(false);
                                        setStudentAnswers(savedAttemptData.studentAnswers);
                                        setTimer(savedAttemptData.timer);
                                        setCurrentQuestionIndex(savedAttemptData.currentQuestionIndex);
                                        setStartTime(new Date(savedAttemptData.startTime));
                                        setIsTimerRunning(true);
                                    }
                                }}>
                                    <span>▶️</span> Continue
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </StudentLayout>
        );
    }

    const currentMcq = mcqs[currentQuestionIndex];
    return (
        <>
            {/* Watermark */}
            <div className="watermarkText">MEDIX</div>

            {/* Instructions Popup */}
            {showInstructions && topic && mcqs.length > 0 && !attempted && !pendingSession && (
                <div className="mcq-instructions-overlay">
                    <div className="mcq-instructions-card">
                        <div className="mcq-instructions-icon">📋</div>
                        <h2 className="mcq-instructions-title">Preparation Instructions</h2>
                        <div className="mcq-instructions-body">
                            <div className="mcq-instructions-stat">
                                <span className="mcq-instructions-stat-num">{mcqs.length}</span>
                                <span className="mcq-instructions-stat-label">Total MCQs</span>
                            </div>
                            <div className="mcq-instructions-stat">
                                <span className="mcq-instructions-stat-num">∞</span>
                                <span className="mcq-instructions-stat-label">No Time Limit</span>
                            </div>
                        </div>
                        <ul className="mcq-instructions-tips">
                            <li>💾 Save questions for later review</li>
                            <li>⏭️ You can skip MCQs and attempt them later</li>
                            <li>❌ Use the elimination tool to cross out wrong options</li>
                            <li>🚩 If you find any error, report that question</li>
                        </ul>
                        <button
                            className="mcq-instructions-start-btn"
                            onClick={() => setShowInstructions(false)}
                        >
                            🚀 Start Practice
                        </button>
                    </div>
                </div>
            )}

            <div className="mcq-enhanced-layout">
                {/* Question Navigator Sidebar */}
                {showNavigator && (
                    <div className="question-navigator">
                        <div className="navigator-header">
                            <div className="navigator-icon">📋</div>
                            <div>
                                <h4 className="navigator-title">{topic.name}</h4>
                                <p className="navigator-subtitle">
                                    {topic.chapter?.name || 'Preparation Attempts'}
                                </p>
                            </div>
                        </div>

                        <button className="questions-list-btn">
                            Questions List
                        </button>

                        {/* Filter Dropdown */}
                        <select
                            className="filter-select"
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            style={{ marginBottom: '1rem', width: '100%' }}
                        >
                            <option value="all">All Questions</option>
                            <option value="attempted">Attempted</option>
                            <option value="skipped">Skipped</option>
                        </select>

                        {/* Question Grid */}
                        <div className="question-grid">
                            {mcqs.map((_, index) => {
                                // Apply filter
                                if (filterStatus === 'attempted' && !studentAnswers[index]) return null;
                                if (filterStatus === 'unattempted' && studentAnswers[index]) return null;
                                if (filterStatus === 'skipped' && (!viewedQuestions.has(index) || studentAnswers[index])) return null;
                                if (filterStatus === 'flagged' && !flaggedQuestions.has(index)) return null;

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
                    {/* Action Toolbar */}
                    <div className="mcq-action-toolbar">
                        <button
                            className={`toolbar-btn elimination ${eliminationMode ? 'active' : ''}`}
                            onClick={() => setEliminationMode(!eliminationMode)}
                        >
                            <FaTimes /> Elimination Tool
                        </button>
                        <button
                            className={`toolbar-btn save ${favoriteQuestions.has(currentQuestionIndex) ? 'active' : ''}`}
                            onClick={() => toggleFavorite(currentQuestionIndex)}
                        >
                            {favoriteQuestions.has(currentQuestionIndex) ? <FaHeart /> : <FaRegHeart />} Save Question
                        </button>


                        <div className="toolbar-right">
                            <button className="toolbar-btn pause-btn" onClick={handlePauseResumeTimer}>
                                {isTimerPaused ? '▶ Resume' : '⏸ Pause'}
                            </button>
                            <button className="toolbar-btn finish-btn" onClick={handleFinish}>
                                ✓ Finish
                            </button>
                        </div>
                    </div>

                    {/* Pause Overlay */}
                    {isTimerPaused && (
                        <div style={{
                            position: 'fixed',
                            top: 0, left: 0, right: 0, bottom: 0,
                            background: 'rgba(4, 6, 15, 0.6)',
                            backdropFilter: 'blur(20px)',
                            WebkitBackdropFilter: 'blur(20px)',
                            zIndex: 9999,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexDirection: 'column',
                            gap: '1.5rem'
                        }}>
                            <div style={{
                                width: '80px', height: '80px', borderRadius: '50%',
                                background: 'rgba(244, 63, 94, 0.15)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '2.5rem'
                            }}>⏸️</div>
                            <h2 style={{ color: '#f9fafb', fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>
                                {!isOnline ? '📡 You are Offline' : 'Test Paused'}
                            </h2>
                            {!isOnline && <p style={{ fontSize: '0.9rem', color: '#9ca3af', margin: 0 }}>Timer stopped. Progress saved locally.</p>}
                            {isOnline && (
                                <button
                                    onClick={handlePauseResumeTimer}
                                    style={{
                                        background: 'linear-gradient(135deg, #f43f5e, #8b5cf6)',
                                        color: '#fff', border: 'none', padding: '14px 48px',
                                        borderRadius: '14px', fontSize: '1.05rem', fontWeight: 700,
                                        cursor: 'pointer', fontFamily: 'var(--font-body)',
                                        boxShadow: '0 8px 30px rgba(244, 63, 94, 0.4)',
                                        transition: 'all 0.2s ease'
                                    }}
                                >
                                    ▶ Resume
                                </button>
                            )}
                        </div>
                    )}

                    {currentMcq && (
                        <div className="question-content">
                            <div className="question-header">
                                <span className="question-number-badge">
                                    Question {currentQuestionIndex + 1} of {mcqs.length}
                                </span>
                                <div className='vibrant'>
                                    <span>Time: {Math.floor(timer / 60)}:{String(timer % 60).padStart(2, '0')}</span>
                                </div>
                            </div>

                            {renderQuestionContent(currentMcq)}

                            {/* Enhanced Options */}
                            <div className="options-container">
                                {currentMcq.options.map((option, optionIndex) => {
                                    const isEliminated = eliminatedOptions[currentQuestionIndex]?.has(optionIndex);
                                    const isSelected = studentAnswers[currentQuestionIndex] === option;

                                    return (
                                        <div
                                            key={optionIndex}
                                            className={`option-enhanced ${isSelected ? 'selected' : ''} ${isEliminated ? 'eliminated' : ''}`}
                                        >
                                            <div
                                                className="option-main"
                                                onClick={() => {
                                                    if (!isEliminated) {
                                                        handleAnswerSelection(option);
                                                    }
                                                }}
                                            >
                                                <span className="option-letter">
                                                    {String.fromCharCode(65 + optionIndex)}
                                                </span>
                                                <span className="option-text">{option}</span>
                                            </div>
                                            {eliminationMode && (
                                                <button
                                                    className={`elim-toggle-btn ${isEliminated ? 'elim-restore' : 'elim-cross'}`}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        toggleEliminateOption(currentQuestionIndex, optionIndex);
                                                    }}
                                                    title={isEliminated ? 'Restore option' : 'Eliminate option'}
                                                >
                                                    {isEliminated ? '+' : '×'}
                                                </button>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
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
                                onClick={handlePreviousQuestion}
                                disabled={currentQuestionIndex === 0}
                            >
                                <FaChevronLeft /> Previous
                            </button>
                        </div>

                        <span className="nav-counter">
                            {currentQuestionIndex + 1} / {mcqs.length}
                        </span>

                        <div className="nav-group">
                            {currentQuestionIndex === mcqs.length - 1 ? (
                                <button
                                    className="nav-btn primary"
                                    onClick={handleFinish}
                                    disabled={isTimerPaused}
                                >
                                    Finish
                                </button>
                            ) : (
                                <button
                                    className="nav-btn primary"
                                    onClick={handleNextQuestion}
                                    disabled={isTimerPaused}
                                >
                                    Next <FaChevronRight />
                                </button>
                            )}
                            <button
                                className="nav-btn secondary"
                                onClick={() => jumpToQuestion(mcqs.length - 1)}
                                disabled={currentQuestionIndex === mcqs.length - 1}
                            >
                                <FaAngleDoubleRight />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default TopicMCQs;