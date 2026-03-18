// import React, { useState, useEffect, useContext, useCallback } from 'react';
// import StudentLayout from '../../Components/StudentLayout';
// import { useParams, useNavigate, NavLink } from 'react-router-dom';
// import axios from 'axios';
// import { toast } from 'react-hot-toast';
// import '../../Styles/PageStyles/CategoryPage.css';
// import { AuthContext } from '../../Context/AuthContext';
// import { FaArrowLeft } from "react-icons/fa";
// const API_URL = process.env.REACT_APP_API_URL;

// const AttemptQuiz = () => {
//     const { slug, quizId } = useParams();
//     const navigate = useNavigate();
//     const [quiz, setQuiz] = useState(null);
//     const [mcqs, setMcqs] = useState([]);
//     const [isLoading, setIsLoading] = useState(true);
//     const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
//     const [studentAnswers, setStudentAnswers] = useState({});
//     const [remainingTime, setRemainingTime] = useState(0);
//     const [isQuizRunning, setIsQuizRunning] = useState(true);
//     const [startTime, setStartTime] = useState(null);
//     const [auth] = useContext(AuthContext);
//     const [attempted, setAttempted] = useState(false);
//     const [attemptId, setAttemptId] = useState(null);
//     const [endTime, setEndTime] = useState(null);
//     const [quizFinished, setQuizFinished] = useState(false);
//     const [timer, setTimer] = useState(0);
//     const [isTimerRunning, setIsTimerRunning] = useState(true);
//     const [isTimerPaused, setIsTimerPaused] = useState(false);
//     const [pauseStartTime, setPauseStartTime] = useState(null);
//     const [totalPauseDuration, setTotalPauseDuration] = useState(0);
//     const [isFullScreenDisabled, setIsFullScreenDisabled] = useState(false);

//     const handleGoBack = () => {
//         navigate(-1);
//     };

//     useEffect(() => {
//         const fetchAttemptStatus = async () => {
//             if (auth?.user?._id) {
//                 try {
//                     const response = await axios.get(`${API_URL}/api/v1/attempts/attempted-quiz-check/${quizId}`, {
//                         params: { userId: auth.user._id },
//                     });
//                     if (response.data.attempted) {
//                         setAttempted(true);
//                         setAttemptId(response.data.attemptId);
//                     }
//                 } catch (error) {
//                     console.error('Error checking attempt status:', error);
//                 }
//             }
//         };
//         fetchAttemptStatus();
//     }, [quizId, auth?.user?._id]);

//     useEffect(() => {
//         const fetchQuizAndMcqs = async () => {
//             setIsLoading(true);
//             try {
//                 const quizResponse = await axios.get(`${API_URL}/api/v1/quiz/get-quiz/${quizId}`);
//                 const quizData = quizResponse.data;
//                 setQuiz(quizData);

//                 if (quizData.mcqs && quizData.mcqs.length > 0) {
//                     const mcqPromises = quizData.mcqs.map(async (mcq) => {
//                         try {
//                             const mcqResponse = await axios.get(`${API_URL}/api/v1/mcqs/single-mcq/${mcq}`);
//                             return mcqResponse.data.mcq;
//                         } catch (error) {
//                             console.error('Error fetching MCQ:', error);
//                             return null;
//                         }
//                     });
//                     const fetchedMcqs = (await Promise.all(mcqPromises)).filter((mcq) => mcq !== null);
//                     setMcqs(fetchedMcqs);

//                     const durationInSeconds = parseInt(quizData.duration) * 60;
//                     setRemainingTime(durationInSeconds);
//                     setStartTime(new Date());
//                     setEndTime(new Date(new Date().getTime() + durationInSeconds * 1000));
//                 } else {
//                     console.log("mcqs is empty or undefined");
//                     setMcqs([]);
//                 }
//             } catch (error) {
//                 toast.error('Failed to fetch quiz or MCQs.');
//                 console.error('Error fetching quiz or MCQs:', error);
//             } finally {
//                 setIsLoading(false);
//             }
//         };
//         fetchQuizAndMcqs();
//     }, [quizId]);

//     useEffect(() => {
//         let interval;
//         if (isQuizRunning && remainingTime > 0 && startTime && !isTimerPaused) {
//             interval = setInterval(() => {
//                 setRemainingTime((prevTime) => prevTime - 1);
//             }, 1000);
//         } else if (remainingTime <= 0 && isQuizRunning && startTime) {
//             handleFinish();
//             setRemainingTime(0);
//             setQuizFinished(true);
//         }
//         return () => clearInterval(interval);
//     }, [isQuizRunning, remainingTime, startTime, isTimerPaused]);

//     useEffect(() => {
//         let interval;
//         if (isTimerRunning && !isTimerPaused) {
//             interval = setInterval(() => {
//                 setTimer((prevTimer) => prevTimer + 1);
//             }, 1000);
//         }
//         return () => clearInterval(interval);
//     }, [isTimerRunning, isTimerPaused]);

//     const handleAnswerSelection = (option) => {
//         if (!isTimerPaused) {
//             setStudentAnswers({
//                 ...studentAnswers,
//                 [currentQuestionIndex]: option,
//             });
//         }
//     };

//     const handleNextQuestion = () => {
//         if (!isTimerPaused && currentQuestionIndex < mcqs.length - 1) {
//             setCurrentQuestionIndex(currentQuestionIndex + 1);
//         }
//     };

//     const handlePreviousQuestion = () => {
//         if (!isTimerPaused && currentQuestionIndex > 0) {
//             setCurrentQuestionIndex(currentQuestionIndex - 1);
//         }
//     };

//     const handlePauseResumeTimer = () => {
//         setIsTimerPaused(prevState => !prevState);
//         setIsFullScreenDisabled(!isTimerPaused);
//         if (!isTimerPaused) {
//             setPauseStartTime(new Date());
//         } else {
//             if (pauseStartTime) {
//                 const pauseDuration = Math.floor((new Date() - pauseStartTime) / 1000);
//                 setTotalPauseDuration(prevDuration => prevDuration + pauseDuration);
//                 setPauseStartTime(null);
//             }
//         }
//     };

//     const handleFinish = async () => {
//         if (!quiz) {
//             toast.error('Quiz data not loaded. Please try again.');
//             return;
//         }
//         setIsQuizRunning(false);
//         const endTime = new Date();
//         const timeTaken = Math.floor((endTime - startTime - (pauseStartTime ? (new Date() - pauseStartTime) / 1000 : 0) - totalPauseDuration) / 1000);
//         let score = 0;
//         const attemptedQuestions = mcqs.map((mcq, index) => ({
//             question: mcq._id,
//             selectedAnswer: studentAnswers[index] || null,
//         }));

//         mcqs.forEach((mcq, index) => {
//             if (studentAnswers[index] === mcq.answer) {
//                 score++;
//             }
//         });

//         try {
//             if (!auth?.user?._id) {
//                 toast.error('You must be logged in to save your attempt.');
//                 navigate('/');
//                 return;
//             }

//             const user = auth.user._id;
//             let response;

//             if (attemptId) {
//                 response = await axios.put(`${API_URL}/api/v1/attempts/update-quiz-attempt/${attemptId}`, {
//                     attemptedQuestions: attemptedQuestions,
//                     endTime: endTime,
//                     score: score,
//                     timeTaken: timeTaken,
//                 });
//             } else {
//                 response = await axios.post(`${API_URL}/api/v1/attempts/save-quiz-attempt`, {
//                     user,
//                     quiz: quiz._id,
//                     attemptedQuestions,
//                     startTime: startTime,
//                     timeTaken: timeTaken,
//                 });
//                 setAttemptId(response.data.attempt._id);
//                 await axios.put(`${API_URL}/api/v1/attempts/update-quiz-attempt/${response.data.attempt._id}`, {
//                     attemptedQuestions: attemptedQuestions,
//                     endTime: endTime,
//                     score: score,
//                     timeTaken: timeTaken,
//                 });
//             }

//             if (response.status === 200 || response.status === 201) {
//                 setTimeout(() => {
//                     navigate(`/student/quiz-mcqs-result/${quizId}`, { state: { mcqs, studentAnswers, timer: remainingTime, score, duration: quiz?.duration, timeTaken } });
//                 }, 500);
//             } else {
//                 console.error('Backend returned an error:', response);
//                 toast.error('Failed to save quiz attempt.');
//             }
//         } catch (error) {
//             console.error('Error during attempt save/update:', error);
//             toast.error('Failed to save quiz attempt.');
//         }
//     };

//     const formatTime = (seconds) => {
//         const minutes = Math.floor(seconds / 60);
//         const remainingSeconds = seconds % 60;
//         return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
//     };

//     const preventFullScreen = useCallback(() => {
//         if (isFullScreenDisabled) {
//             if (document.fullscreenElement) {
//                 document.exitFullscreen().catch(() => {});
//             }
//         }
//     }, [isFullScreenDisabled]);

//     useEffect(() => {
//         document.addEventListener('fullscreenchange', preventFullScreen);
//         document.addEventListener('keydown', handleKeyDown);

//         return () => {
//             document.removeEventListener('fullscreenchange', preventFullScreen);
//             document.removeEventListener('keydown', handleKeyDown);
//         };
//     }, [preventFullScreen, isFullScreenDisabled]);

//     const handleKeyDown = (event) => {
//         if (isFullScreenDisabled) {
//             if (
//                 (event.ctrlKey && (event.key === 'c' || event.key === 'v' || event.key === 'x')) ||
//                 (event.metaKey && (event.key === 'c' || event.key === 'v' || event.key === 'x')) ||
//                 event.key === 'F12' ||
//                 (event.ctrlKey && event.shiftKey && (event.key === 'i' || event.key === 'j' || event.key === 'c')) ||
//                 (event.metaKey && event.altKey && event.key === 'j')
//             ) {
//                 event.preventDefault();
//             }
//         }
//     };

//     if (isLoading) {
//         return <StudentLayout title="Loading...">Loading quiz data...</StudentLayout>;
//     }

//     if (!quiz) {
//         return <StudentLayout title="Error">Failed to load quiz.</StudentLayout>;
//     }

//     if (attempted) {
//         return (
//             <StudentLayout title={`${quiz.quizName} Quiz`}>
//                 <div className="container mt-4">
//                     <p>You have already attempted this quiz. Do you want to reattempt?</p>
//                     <button className="btn btn-primary" onClick={() => {
//                         setAttempted(false);
//                         setStudentAnswers({});
//                         setRemainingTime(parseInt(quiz.duration) * 60);
//                         setStartTime(new Date());
//                         setIsQuizRunning(true);
//                         setCurrentQuestionIndex(0);
//                         setQuizFinished(false);
//                         setTimer(0);
//                         setIsTimerPaused(false);
//                         setIsFullScreenDisabled(false);
//                         setPauseStartTime(null);
//                         setTotalPauseDuration(0);
//                     }}>Reattempt</button>
//                    <button className='btn btn-primary'><NavLink to={`/student/quiz-mcqs-answers/${slug}`} className={" NavLink "}>View Answers</NavLink></button>

//                 </div>
//             </StudentLayout>
//         );
//     }

//     return (
//         <div className="pageContainer mt-4">
//             <div className='mcqsPageTopBar'>
//                 <button className='roundBtn Gobackbtn' onClick={handleGoBack}> <FaArrowLeft /> </button>
//                 <div>
//                     <button className="mcqsPageTopBar-btn" onClick={handlePauseResumeTimer}>
//                         {isTimerPaused ? "Resume" : "Pause"}
//                     </button>
//                     <button className="mcqsPageTopBar-btn-2" onClick={handleFinish} disabled={isTimerPaused}>Finish</button>
//                 </div>
//             </div>

//             <div className="d-flex justify-content-between align-items-center mb-3 pt-4 ">
//                 <div className='mcqIdentityPoints'>
//                     <span className='mcqIdentityPoint-1'>Quiz Attempts
//                     <span className='mcqIdentityPoint-3'>Q - {currentQuestionIndex + 1}
//                 </div>
//                 <div className='vibrant'>
//                     <span>Time: {quizFinished ? "0:00" : formatTime(remainingTime)}
//                 </div>
//             </div>

//             <div className={` ${isFullScreenDisabled ? 'disabled-overlay' : ''} `}>
//                 {mcqs[currentQuestionIndex] && (
//                     <div className="">
//                         <h5 className="questionText">{mcqs[currentQuestionIndex].questionText}</h5>
//                         <p className='mx-1'> ❓ Question {currentQuestionIndex + 1} out of {mcqs.length} </p>
//                         <div className="mt-3">
//                             {mcqs[currentQuestionIndex].options && mcqs[currentQuestionIndex].options.map((option, optionIndex) => (
//                                 <div key={optionIndex} className="form-check optionContainer">
//                                     <input
//                                         className="form-check-input"
//                                         type="radio"
//                                         name={`question-${currentQuestionIndex}`}
//                                         id={`option-${currentQuestionIndex}-${optionIndex}`}
//                                         value={option}
//                                         checked={studentAnswers[currentQuestionIndex] === option}
//                                         onChange={() => handleAnswerSelection(option)}
//                                         disabled={isTimerPaused}
//                                     />
//                                     <label
//                                         className="form-check-label"
//                                         htmlFor={`option-${currentQuestionIndex}-${optionIndex}`}
//                                     >
//                                         {option}
//                                     </label>
//                                 </div>
//                             ))}
//                         </div>
//                     </div>
//                 )}
//                 <div className="mcqPageBottomBar mt-3">
//                     <div>
//                         <button
//                             className="btn btn-primary"
//                             onClick={handlePreviousQuestion}
//                             disabled={currentQuestionIndex === 0 || isTimerPaused}
//                         >
//                             ❰ &nbsp; Previous
//                         </button>
//                         <span className='counterButton'> {currentQuestionIndex + 1} / {mcqs.length} 
//                         <button
//                             className="btn btn-primary"
//                             onClick={handleNextQuestion}
//                             disabled={currentQuestionIndex === mcqs.length - 1 || isTimerPaused}
//                         >
//                             Next &nbsp; ❱
//                         </button>
//                     </div>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default AttemptQuiz;




// ===============================================================================









import React, { useState, useEffect, useContext, useCallback } from 'react';
import StudentLayout from '../../Components/StudentLayout';
import { useParams, useNavigate, NavLink } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import '../../Styles/PageStyles/CategoryPage.css';
import { AuthContext } from '../../Context/AuthContext';
import { FaArrowLeft, FaHeart, FaRegHeart, FaTimes, FaChevronLeft, FaChevronRight, FaAngleDoubleLeft, FaAngleDoubleRight, FaThLarge } from "react-icons/fa";
import { Spin } from 'antd';
import { loadAllMCQsInBatches } from '../../utils/mcqBatchLoader';
const API_URL = process.env.REACT_APP_API_URL;

const AttemptQuiz = () => {
    const { slug, quizId } = useParams();
    const navigate = useNavigate();
    const [quiz, setQuiz] = useState(null);
    const [mcqs, setMcqs] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [studentAnswers, setStudentAnswers] = useState({});
    const [remainingTime, setRemainingTime] = useState(0);
    const [isQuizRunning, setIsQuizRunning] = useState(true);
    const [startTime, setStartTime] = useState(null);
    const [auth] = useContext(AuthContext);
    const [attempted, setAttempted] = useState(false);
    const [attemptId, setAttemptId] = useState(null);
    const [endTime, setEndTime] = useState(null);
    const [quizFinished, setQuizFinished] = useState(false);
    const [timer, setTimer] = useState(0);
    const [isTimerRunning, setIsTimerRunning] = useState(true);
    const [isTimerPaused, setIsTimerPaused] = useState(false);
    const [pauseStartTime, setPauseStartTime] = useState(null);
    const [totalPauseDuration, setTotalPauseDuration] = useState(0);
    const [isFullScreenDisabled, setIsFullScreenDisabled] = useState(false);
    const [savedAttemptData, setSavedAttemptData] = useState(null);
    const [results, setResults] = useState(null);
    const [canContinue, setCanContinue] = useState(false);
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const justReconnectedRef = React.useRef(false);

    // Enhanced MCQ Features (matching Q-Bank style)
    const [flaggedQuestions, setFlaggedQuestions] = useState(new Set());
    const [favoriteQuestions, setFavoriteQuestions] = useState(new Set());
    const [eliminatedOptions, setEliminatedOptions] = useState({});
    const [eliminationMode, setEliminationMode] = useState(false);
    const [viewedQuestions, setViewedQuestions] = useState(new Set([0]));
    const [showNavigator, setShowNavigator] = useState(false);
    const [filterStatus, setFilterStatus] = useState('all');

    // --- Offline Protection ---
    useEffect(() => {
        const handleOnline = () => {
            justReconnectedRef.current = true;
            setIsOnline(true);
            if (isTimerPaused && !quizFinished) {
                setIsTimerPaused(false);
                setIsTimerRunning(true);
                toast.success('Back online. Quiz resumed.');
            }
            setTimeout(() => {
                justReconnectedRef.current = false;
            }, 1500);
        };

        const handleOffline = () => {
            setIsOnline(false);
            if (!quizFinished) {
                setIsTimerPaused(true);
                setIsTimerRunning(false);
                toast.error('Offline: Quiz paused. Timer stopped.');
            }
        };

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, [isTimerPaused, quizFinished]);

    const handleGoBack = () => {
        navigate(-1);
    };

    const fetchResult = async () => {
        setIsLoading(true);
        try {
            const timestamp = new Date().getTime();
            const response = await axios.get(
                `${API_URL}/api/v1/attempts/quiz-attempts/result/${quizId}`,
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

    // Quiz Builder: Always start fresh — no attempt check needed
    // Timer and state are initialized in fetchQuizAndMcqs

    useEffect(() => {
        const fetchQuizAndMcqs = async () => {
            setIsLoading(true);
            try {
                const quizResponse = await axios.get(`${API_URL}/api/v1/quiz/get-quiz/${quizId}`);
                const quizData = quizResponse.data;
                setQuiz(quizData);

                console.log("Fetched Quiz Data:", quizData);

                if (quizData.mcqs && quizData.mcqs.length > 0) {
                    // ✅ Use batch loader for optimized MCQ fetching
                    const fetchedMcqs = await loadAllMCQsInBatches({ ids: quizData.mcqs });
                    setMcqs(fetchedMcqs);

                    const durationInSeconds = parseInt(quizData.duration) * 60;
                    setRemainingTime(durationInSeconds);
                    setStartTime(new Date());
                    setEndTime(new Date(new Date().getTime() + durationInSeconds * 1000));
                } else {
                    console.log("mcqs is empty or undefined");
                    setMcqs([]);
                }
            } catch (error) {
                toast.error('Failed to fetch quiz or MCQs.');
                console.error('Error fetching quiz or MCQs:', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchQuizAndMcqs();
    }, [quizId]);

    useEffect(() => {
        let interval;
        if (isQuizRunning && remainingTime > 0 && startTime && !isTimerPaused && isOnline) {
            interval = setInterval(() => {
                setRemainingTime((prevTime) => prevTime - 1);
            }, 1000);
        } else if (remainingTime <= 0 && isQuizRunning && startTime && isOnline && !justReconnectedRef.current) {
            handleFinish();
            setRemainingTime(0);
            setQuizFinished(true);
        }
        return () => clearInterval(interval);
    }, [isQuizRunning, remainingTime, startTime, isTimerPaused, isOnline]);

    useEffect(() => {
        let interval;
        if (isTimerRunning && !isTimerPaused && isOnline) {
            interval = setInterval(() => {
                setTimer((prevTimer) => prevTimer + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isTimerRunning, isTimerPaused, isOnline]);

    const handleAnswerSelection = (option) => {
        if (!isTimerPaused) {
            setStudentAnswers({
                ...studentAnswers,
                [currentQuestionIndex]: option,
            });
        }
    };

    const handleNextQuestion = () => {
        if (!isTimerPaused && currentQuestionIndex < mcqs.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        }
    };

    const handlePreviousQuestion = () => {
        if (!isTimerPaused && currentQuestionIndex > 0) {
            setCurrentQuestionIndex(currentQuestionIndex - 1);
        }
    };

    const handlePauseResumeTimer = () => {
        setIsTimerPaused(prevState => !prevState);
        setIsFullScreenDisabled(!isTimerPaused);
        if (!isTimerPaused) {
            setPauseStartTime(new Date());
        } else {
            if (pauseStartTime) {
                const pauseDuration = Math.floor((new Date() - pauseStartTime) / 1000);
                setTotalPauseDuration(prevDuration => prevDuration + pauseDuration);
                setPauseStartTime(null);
            }
        }
    };

    const handleFinish = async () => {
        if (!quiz || quizFinished) return;
        
        setIsQuizRunning(false);
        setQuizFinished(true);
        setIsTimerRunning(false);
        setIsTimerPaused(false);

        const endTimeNow = new Date();
        const totalPause = totalPauseDuration + (pauseStartTime ? Math.floor((new Date() - pauseStartTime) / 1000) : 0);
        const timeTaken = Math.max(0, Math.floor((endTimeNow - startTime) / 1000) - totalPause);
        
        let score = 0;
        const attemptedQuestions = mcqs.map((mcq, index) => ({
            question: mcq._id,
            selectedAnswer: studentAnswers[index] || null,
        }));

        mcqs.forEach((mcq, index) => {
            const selectedText = studentAnswers[index];
            if (!selectedText) return;
            let selectedOptionLetter = null;
            mcq.options.forEach((text, i) => {
                if (text.trim().toLowerCase() === selectedText.trim().toLowerCase()) {
                    selectedOptionLetter = String.fromCharCode(65 + i);
                }
            });
            if (selectedOptionLetter === mcq.answer) {
                score++;
            }
        });

        // Try to save attempt, but always navigate to results
        try {
            if (auth?.user?._id) {
                await axios.post(`${API_URL}/api/v1/attempts/save-quiz-attempt`, {
                    user: auth.user._id,
                    quiz: quiz._id,
                    attemptedQuestions,
                    startTime,
                    endTime: endTimeNow,
                    timeTaken,
                    score,
                });
            }
        } catch (error) {
            console.error('Error saving quiz attempt:', error);
        }

        // Always navigate to results
        navigate(`/student/quiz-mcqs-result/${quizId}`, {
            state: { mcqs, studentAnswers, timer: remainingTime, score, duration: quiz?.duration, timeTaken, totalQuestions: mcqs.length }
        });
    };

    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
    };

    const preventFullScreen = useCallback(() => {
        if (isFullScreenDisabled) {
            if (document.fullscreenElement) {
                document.exitFullscreen().catch(() => { });
            }
        }
    }, [isFullScreenDisabled]);

    useEffect(() => {
        document.addEventListener('fullscreenchange', preventFullScreen);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('fullscreenchange', preventFullScreen);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [preventFullScreen, isFullScreenDisabled]);

    const handleKeyDown = (event) => {
        if (isFullScreenDisabled) {
            if (
                (event.ctrlKey && (event.key === 'c' || event.key === 'v' || event.key === 'x')) ||
                (event.metaKey && (event.key === 'c' || event.key === 'v' || event.key === 'x')) ||
                event.key === 'F12' ||
                (event.ctrlKey && event.shiftKey && (event.key === 'i' || event.key === 'j' || event.key === 'c')) ||
                (event.metaKey && event.altKey && event.key === 'j')
            ) {
                event.preventDefault();
            }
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


    // Quiz Builder: No continue/resume logic — always start fresh

    // Enhanced MCQ Helper Functions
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

    // Track viewed questions
    useEffect(() => {
        setViewedQuestions(prev => new Set(prev).add(currentQuestionIndex));
    }, [currentQuestionIndex]);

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

    const renderQuestionContent = (mcq) => {
        if (mcq.questionImage) {
            return <img src={mcq.questionImage} alt="Question" className="img-fluid mb-2" style={{ maxWidth: '400px' }} />;
        }
        return <p className="question-text-enhanced">{mcq.questionText}</p>;
    };

    if (isLoading) {
        return <StudentLayout title="Loading..."><div className="d-flex justify-content-center">
            <Spin size="large" />
        </div></StudentLayout>;
    }

    if (!quiz) {
        return <StudentLayout title="Error"><div className="d-flex justify-content-center">
            <Spin size="large" />
        </div></StudentLayout>;
    }

    const currentMcq = mcqs[currentQuestionIndex];
    return (
        <>
            {/* Watermark */}
            <div className="watermarkText">MEDIX</div>

            <div className="mcq-enhanced-layout">
                {/* Question Navigator Sidebar */}
                {showNavigator && (
                    <div className="question-navigator">
                        <div className="navigator-header">
                            <div className="navigator-icon">📋</div>
                            <div>
                                <h4 className="navigator-title">{quiz.quizName}</h4>
                                <p className="navigator-subtitle">Quiz Builder</p>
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
                                if (filterStatus === 'attempted' && !studentAnswers[index]) return null;
                                if (filterStatus === 'skipped' && (!viewedQuestions.has(index) || studentAnswers[index])) return null;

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
                                {!isOnline ? '📡 You are Offline' : 'Quiz Paused'}
                            </h2>
                            {!isOnline && <p style={{ fontSize: '0.9rem', color: '#9ca3af', margin: 0 }}>Timer stopped. Your progress is safe.</p>}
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
                                    <span>Time: {quizFinished ? "0:00" : formatTime(remainingTime)}</span>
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

export default AttemptQuiz;



