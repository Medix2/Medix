// import React, { useState, useEffect, useContext, useCallback } from 'react';
// import StudentLayout from '../../Components/StudentLayout';
// import { useParams, useNavigate, NavLink } from 'react-router-dom';
// import axios from 'axios';
// import { toast } from 'react-hot-toast';
// import '../../Styles/PageStyles/CategoryPage.css';
// import { AuthContext } from '../../Context/AuthContext';
// import { FaArrowLeft } from "react-icons/fa";
// import { Spin } from 'antd';

// const API_URL = process.env.REACT_APP_API_URL;

// const TopicTests = () => {
//     const { slug } = useParams();
//     const navigate = useNavigate();
//     const [test, setTest] = useState(null);
//     const [mcqs, setMcqs] = useState([]);
//     const [isLoading, setIsLoading] = useState(true);
//     const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
//     const [studentAnswers, setStudentAnswers] = useState({});
//     const [remainingTime, setRemainingTime] = useState(0);
//     const [isTestRunning, setIsTestRunning] = useState(true);
//     const [startTime, setStartTime] = useState(null);
//     const [auth] = useContext(AuthContext);
//     const [attempted, setAttempted] = useState(false);
//     const [attemptId, setAttemptId] = useState(null);
//     const [testFinished, setTestFinished] = useState(false);
//     const [timer, setTimer] = useState(0);
//     const [isTimerRunning, setIsTimerRunning] = useState(true);
//     const [isTimerPaused, setIsTimerPaused] = useState(false);
//     const [pauseStartTime, setPauseStartTime] = useState(null);
//     const [totalPauseDuration, setTotalPauseDuration] = useState(0);
//     const [isFullScreenDisabled, setIsFullScreenDisabled] = useState(false);
//     const [canContinue, setCanContinue] = useState(false);
//     const [savedAttemptData, setSavedAttemptData] = useState(null);
//     const [testResults, setTestResults] = useState(null);
//     const [isOnline, setIsOnline] = useState(navigator.onLine);
//     const [hasFinishedIntentionally, setHasFinishedIntentionally] = useState(false);
//     const [isContinuing, setIsContinuing] = useState(false);
//     const [isReinitializing, setIsReinitializing] = useState(false);

//     // --- Network Status Handling ---
//     useEffect(() => {
//         const handleOnline = () => {
//             setIsOnline(true);
//             if (savedAttemptData && !testFinished && !attempted) { 
//                 setCanContinue(true);
//                 toast.success('Back online. You can continue your test.');
//             }
//         };

//         const handleOffline = () => {
//             setIsOnline(false);
//             setIsTimerRunning(false);
//             toast.error('Offline: Your progress will be saved locally. Timer paused.');
//         };

//         window.addEventListener('online', handleOnline);
//         window.addEventListener('offline', handleOffline);

//         return () => {
//             window.removeEventListener('online', handleOnline);
//             window.removeEventListener('offline', handleOffline);
//         };
//     }, [savedAttemptData, testFinished, attempted]);

//     const handleGoBack = () => {
//         const confirmFinish = window.confirm("Are you sure you want to finish the test?");
//         if (confirmFinish) {
//             setHasFinishedIntentionally(true);
//             handleFinishTest();
//         }
//     };

//     // --- Fetching Test Result (for already attempted tests) ---
//     const fetchTestResult = async () => {
//         setIsLoading(true);
//         try {
//             const response = await axios.get(
//                 `${API_URL}/api/v1/attempts/test-attempts/result/${slug}`,
//                 {
//                     headers: {
//                         'Cache-Control': 'no-cache, no-store, must-revalidate',
//                         'Pragma': 'no-cache',
//                         'Expires': '0',
//                     },
//                     params: { userId: auth?.user?._id }
//                 }
//             );
//             setTestResults(response.data.attempt);
//         } catch (error) {
//             console.error("Error fetching test results:", error);
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     // --- Check Test Attempt Status on Load ---
//     useEffect(() => {
//         const fetchAttemptStatus = async () => {
//             if (auth?.user?._id) {
//                 const offlineData = localStorage.getItem(`test_${slug}_user_${auth.user._id}_offline`);

//                 // Check for local offline data first
//                 if (offlineData) {
//                     const parsedData = JSON.parse(offlineData);
//                     setCanContinue(true);
//                     setSavedAttemptData({
//                         studentAnswers: parsedData.studentAnswers,
//                         remainingTime: parsedData.remainingTime,
//                         startTime: parsedData.startTime ? new Date(parsedData.startTime) : new Date(),
//                         currentQuestionIndex: parsedData.currentQuestionIndex,
//                         totalPauseDuration: parsedData.totalPauseDuration,
//                     });
//                     // Initialize current test state with offline data
//                     setStudentAnswers(parsedData.studentAnswers);
//                     setRemainingTime(parsedData.remainingTime);
//                     setCurrentQuestionIndex(parsedData.currentQuestionIndex);
//                     setTotalPauseDuration(parsedData.totalPauseDuration);
//                     setStartTime(parsedData.startTime ? new Date(parsedData.startTime) : new Date());

//                     if (isOnline && !isContinuing) {
//                         toast.success('Previous progress found locally. You can continue.');
//                     }
//                 }

//                 // If not continuing from local, check server for existing attempt
//                 if (!isContinuing) {
//                     try {
//                         const response = await axios.get(`${API_URL}/api/v1/attempts/check-test-attempted/${slug}`, {
//                             params: { userId: auth.user._id },
//                         });
//                         if (response.data.attempted) {
//                             setAttempted(true);
//                             setAttemptId(response.data.attemptId);
//                             await fetchTestResult();
//                         }
//                     } catch (error) {
//                         console.error('Error checking attempt status:', error);
//                     }
//                 }
//             }
//         };
//         fetchAttemptStatus();
//     }, [slug, auth?.user?._id, isOnline, isContinuing]);

//     // --- Fetch Test and MCQs Data ---
//     useEffect(() => {
//         const fetchTestAndMcqs = async () => {
//             setIsLoading(true);
//             try {
//                 const testResponse = await axios.get(`${API_URL}/api/v1/test/get-test/${slug}`);
//                 const testData = testResponse.data.test;
//                 setTest(testData);

//                 if (testData.mcqs) {
//                     const mcqPromises = testData.mcqs.map(async (mcq) => {
//                         try {
//                             const mcqResponse = await axios.get(`${API_URL}/api/v1/mcqs/single-mcq/${mcq._id}`);
//                             return mcqResponse.data.mcq;
//                         } catch (error) {
//                             console.error('Error fetching MCQ:', error);
//                             return null;
//                         }
//                     });
//                     const fetchedMcqs = (await Promise.all(mcqPromises)).filter((mcq) => mcq !== null);

//                     if (fetchedMcqs.length === testData.mcqs.length) {
//                         setMcqs(fetchedMcqs);
//                     } else {
//                         toast.error('Some MCQs failed to load completely.');
//                     }

//                     if (!canContinue && !isContinuing) {
//                         const durationInSeconds = testData.testDuration * 60;
//                         setRemainingTime(durationInSeconds);
//                         setStartTime(new Date());
//                     }

//                     setIsReinitializing(false);
//                 }

//             } catch (error) {
//                 toast.error('Failed to fetch test or MCQs.');
//                 console.error('Error fetching test or MCQs:', error);
//             } finally {
//                 setIsLoading(false);
//             }
//         };

//         if (!test && !isContinuing) {
//             fetchTestAndMcqs();
//         }
//     }, [slug, test, isContinuing, canContinue]);

//     // --- Timer Logic ---
//     useEffect(() => {
//         let interval;
//         if (isTestRunning && remainingTime > 0 && startTime && isOnline && !isTimerPaused) {
//             interval = setInterval(() => {
//                 setRemainingTime((prevTime) => prevTime - 1);
//             }, 1000);
//         } else if (remainingTime <= 0 && isTestRunning && startTime && !testFinished && isOnline) {
//             handleFinishTest();
//             setRemainingTime(0);
//             setTestFinished(true);
//         }
//         return () => clearInterval(interval);
//     }, [isTestRunning, remainingTime, startTime, isTimerPaused, isOnline, testFinished]);

//     useEffect(() => {
//         let interval;
//         if (isTimerRunning && isOnline && !isTimerPaused) {
//             interval = setInterval(() => {
//                 setTimer((prevTimer) => prevTimer + 1);
//             }, 1000);
//         } else if (!isOnline || isTimerPaused) {
//             clearInterval(interval);
//         }
//         return () => clearInterval(interval);
//     }, [isTimerRunning, isTimerPaused, isOnline]);

//     // --- Question Navigation and Answer Selection (FIXED: Save by MCQ ID) ---
//     const handleAnswerSelection = (option) => {
//         if (!isTimerPaused && isOnline && !testFinished) {
//             const currentMcq = mcqs[currentQuestionIndex];
//             if (!currentMcq?._id) return;

//             setStudentAnswers({
//                 ...studentAnswers,
//                 [currentMcq._id]: option, // ✅ FIXED: Save by MCQ ID instead of index
//             });
//             saveDataForContinue();
//         }
//     };

//     const handleNextQuestion = () => {
//         if (!isTimerPaused && currentQuestionIndex < mcqs.length - 1 && isOnline && !testFinished) {
//             setCurrentQuestionIndex(currentQuestionIndex + 1);
//             saveDataForContinue();
//         }
//     };

//     const handlePreviousQuestion = () => {
//         if (!isTimerPaused && currentQuestionIndex > 0 && isOnline && !testFinished) {
//             setCurrentQuestionIndex(currentQuestionIndex - 1);
//             saveDataForContinue();
//         }
//     };

//     // --- Pause/Resume Timer ---
//     const handlePauseResumeTimer = () => {
//         if (testFinished || !isOnline) return;
//         setIsTimerPaused(prevState => !prevState);
//         setIsFullScreenDisabled(!isTimerPaused);
//         if (!isTimerPaused && isOnline) {
//             setPauseStartTime(new Date());
//             toast.success('Test paused. You can resume when ready.');
//         } else {
//             if (pauseStartTime && isOnline) {
//                 const pauseDuration = Math.floor((new Date() - pauseStartTime) / 1000);
//                 setTotalPauseDuration(prevDuration => prevDuration + pauseDuration);
//                 setPauseStartTime(null);
//             }
//             toast.success('Test resumed.');
//         }
//         saveDataForContinue();
//     };

//     // --- Save Progress for Continuation (FIXED: Use MCQ ID) ---
//     const saveDataForContinue = async () => {
//         if (!test || !auth?.user?._id || testFinished) {
//             return false;
//         }
//         const currentTime = new Date();
//         const actualTimeTakenSoFar = Math.floor(
//             (currentTime - startTime - (pauseStartTime ? (currentTime - pauseStartTime) : 0) - totalPauseDuration * 1000) / 1000
//         );

//         // ✅ FIXED: Create attemptedQuestions using MCQ ID to get answers
//         const attemptedQuestions = mcqs.map((mcq) => {
//             const selectedAnswerText = studentAnswers[mcq._id] || null; // ✅ Use MCQ ID
//             return {
//                 question: mcq._id,
//                 selectedAnswer: selectedAnswerText,
//             };
//         });

//         const saveData = {
//             currentQuestionIndex,
//             studentAnswers, // This now contains answers by MCQ ID
//             remainingTime,
//             startTime: startTime ? startTime.toISOString() : null,
//             totalPauseDuration,
//             attemptedQuestions: attemptedQuestions,
//         };

//         if (!isOnline) {
//             localStorage.setItem(`test_${slug}_user_${auth.user._id}_offline`, JSON.stringify(saveData));
//             return false;
//         }

//         try {
//             let response;
//             const payload = {
//                 user: auth.user._id,
//                 test: test._id,
//                 attemptedQuestions,
//                 startTime: startTime,
//                 timeTaken: actualTimeTakenSoFar,
//                 totalPauseDuration: totalPauseDuration + (pauseStartTime ? Math.floor((new Date() - pauseStartTime) / 1000) : 0),
//             };

//             if (attemptId) {
//                 response = await axios.put(`${API_URL}/api/v1/attempts/update-test-attempt/${attemptId}`, payload);
//             } else {
//                 response = await axios.post(`${API_URL}/api/v1/attempts/save-test-attempt`, payload);
//                 setAttemptId(response.data.attempt._id);
//             }
//             localStorage.removeItem(`test_${slug}_user_${auth.user._id}_offline`);
//             return true;
//         } catch (error) {
//             console.error('Error saving test progress:', error);
//             localStorage.setItem(`test_${slug}_user_${auth.user._id}_offline`, JSON.stringify(saveData));
//             toast.error('Could not save progress to server, saved locally.');
//             return false;
//         }
//     };

//     // --- Final Test Submission (FIXED: Use MCQ ID) ---
//     const handleFinishTest = async () => {
//         if (!test || testFinished) {
//             return;
//         }

//         // Check for skipped questions using MCQ ID
//         const skippedQuestions = mcqs
//             .map((mcq, index) => studentAnswers[mcq._id] ? null : index + 1) // ✅ Use MCQ ID
//             .filter((q) => q !== null);

//         if (!hasFinishedIntentionally && skippedQuestions.length > 0) {
//             toast.error(`You have skipped ${skippedQuestions.length} questions.`);
//             alert(`Please answer all questions before submitting. Skipped: ${skippedQuestions.join(', ')}`);
//             return;
//         }

//         setIsTestRunning(false);
//         setTestFinished(true);
//         setIsTimerRunning(false);
//         setIsTimerPaused(false);

//         const endTimeFinal = new Date();
//         const finalTotalPauseDuration = totalPauseDuration + (pauseStartTime ? Math.floor((new Date() - pauseStartTime) / 1000) : 0);
//         const finalTimeTaken = Math.floor((endTimeFinal - startTime - (finalTotalPauseDuration * 1000)) / 1000);

//         let score = 0;
//         // ✅ FIXED: Create attemptedQuestions using MCQ ID
//         const attemptedQuestions = mcqs.map((mcq) => {
//             const selectedAnswerText = studentAnswers[mcq._id] || null; // ✅ Use MCQ ID
//             let selectedOptionLetter = null;

//             if (selectedAnswerText) {
//                 mcq.options.forEach((optionText, i) => {
//                     if (optionText && selectedAnswerText && optionText.trim().toLowerCase() === selectedAnswerText.trim().toLowerCase()) {
//                         selectedOptionLetter = String.fromCharCode(65 + i);
//                     }
//                 });
//             }

//             if (selectedOptionLetter === mcq.answer) {
//                 score++;
//             }

//             return {
//                 question: mcq._id,
//                 selectedAnswer: selectedAnswerText,
//                 isCorrect: selectedOptionLetter === mcq.answer
//             };
//         });

//         try {
//             if (!auth?.user?._id) {
//                 toast.error('You must be logged in to submit a test.');
//                 navigate('/login');
//                 return;
//             }

//             const user = auth.user._id;
//             const payload = {
//                 user,
//                 test: test._id,
//                 attemptedQuestions,
//                 startTime: startTime,
//                 endTime: endTimeFinal,
//                 timeTaken: finalTimeTaken,
//                 score,
//                 totalPauseDuration: finalTotalPauseDuration,
//             };

//             let response;
//             if (attemptId) {
//                 response = await axios.put(`${API_URL}/api/v1/attempts/update-test-attempt/${attemptId}`, payload);
//             } else {
//                 response = await axios.post(`${API_URL}/api/v1/attempts/save-test-attempt`, payload);
//                 setAttemptId(response.data.attempt._id);
//             }

//             if (response.status === 200 || response.status === 201) {
//                 localStorage.removeItem(`test_${slug}_user_${auth.user._id}_offline`);
//                 toast.success('Test finished and results submitted!');
//                 setTimeout(() => {
//                     navigate(`/student/test-mcqs-result/${slug}`, {
//                         state: {
//                             mcqs,
//                             studentAnswers,
//                             score,
//                             duration: test?.testDuration,
//                             timeTaken: finalTimeTaken,
//                             totalQuestions: mcqs.length
//                         }
//                     });
//                 }, 500);
//             } else {
//                 console.error('Backend returned an error during final submission:', response);
//                 toast.error('Failed to submit test. Please try again.');
//             }
//         } catch (error) {
//             console.error('Error during final test submission:', error);
//             toast.error('Failed to submit test due to network error.');
//             setTestFinished(true);
//         }
//     };

//     // --- Time Formatting Utilities ---
//     const formatTimeDisplay = (seconds) => {
//         const minutes = Math.floor(seconds / 60);
//         const remainingSeconds = seconds % 60;
//         const formattedMinutes = String(minutes).padStart(1, '0');
//         const formattedSeconds = String(remainingSeconds).padStart(2, '0');
//         return `${formattedMinutes}:${formattedSeconds}`;
//     };

//     // --- Fullscreen and Keyboard Event Prevention ---
//     const preventFullScreen = useCallback(() => {
//         if (isFullScreenDisabled) {
//             if (document.fullscreenElement) {
//                 document.exitFullscreen().catch(() => { });
//             }
//         }
//     }, [isFullScreenDisabled]);

//     useEffect(() => {
//         document.addEventListener('fullscreenchange', preventFullScreen);
//         document.addEventListener('keydown', handleKeyDown);
//         window.addEventListener('beforeunload', handleBeforeUnload);

//         return () => {
//             document.removeEventListener('fullscreenchange', preventFullScreen);
//             document.removeEventListener('keydown', handleKeyDown);
//             window.removeEventListener('beforeunload', handleBeforeUnload);
//         };
//     }, [preventFullScreen, isFullScreenDisabled]);

//     const handleBeforeUnload = (event) => {
//         if (isTestRunning && !testFinished && isOnline) {
//             event.preventDefault();
//             event.returnValue = 'Are you sure you want to leave? Your test progress might not be saved.';
//             saveDataForContinue();
//         }
//     };

//     const handleKeyDown = (event) => {
//         if (isFullScreenDisabled) {
//             const forbiddenKeys = [
//                 { ctrl: true, key: 'c' }, { ctrl: true, key: 'v' }, { ctrl: true, key: 'x' },
//                 { meta: true, key: 'c' }, { meta: true, key: 'v' }, { meta: true, key: 'x' },
//                 { key: 'F12' },
//                 { ctrl: true, shift: true, key: 'i' }, { ctrl: true, shift: true, key: 'j' }, { ctrl: true, shift: true, key: 'c' },
//                 { meta: true, alt: true, key: 'j' }
//             ];

//             forbiddenKeys.forEach(rule => {
//                 if (((rule.ctrl && event.ctrlKey) || (!rule.ctrl && !event.ctrlKey)) &&
//                     ((rule.meta && event.metaKey) || (!rule.meta && !event.metaKey)) &&
//                     ((rule.shift && event.shiftKey) || (!rule.shift && !event.shiftKey)) &&
//                     ((rule.alt && event.altKey) || (!rule.alt && !event.altKey))
//                 ) {
//                     if (event.key === rule.key) {
//                         event.preventDefault();
//                     }
//                 }
//             });
//         }
//     };

//     // --- Helper Functions for Resuming Test (FIXED: Handle MCQ ID-based answers) ---
//     const buildStudentAnswers = (attemptedQuestions) => {
//         const answers = {};
//         attemptedQuestions.forEach((item) => {
//             // ✅ FIXED: Store answers by question ID, not index
//             answers[item.question] = item.selectedAnswer;
//         });
//         return answers;
//     };

//     const findFirstUnansweredIndex = (mcqs, studentAnswers) => {
//         for (let i = 0; i < mcqs.length; i++) {
//             const mcqId = mcqs[i]._id;
//             if (!studentAnswers.hasOwnProperty(mcqId) || studentAnswers[mcqId] === null || studentAnswers[mcqId] === undefined) {
//                 return i;
//             }
//         }
//         return mcqs.length > 0 ? mcqs.length - 1 : 0;
//     };

//     // --- Effect for Hydrating State from Saved Data (Local or Server) ---
//     useEffect(() => {
//         if (testResults && mcqs.length > 0 && !isContinuing && !testFinished) {
//             const totalAnsweredFromResults = testResults.attemptedQuestions ? 
//                 testResults.attemptedQuestions.filter(item => item.selectedAnswer !== null && item.selectedAnswer !== undefined).length : 0;

//             if (totalAnsweredFromResults < mcqs.length && testResults.score === undefined && !hasFinishedIntentionally) {
//                 setCanContinue(true);
//                 const savedAnswers = buildStudentAnswers(testResults.attemptedQuestions || []);
//                 const calculatedTimeTaken = Math.floor((new Date() - new Date(testResults.startTime)) / 1000);
//                 const effectiveRemainingTime = Math.max(0, (test?.testDuration * 60 || 0) - calculatedTimeTaken - (testResults.totalPauseDuration || 0));

//                 setSavedAttemptData({
//                     studentAnswers: savedAnswers,
//                     remainingTime: effectiveRemainingTime,
//                     startTime: testResults.startTime,
//                     currentQuestionIndex: findFirstUnansweredIndex(mcqs, savedAnswers),
//                     totalPauseDuration: testResults.totalPauseDuration || 0,
//                 });
//                 setStudentAnswers(savedAnswers);
//                 setRemainingTime(effectiveRemainingTime);
//                 setCurrentQuestionIndex(findFirstUnansweredIndex(mcqs, savedAnswers));
//                 setTotalPauseDuration(testResults.totalPauseDuration || 0);
//                 setStartTime(new Date(testResults.startTime));

//             } else {
//                 setCanContinue(false);
//                 if (testResults.score !== undefined && testResults.attemptedQuestions?.length === mcqs.length) {
//                     setTestFinished(true);
//                 }
//             }
//         } else if (!testResults && mcqs.length > 0 && savedAttemptData) {
//         } else {
//             setCanContinue(false);
//         }
//     }, [testResults, mcqs, test?.testDuration, isOnline, hasFinishedIntentionally, isContinuing, savedAttemptData]);

//     // --- Render Question Content (Image or Text) ---
//     const renderQuestionContent = (mcq) => {
//         if (mcq.questionImage) {
//             return <img src={mcq.questionImage} alt="Question" className="img-fluid mb-2" style={{ maxWidth: '400px' }} />
//         }
//         return <h5 className="questionText">{mcq.questionText}</h5>;
//     };

//     // --- Loading State Display ---
//     if (isLoading) {
//         return <StudentLayout title="Loading...">
//             <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
//                 <Spin size="large" />
//             </div>
//         </StudentLayout>;
//     }

//     // --- Error State (No Test Found) ---
//     if (!test) {
//         return <StudentLayout title="Error">
//             <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
//                 <p>Test not found or could not be loaded.</p>
//             </div>
//         </StudentLayout>;
//     }

//     const isTestTrulyFinished = testFinished || (testResults && testResults.score !== undefined);
//     const showContinueButton = canContinue && isOnline && savedAttemptData && !isContinuing;
//     const showViewAnswersButton = test?.showAnswers && isTestTrulyFinished && !showContinueButton;

//     if (attempted || savedAttemptData) {
//         if (!isContinuing) {
//             return (
//                 <StudentLayout title={`${test.name} Test`}>
//                     <div className="container mt-4">
//                         <p>You have previously interacted with this test.</p>
//                         <div className="d-flex gap-2">
//                             {showContinueButton && (
//                                 <button
//                                     className='btn btn-success'
//                                     onClick={() => {
//                                         if (savedAttemptData) {
//                                             setStudentAnswers(savedAttemptData.studentAnswers || {});
//                                             setRemainingTime(savedAttemptData.remainingTime || 0);
//                                             setCurrentQuestionIndex(savedAttemptData.currentQuestionIndex || 0);
//                                             setTotalPauseDuration(savedAttemptData.totalPauseDuration || 0);
//                                             setStartTime(savedAttemptData.startTime ? new Date(savedAttemptData.startTime) : new Date());
//                                         }

//                                         setAttempted(false);
//                                         setIsContinuing(true);
//                                         setIsTestRunning(true);
//                                         setIsTimerRunning(true);
//                                         setIsTimerPaused(false);
//                                         setIsFullScreenDisabled(false);
//                                         toast.success('Continuing your test...');
//                                     }}
//                                 >
//                                     Continue Test
//                                 </button>
//                             )}
//                             {showViewAnswersButton && (
//                                 <button className='btn btn-primary mx-4'>
//                                     <NavLink to={`/student/test-mcqs-answers/${slug}`} className="NavLink">
//                                         View Answers
//                                     </NavLink>
//                                 </button>
//                             )}
//                             <button
//                                 className="btn btn-warning"
//                                 onClick={() => {
//                                     const confirmReattempt = window.confirm('Are you sure you want to reattempt the test? Your previous progress will be cleared.');
//                                     if (confirmReattempt) {
//                                         localStorage.removeItem(`test_${slug}_user_${auth.user._id}_offline`);
//                                         setAttemptId(null);
//                                         setAttempted(false);
//                                         setStudentAnswers({});
//                                         setCurrentQuestionIndex(0);
//                                         setTimer(0);
//                                         setRemainingTime(test?.testDuration * 60 || 0);
//                                         setStartTime(new Date());
//                                         setTotalPauseDuration(0);
//                                         setPauseStartTime(null);
//                                         setIsTestRunning(true);
//                                         setTestFinished(false);
//                                         setMcqs([]);
//                                         setIsReinitializing(true);
//                                         setIsTimerRunning(true);
//                                         setIsTimerPaused(false);
//                                         setIsFullScreenDisabled(false);
//                                         setIsContinuing(false);
//                                         setTest(null);
//                                         setHasFinishedIntentionally(false);
//                                         setTestResults(null);
//                                         setCanContinue(false);
//                                         setSavedAttemptData(null);
//                                         toast.success("Test reset! You can start again.");
//                                     }
//                                 }}
//                             >
//                                 Reattempt
//                             </button>

//                             {!showContinueButton && !showViewAnswersButton && (
//                                 <p>This test has been completed and answers are not available, or it cannot be continued.</p>
//                             )}
//                         </div>
//                     </div>
//                 </StudentLayout>
//             );
//         }
//     }

//     return (
//         <>
//             {/* Watermark */}
//             <div className="watermarkText">MEDIX</div>

//             {/* Main Content */}
//             <div className="pageContainer mt-4">
//                 <div className='mcqsPageTopBar'>
//                     <button className='roundBtn Gobackbtn' onClick={handleGoBack} disabled={testFinished}>
//                         <FaArrowLeft />
//                     </button>
//                     <div>
//                         <button
//                             className="mcqsPageTopBar-btn"
//                             onClick={handlePauseResumeTimer}
//                             disabled={!isOnline || testFinished}
//                         >
//                             {isTimerPaused ? "Resume" : "Pause"}
//                         </button>
//                     </div>
//                 </div>

//                 <div className="d-flex justify-content-between align-items-center mb-3 pt-4">
//                     <div className='mcqIdentityPoints'>
//                         <span className='mcqIdentityPoint-1'>{test?.name}</span>
//                         <span className='mcqIdentityPoint-3'>Q - &nbsp;{currentQuestionIndex + 1}</span>
//                     </div>
//                     <div className='vibrant'>
//                         <span>Time: {testFinished ? "0:00" : formatTimeDisplay(remainingTime)}</span>
//                         {!isOnline && <span className="text-danger ml-2"> (Offline)</span>}
//                     </div>
//                 </div>

//                 <div className={`${isFullScreenDisabled ? 'disabled-overlay' : ''}`}>
//                     {!isOnline && (
//                         <div className="alert alert-warning">
//                             Internet connection is currently lost. Your progress will be saved locally. The timer is paused.
//                         </div>
//                     )}

//                     {mcqs[currentQuestionIndex] && !isReinitializing && (
//                         <div>
//                             {renderQuestionContent(mcqs[currentQuestionIndex])}
//                             <p className='mx-1'> ❓ Question &nbsp;{currentQuestionIndex + 1} out of {mcqs.length} </p>

//                             <div className="mt-3">
//                                 {mcqs[currentQuestionIndex].options &&
//                                     mcqs[currentQuestionIndex].options.map((option, optionIndex) => {
//                                         const currentMcq = mcqs[currentQuestionIndex];
//                                         // ✅ FIXED: Check selected answer using MCQ ID
//                                         const isSelected = studentAnswers[currentMcq._id] === option;

//                                         return (
//                                             <div
//                                                 key={optionIndex}
//                                                 className={`form-check optionContainer ${isSelected ? 'selected' : ''}`}
//                                                 onClick={() => isOnline && !isTimerPaused && !testFinished && handleAnswerSelection(option)}
//                                             >
//                                                 <input
//                                                     className="form-check-input"
//                                                     type="radio"
//                                                     name={`question-${currentQuestionIndex}`}
//                                                     id={`option-${currentQuestionIndex}-${optionIndex}`}
//                                                     value={option}
//                                                     checked={isSelected}
//                                                     onChange={() => { }}
//                                                     disabled={isTimerPaused || testFinished || !isOnline}
//                                                 />
//                                                 <label
//                                                     className="form-check-label"
//                                                     htmlFor={`option-${currentQuestionIndex}-${optionIndex}`}
//                                                 >
//                                                     {option}
//                                                 </label>
//                                             </div>
//                                         );
//                                     })}
//                             </div>
//                         </div>
//                     )}

//                     <div className="mcqPageBottomBar mt-3">
//                         <div>
//                             <button
//                                 className="btn btn-primary"
//                                 onClick={handlePreviousQuestion}
//                                 disabled={currentQuestionIndex === 0 || isTimerPaused || testFinished || !isOnline}
//                             >
//                                 ❰ &nbsp; Previous
//                             </button>

//                             <span className='counterButton'>
//                                 {currentQuestionIndex + 1} / {mcqs.length}
//                             </span>

//                             {currentQuestionIndex === mcqs.length - 1 ? (
//                                 <button
//                                     className="btn btn-success"
//                                     onClick={() => {
//                                         setHasFinishedIntentionally(true);
//                                         handleFinishTest();
//                                     }}
//                                     disabled={isTimerPaused || testFinished || !isOnline}
//                                 >
//                                     Finish
//                                 </button>
//                             ) : (
//                                 <button
//                                     className="btn btn-primary"
//                                     onClick={handleNextQuestion}
//                                     disabled={currentQuestionIndex === mcqs.length - 1 || isTimerPaused || testFinished || !isOnline}
//                                 >
//                                     Next &nbsp; ❱
//                                 </button>
//                             )}
//                         </div>
//                     </div>
//                 </div>
//             </div>
//         </>
//     );
// };

// export default TopicTests;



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

const TopicTests = () => {
    const { slug } = useParams();
    const navigate = useNavigate();
    const [test, setTest] = useState(null);
    const [mcqs, setMcqs] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [studentAnswers, setStudentAnswers] = useState({});
    const [remainingTime, setRemainingTime] = useState(0);
    const [isTestRunning, setIsTestRunning] = useState(true);
    const [startTime, setStartTime] = useState(null);
    const [auth] = useContext(AuthContext);
    const [attempted, setAttempted] = useState(false);
    const [attemptId, setAttemptId] = useState(null);
    const [testFinished, setTestFinished] = useState(false);
    const [timer, setTimer] = useState(0);
    const [isTimerRunning, setIsTimerRunning] = useState(true);
    const [isTimerPaused, setIsTimerPaused] = useState(false);
    const [pauseStartTime, setPauseStartTime] = useState(null);
    const [totalPauseDuration, setTotalPauseDuration] = useState(0);
    const [isFullScreenDisabled, setIsFullScreenDisabled] = useState(false);
    const [canContinue, setCanContinue] = useState(false);
    const [savedAttemptData, setSavedAttemptData] = useState(null);
    const [testResults, setTestResults] = useState(null);
    const [hasFinishedIntentionally, setHasFinishedIntentionally] = useState(false);
    const [isContinuing, setIsContinuing] = useState(false);
    const [isReinitializing, setIsReinitializing] = useState(false);
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const justReconnectedRef = React.useRef(false);

    // Enhanced MCQ Features
    const [flaggedQuestions, setFlaggedQuestions] = useState(new Set());
    const [favoriteQuestions, setFavoriteQuestions] = useState(new Set());
    const [eliminatedOptions, setEliminatedOptions] = useState({});
    const [eliminationMode, setEliminationMode] = useState(false);
    const [viewedQuestions, setViewedQuestions] = useState(new Set([0]));
    const [showNavigator, setShowNavigator] = useState(false);
    const [filterStatus, setFilterStatus] = useState('all');
    const [showInstructions, setShowInstructions] = useState(true);
    const [timerDisabledByChoice, setTimerDisabledByChoice] = useState(false);

    // --- Custom Popup States ---
    const [showFinishConfirm, setShowFinishConfirm] = useState(false);
    const [showSkippedWarning, setShowSkippedWarning] = useState(false);
    const [skippedQuestionsList, setSkippedQuestionsList] = useState([]);
    const [showReattemptConfirm, setShowReattemptConfirm] = useState(false);

    // --- Offline Protection (same pattern as Quiz Builder) ---
    useEffect(() => {
        const handleOnline = () => {
            justReconnectedRef.current = true;
            setIsOnline(true);
            if (isTimerPaused && !testFinished) {
                setIsTimerPaused(false);
                setIsTimerRunning(true);
                toast.success('Back online. Test resumed.');
            }
            setTimeout(() => {
                justReconnectedRef.current = false;
            }, 1500);
        };

        const handleOffline = () => {
            setIsOnline(false);
            if (!testFinished) {
                setIsTimerPaused(true);
                setIsTimerRunning(false);
                toast.error('Offline: Test paused. Timer stopped.');
            }
        };

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, [isTimerPaused, testFinished]);



    const handleGoBack = () => {
        setShowFinishConfirm(true);
    };

    const confirmFinishTest = () => {
        setShowFinishConfirm(false);
        setHasFinishedIntentionally(true);
        handleFinishTest();
    };

    const handleReattempt = () => {
        setShowReattemptConfirm(false);
        localStorage.removeItem(`test_${slug}_user_${auth.user._id}_offline`);
        setAttemptId(null);
        setAttempted(false);
        setStudentAnswers({});
        setCurrentQuestionIndex(0);
        setTimer(0);
        setRemainingTime(test?.testDuration * 60 || 0);
        setStartTime(new Date());
        setTotalPauseDuration(0);
        setPauseStartTime(null);
        setIsTestRunning(true);
        setTestFinished(false);
        setMcqs([]);
        setIsReinitializing(true);
        setIsTimerRunning(true);
        setIsTimerPaused(false);
        setIsFullScreenDisabled(false);
        setIsContinuing(false);
        setTest(null);
        setHasFinishedIntentionally(false);
        setTestResults(null);
        setCanContinue(false);
        setSavedAttemptData(null);
        toast.success("Test reset! You can start again.");
    };

    // --- Fetching Test Result (for already attempted tests) ---
    const fetchTestResult = async () => {
        setIsLoading(true);
        try {
            const response = await axios.get(
                `${API_URL}/api/v1/attempts/test-attempts/result/${slug}`,
                {
                    headers: {
                        'Cache-Control': 'no-cache, no-store, must-revalidate',
                        'Pragma': 'no-cache',
                        'Expires': '0',
                    },
                    params: { userId: auth?.user?._id }
                }
            );
            setTestResults(response.data.attempt);
        } catch (error) {
            console.error("Error fetching test results:", error);
        } finally {
            setIsLoading(false);
        }
    };

    // --- Check Test Attempt Status on Load ---
    useEffect(() => {
        const fetchAttemptStatus = async () => {
            if (auth?.user?._id) {
                const offlineData = localStorage.getItem(`test_${slug}_user_${auth.user._id}_offline`);

                // Check for local offline data first
                if (offlineData) {
                    try {
                        const parsedData = JSON.parse(offlineData);
                        setCanContinue(true);
                        setSavedAttemptData({
                            studentAnswers: parsedData.studentAnswers,
                            remainingTime: parsedData.remainingTime,
                            startTime: parsedData.startTime ? new Date(parsedData.startTime) : new Date(),
                            currentQuestionIndex: parsedData.currentQuestionIndex,
                            totalPauseDuration: parsedData.totalPauseDuration,
                        });

                        if (!isContinuing) {
                            toast.success('Previous progress found locally. You can continue.');
                        }
                    } catch (error) {
                        console.error('Error parsing saved data:', error);
                        localStorage.removeItem(`test_${slug}_user_${auth.user._id}_offline`);
                    }
                }

                // If not continuing from local, check server for existing attempt
                if (!isContinuing) {
                    try {
                        const response = await axios.get(`${API_URL}/api/v1/attempts/check-test-attempted/${slug}`, {
                            params: { userId: auth.user._id },
                        });
                        if (response.data.attempted) {
                            setAttempted(true);
                            setAttemptId(response.data.attemptId);
                            await fetchTestResult();
                        }
                    } catch (error) {
                        console.error('Error checking attempt status:', error);
                    }
                }
            }
        };
        fetchAttemptStatus();
    }, [slug, auth?.user?._id, isContinuing]);

    // --- Fetch Test and MCQs Data ---
    useEffect(() => {
        const fetchTestAndMcqs = async () => {
            setIsLoading(true);
            try {
                const testResponse = await axios.get(`${API_URL}/api/v1/test/get-test/${slug}`);
                const testData = testResponse.data.test;
                setTest(testData);

                if (testData.mcqs && testData.mcqs.length > 0) {
                    // ✅ Use batch loader for optimized MCQ fetching
                    const mcqIds = testData.mcqs.map(mcq => mcq._id);
                    const fetchedMcqs = await loadAllMCQsInBatches({ ids: mcqIds });
                    setMcqs(fetchedMcqs);

                    if (!canContinue && !isContinuing) {
                        const durationInSeconds = testData.testDuration * 60;
                        setRemainingTime(durationInSeconds);
                        setStartTime(new Date());
                    }

                    setIsReinitializing(false);
                }

            } catch (error) {
                toast.error('Failed to fetch test or MCQs.');
                console.error('Error fetching test or MCQs:', error);
            } finally {
                setIsLoading(false);
            }
        };

        if (!test && !isContinuing) {
            fetchTestAndMcqs();
        }
    }, [slug, test, isContinuing, canContinue]);

    // --- Timer Logic ---
    useEffect(() => {
        let interval;
        if (isTestRunning && remainingTime > 0 && startTime && !isTimerPaused && isOnline && !showInstructions) {
            interval = setInterval(() => {
                setRemainingTime((prevTime) => prevTime - 1);
            }, 1000);
        } else if (remainingTime <= 0 && isTestRunning && startTime && !testFinished && !isTimerPaused && isOnline && !justReconnectedRef.current && !showInstructions) {
            // Timer expired — auto-submit
            setHasFinishedIntentionally(true);
            handleFinishTest(true);
            setRemainingTime(0);
            setTestFinished(true);
        }
        return () => clearInterval(interval);
    }, [isTestRunning, remainingTime, startTime, isTimerPaused, isOnline, testFinished, showInstructions]);

    useEffect(() => {
        let interval;
        if (isTimerRunning && !isTimerPaused && isOnline) {
            interval = setInterval(() => {
                setTimer((prevTimer) => prevTimer + 1);
            }, 1000);
        } else if (!isOnline || isTimerPaused) {
            clearInterval(interval);
        }
        return () => clearInterval(interval);
    }, [isTimerRunning, isTimerPaused, isOnline]);

    // --- Question Navigation and Answer Selection ---
    const handleAnswerSelection = (option) => {
        if (!isTimerPaused && !testFinished) {
            const currentMcq = mcqs[currentQuestionIndex];
            if (!currentMcq?._id) return;

            setStudentAnswers({
                ...studentAnswers,
                [currentMcq._id]: option,
            });
            saveDataForContinue();
        }
    };

    const handleNextQuestion = () => {
        if (!isTimerPaused && currentQuestionIndex < mcqs.length - 1 && !testFinished) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
            saveDataForContinue();
        }
    };

    const handlePreviousQuestion = () => {
        if (!isTimerPaused && currentQuestionIndex > 0 && !testFinished) {
            setCurrentQuestionIndex(currentQuestionIndex - 1);
            saveDataForContinue();
        }
    };

    // --- Pause/Resume Timer ---
    const handlePauseResumeTimer = () => {
        if (testFinished) return;
        setIsTimerPaused(prevState => !prevState);
        setIsFullScreenDisabled(!isTimerPaused);
        if (!isTimerPaused) {
            setPauseStartTime(new Date());
            toast.success('Test paused. You can resume when ready.');
        } else {
            if (pauseStartTime) {
                const pauseDuration = Math.floor((new Date() - pauseStartTime) / 1000);
                setTotalPauseDuration(prevDuration => prevDuration + pauseDuration);
                setPauseStartTime(null);
            }
            toast.success('Test resumed.');
        }
        saveDataForContinue();
    };

    // --- Save Progress for Continuation ---
    const saveDataForContinue = async () => {
        if (!test || !auth?.user?._id || testFinished) {
            return false;
        }
        const currentTime = new Date();
        const actualTimeTakenSoFar = Math.floor(
            (currentTime - startTime - (pauseStartTime ? (currentTime - pauseStartTime) : 0) - totalPauseDuration * 1000) / 1000
        );

        const attemptedQuestions = mcqs.map((mcq) => {
            const selectedAnswerText = studentAnswers[mcq._id] || null;
            return {
                question: mcq._id,
                selectedAnswer: selectedAnswerText,
            };
        });

        const saveData = {
            currentQuestionIndex,
            studentAnswers,
            remainingTime,
            startTime: startTime ? startTime.toISOString() : null,
            totalPauseDuration,
            attemptedQuestions: attemptedQuestions,
            testSlug: slug,
            testId: test._id
        };

        // Always save locally first
        localStorage.setItem(`test_${slug}_user_${auth.user._id}_offline`, JSON.stringify(saveData));



        try {
            let response;
            const payload = {
                user: auth.user._id,
                test: test._id,
                attemptedQuestions,
                startTime: startTime,
                timeTaken: actualTimeTakenSoFar,
                totalPauseDuration: totalPauseDuration + (pauseStartTime ? Math.floor((new Date() - pauseStartTime) / 1000) : 0),
            };

            if (attemptId) {
                response = await axios.put(`${API_URL}/api/v1/attempts/update-test-attempt/${attemptId}`, payload);
            } else {
                response = await axios.post(`${API_URL}/api/v1/attempts/save-test-attempt`, payload);
                setAttemptId(response.data.attempt._id);
            }

            // Only remove local storage if server save was successful
            if (response.status === 200 || response.status === 201) {
                localStorage.removeItem(`test_${slug}_user_${auth.user._id}_offline`);
            }
            return true;
        } catch (error) {
            console.error('Error saving test progress:', error);
            toast.error('Could not save progress to server, saved locally.');
            return false;
        }
    };

    // --- Final Test Submission ---
    const handleFinishTest = async (forceSubmit = false) => {
        if (!test || testFinished) {
            return;
        }

        // Check for skipped questions (skip this check if force-submitting, e.g. timer expired)
        const skippedQuestions = mcqs
            .map((mcq, index) => studentAnswers[mcq._id] ? null : index + 1)
            .filter((q) => q !== null);

        if (!forceSubmit && !hasFinishedIntentionally && skippedQuestions.length > 0) {
            toast.error(`You have skipped ${skippedQuestions.length} questions.`);
            setSkippedQuestionsList(skippedQuestions);
            setShowSkippedWarning(true);
            return;
        }

        setIsTestRunning(false);
        setTestFinished(true);
        setIsTimerRunning(false);
        setIsTimerPaused(false);

        const endTimeFinal = new Date();
        const finalTotalPauseDuration = totalPauseDuration + (pauseStartTime ? Math.floor((new Date() - pauseStartTime) / 1000) : 0);
        const finalTimeTaken = Math.floor((endTimeFinal - startTime - (finalTotalPauseDuration * 1000)) / 1000);

        let score = 0;
        const attemptedQuestions = mcqs.map((mcq) => {
            const selectedAnswerText = studentAnswers[mcq._id] || null;
            let selectedOptionLetter = null;

            if (selectedAnswerText) {
                mcq.options.forEach((optionText, i) => {
                    if (optionText && selectedAnswerText && optionText.trim().toLowerCase() === selectedAnswerText.trim().toLowerCase()) {
                        selectedOptionLetter = String.fromCharCode(65 + i);
                    }
                });
            }

            if (selectedOptionLetter === mcq.answer) {
                score++;
            }

            return {
                question: mcq._id,
                selectedAnswer: selectedAnswerText,
                isCorrect: selectedOptionLetter === mcq.answer
            };
        });

        try {
            if (!auth?.user?._id) {
                toast.error('You must be logged in to submit a test.');
                navigate('/login');
                return;
            }

            const user = auth.user._id;
            const payload = {
                user,
                test: test._id,
                attemptedQuestions,
                startTime: startTime,
                endTime: endTimeFinal,
                timeTaken: finalTimeTaken,
                score,
                totalPauseDuration: finalTotalPauseDuration,
            };

            let response;
            if (attemptId) {
                response = await axios.put(`${API_URL}/api/v1/attempts/update-test-attempt/${attemptId}`, payload);
            } else {
                response = await axios.post(`${API_URL}/api/v1/attempts/save-test-attempt`, payload);
                setAttemptId(response.data.attempt._id);
            }

            if (response.status === 200 || response.status === 201) {
                localStorage.removeItem(`test_${slug}_user_${auth.user._id}_offline`);
                toast.success('Test finished and results submitted!');
                setTimeout(() => {
                    navigate(`/student/test-mcqs-result/${slug}`, {
                        state: {
                            mcqs,
                            studentAnswers,
                            score,
                            duration: test?.testDuration,
                            timeTaken: finalTimeTaken,
                            totalQuestions: mcqs.length
                        }
                    });
                }, 500);
            } else {
                console.error('Backend returned an error during final submission:', response);
                toast.error('Failed to submit test. Please try again.');
            }
        } catch (error) {
            console.error('Error during final test submission:', error);
            toast.error('Failed to submit test due to network error.');
            setTestFinished(true);
        }
    };

    // --- Time Formatting Utilities ---
    const formatTimeDisplay = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        const formattedMinutes = String(minutes).padStart(1, '0');
        const formattedSeconds = String(remainingSeconds).padStart(2, '0');
        return `${formattedMinutes}:${formattedSeconds}`;
    };

    // --- Fullscreen and Keyboard Event Prevention ---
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
        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            document.removeEventListener('fullscreenchange', preventFullScreen);
            document.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, [preventFullScreen, isFullScreenDisabled]);

    const handleBeforeUnload = (event) => {
        if (isTestRunning && !testFinished) {
            event.preventDefault();
            event.returnValue = 'Are you sure you want to leave? Your test progress might not be saved.';
            saveDataForContinue();
        }
    };

    const handleKeyDown = (event) => {
        if (isFullScreenDisabled) {
            const forbiddenKeys = [
                { ctrl: true, key: 'c' }, { ctrl: true, key: 'v' }, { ctrl: true, key: 'x' },
                { meta: true, key: 'c' }, { meta: true, key: 'v' }, { meta: true, key: 'x' },
                { key: 'F12' },
                { ctrl: true, shift: true, key: 'i' }, { ctrl: true, shift: true, key: 'j' }, { ctrl: true, shift: true, key: 'c' },
                { meta: true, alt: true, key: 'j' }
            ];

            forbiddenKeys.forEach(rule => {
                if (((rule.ctrl && event.ctrlKey) || (!rule.ctrl && !event.ctrlKey)) &&
                    ((rule.meta && event.metaKey) || (!rule.meta && !event.metaKey)) &&
                    ((rule.shift && event.shiftKey) || (!rule.shift && !event.shiftKey)) &&
                    ((rule.alt && event.altKey) || (!rule.alt && !event.altKey))
                ) {
                    if (event.key === rule.key) {
                        event.preventDefault();
                    }
                }
            });
        }
    };

    // --- Helper Functions for Resuming Test ---
    const buildStudentAnswers = (attemptedQuestions) => {
        const answers = {};
        attemptedQuestions.forEach((item) => {
            answers[item.question] = item.selectedAnswer;
        });
        return answers;
    };

    const findFirstUnansweredIndex = (mcqs, studentAnswers) => {
        for (let i = 0; i < mcqs.length; i++) {
            const mcqId = mcqs[i]._id;
            if (!studentAnswers.hasOwnProperty(mcqId) || studentAnswers[mcqId] === null || studentAnswers[mcqId] === undefined) {
                return i;
            }
        }
        return mcqs.length > 0 ? mcqs.length - 1 : 0;
    };

    // --- Effect for Hydrating State from Saved Data (Local or Server) ---
    useEffect(() => {
        if (testResults && mcqs.length > 0 && !isContinuing && !testFinished) {
            const totalAnsweredFromResults = testResults.attemptedQuestions ?
                testResults.attemptedQuestions.filter(item => item.selectedAnswer !== null && item.selectedAnswer !== undefined).length : 0;

            if (totalAnsweredFromResults < mcqs.length && testResults.score === undefined && !hasFinishedIntentionally) {
                setCanContinue(true);
                const savedAnswers = buildStudentAnswers(testResults.attemptedQuestions || []);
                const calculatedTimeTaken = Math.floor((new Date() - new Date(testResults.startTime)) / 1000);
                const effectiveRemainingTime = Math.max(0, (test?.testDuration * 60 || 0) - calculatedTimeTaken - (testResults.totalPauseDuration || 0));

                setSavedAttemptData({
                    studentAnswers: savedAnswers,
                    remainingTime: effectiveRemainingTime,
                    startTime: testResults.startTime,
                    currentQuestionIndex: findFirstUnansweredIndex(mcqs, savedAnswers),
                    totalPauseDuration: testResults.totalPauseDuration || 0,
                });
                setStudentAnswers(savedAnswers);
                setRemainingTime(effectiveRemainingTime);
                setCurrentQuestionIndex(findFirstUnansweredIndex(mcqs, savedAnswers));
                setTotalPauseDuration(testResults.totalPauseDuration || 0);
                setStartTime(new Date(testResults.startTime));

            } else {
                setCanContinue(false);
                if (testResults.score !== undefined && testResults.attemptedQuestions?.length === mcqs.length) {
                    setTestFinished(true);
                }
            }
        } else if (!testResults && mcqs.length > 0 && savedAttemptData) {
            // Handle case when there's saved data but no test results
        } else {
            setCanContinue(false);
        }
    }, [testResults, mcqs, test?.testDuration, hasFinishedIntentionally, isContinuing, savedAttemptData]);

    // --- Render Question Content (Image or Text) ---
    const renderQuestionContent = (mcq) => {
        if (mcq.questionImage) {
            return <img src={mcq.questionImage} alt="Question" className="img-fluid mb-2" style={{ maxWidth: '400px' }} />
        }
        return <h5 className="questionText">{mcq.questionText}</h5>;
    };

    // Track viewed questions
    useEffect(() => {
        setViewedQuestions(prev => new Set(prev).add(currentQuestionIndex));
    }, [currentQuestionIndex]);

    // Load saved question states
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

    // --- Loading State Display ---
    if (isLoading) {
        return <StudentLayout title="Loading...">
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
                <Spin size="large" />
            </div>
        </StudentLayout>;
    }

    // --- Error State (No Test Found) ---
    if (!test) {
        return <StudentLayout title="Error">
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
                <p>Test not found or could not be loaded.</p>
            </div>
        </StudentLayout>;
    }

    const isTestTrulyFinished = testFinished || (testResults && testResults.score !== undefined);
    const showContinueButton = canContinue && savedAttemptData && !isContinuing;
    const showViewAnswersButton = test?.showAnswers && isTestTrulyFinished && !showContinueButton;

    if (attempted || savedAttemptData) {
        if (!isContinuing) {
            return (
                <StudentLayout title={`${test.name} Test`}>
                    <div className="catpage-wrapper">
                        {/* Hero */}
                        <div className="catpage-hero">
                            <span className="catpage-hero-label">📝 Test</span>
                            <h1 className="catpage-hero-title">{test.name}</h1>
                            <p className="catpage-hero-desc">You have previously interacted with this test</p>
                        </div>

                        {/* Divider */}
                        <div className="catpage-divider">
                            <span className="catpage-divider-text">What would you like to do?</span>
                        </div>

                        {/* Action Cards */}
                        <div className="tspage-attempted-actions">
                            {showContinueButton && (
                                <button
                                    className="tspage-action-card tspage-action-continue"
                                    onClick={() => {
                                        if (savedAttemptData) {
                                            setStudentAnswers(savedAttemptData.studentAnswers || {});
                                            setRemainingTime(savedAttemptData.remainingTime || 0);
                                            setCurrentQuestionIndex(savedAttemptData.currentQuestionIndex || 0);
                                            setTotalPauseDuration(savedAttemptData.totalPauseDuration || 0);
                                            setStartTime(savedAttemptData.startTime ? new Date(savedAttemptData.startTime) : new Date());
                                        }
                                        setAttempted(false);
                                        setIsContinuing(true);
                                        setIsTestRunning(true);
                                        setIsTimerRunning(true);
                                        setIsTimerPaused(false);
                                        setIsFullScreenDisabled(false);
                                        toast.success('Continuing your test...');
                                    }}
                                >
                                    <span className="tspage-action-icon">▶️</span>
                                    <span className="tspage-action-label">Continue Test</span>
                                    <span className="tspage-action-hint">Resume where you left off</span>
                                </button>
                            )}
                            {showViewAnswersButton && (
                                <NavLink to={`/student/test-mcqs-answers/${slug}`} className="tspage-action-card tspage-action-view NavLink">
                                    <span className="tspage-action-icon">📊</span>
                                    <span className="tspage-action-label">View Answers</span>
                                    <span className="tspage-action-hint">Review correct answers</span>
                                </NavLink>
                            )}
                            <button
                                className="tspage-action-card tspage-action-reattempt"
                                onClick={() => setShowReattemptConfirm(true)}
                            >
                                <span className="tspage-action-icon">🔄</span>
                                <span className="tspage-action-label">Reattempt</span>
                                <span className="tspage-action-hint">Start fresh from scratch</span>
                            </button>
                        </div>

                        {!showContinueButton && !showViewAnswersButton && (
                            <p style={{ textAlign: 'center', fontSize: '0.75rem', opacity: 0.4, marginTop: '1.5rem' }}>
                                This test has been completed and answers are not available, or it cannot be continued.
                            </p>
                        )}
                    </div>

                    {/* === Reattempt Confirm Popup (inside attempted block) === */}
                    {showReattemptConfirm && (
                        <div className="mcq-instructions-overlay">
                            <div className="mcq-instructions-card" style={{ maxWidth: '420px' }}>
                                <div className="mcq-instructions-icon">🔄</div>
                                <h2 className="mcq-instructions-title" style={{ color: '#8b5cf6' }}>Reattempt Test?</h2>
                                <p style={{ textAlign: 'center', color: '#94a3b8', fontSize: '0.95rem', lineHeight: 1.6, margin: '0.5rem 0 1.5rem' }}>
                                    Your previous progress will be <strong style={{ color: '#f43f5e' }}>permanently cleared</strong>. You'll start fresh from Question 1.
                                </p>
                                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                                    <button
                                        className="mcq-instructions-start-btn"
                                        style={{ background: 'linear-gradient(135deg, #8b5cf6, #6366f1)', minWidth: '140px' }}
                                        onClick={handleReattempt}
                                    >
                                        🔄 Yes, Reattempt
                                    </button>
                                    <button
                                        className="mcq-instructions-start-btn"
                                        style={{ background: 'linear-gradient(135deg, #475569, #334155)', minWidth: '140px' }}
                                        onClick={() => setShowReattemptConfirm(false)}
                                    >
                                        ✗ Cancel
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                </StudentLayout >);
        }
    }

    // Enhanced MCQ helper functions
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
            if (newSet.has(optionIndex)) newSet.delete(optionIndex);
            else newSet.add(optionIndex);
            return { ...prev, [questionIndex]: newSet };
        });
    };

    const getQuestionStateClass = (index) => {
        let classes = [];
        if (index === currentQuestionIndex) classes.push('current');
        if (studentAnswers[mcqs[index]?._id]) classes.push('attempted');
        else if (viewedQuestions.has(index) && index !== currentQuestionIndex) classes.push('skipped');
        if (flaggedQuestions.has(index)) classes.push('flagged');
        return classes.join(' ');
    };

    const jumpToQuestion = (index) => {
        setCurrentQuestionIndex(index);
        setViewedQuestions(prev => new Set(prev).add(index));
    };


    const currentMcq = mcqs[currentQuestionIndex];

    return (
        <div style={{
            minHeight: '100vh',
            background: 'var(--color-bg)',
            position: 'relative',
            overflow: 'visible'
        }}>
            {/* Watermark */}
            <div className="watermarkText">MEDIX</div>

            {/* Instructions Popup */}
            {showInstructions && test && mcqs.length > 0 && !attempted && !isContinuing && (
                <div className="mcq-instructions-overlay">
                    <div className="mcq-instructions-card">
                        <div className="mcq-instructions-icon">📋</div>
                        <h2 className="mcq-instructions-title">Test Instructions</h2>
                        <div className="mcq-instructions-body">
                            <div className="mcq-instructions-stat">
                                <span className="mcq-instructions-stat-num">{mcqs.length}</span>
                                <span className="mcq-instructions-stat-label">Total MCQs</span>
                            </div>
                            {test.testDuration && (
                                <div className="mcq-instructions-stat">
                                    <span className="mcq-instructions-stat-num">{test.testDuration}</span>
                                    <span className="mcq-instructions-stat-label">Minutes</span>
                                </div>
                            )}
                        </div>
                        <ul className="mcq-instructions-tips">
                            <li>⏱️ Try to complete within the given time</li>
                            <li>💾 Save questions for later review</li>
                            <li>⏭️ You can skip MCQs and attempt them later</li>
                            <li>❌ Use the elimination tool to cross out wrong options</li>
                            <li>🚩 If you find any error, report that question</li>
                        </ul>
                        {test.allowTimerChoice ? (
                            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                                <button
                                    className="mcq-instructions-start-btn"
                                    onClick={() => { setShowInstructions(false); setTimerDisabledByChoice(false); }}
                                >
                                    🕐 Start With Timer
                                </button>
                                <button
                                    className="mcq-instructions-start-btn"
                                    style={{ background: 'linear-gradient(135deg, #6366f1, #3b82f6)' }}
                                    onClick={() => {
                                        setShowInstructions(false);
                                        setTimerDisabledByChoice(true);
                                        setIsTestRunning(false);
                                        setRemainingTime(0);
                                    }}
                                >
                                    ⏭️ Start Without Timer
                                </button>
                            </div>
                        ) : (
                            <button
                                className="mcq-instructions-start-btn"
                                onClick={() => setShowInstructions(false)}
                            >
                                🚀 Start Test
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* === Finish Test Confirm Popup === */}
            {showFinishConfirm && (
                <div className="mcq-instructions-overlay">
                    <div className="mcq-instructions-card" style={{ maxWidth: '420px' }}>
                        <div className="mcq-instructions-icon">⚠️</div>
                        <h2 className="mcq-instructions-title" style={{ color: '#f59e0b' }}>Finish Test?</h2>
                        <p style={{ textAlign: 'center', color: '#94a3b8', fontSize: '0.95rem', lineHeight: 1.6, margin: '0.5rem 0 1.5rem' }}>
                            Are you sure you want to finish the test? This action cannot be undone. Your answers will be submitted as-is.
                        </p>
                        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                            <button
                                className="mcq-instructions-start-btn"
                                style={{ background: 'linear-gradient(135deg, #f59e0b, #f97316)', minWidth: '140px' }}
                                onClick={confirmFinishTest}
                            >
                                ✓ Yes, Finish
                            </button>
                            <button
                                className="mcq-instructions-start-btn"
                                style={{ background: 'linear-gradient(135deg, #475569, #334155)', minWidth: '140px' }}
                                onClick={() => setShowFinishConfirm(false)}
                            >
                                ✗ Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* === Skipped Questions Warning Popup === */}
            {showSkippedWarning && (
                <div className="mcq-instructions-overlay">
                    <div className="mcq-instructions-card" style={{ maxWidth: '480px' }}>
                        <div className="mcq-instructions-icon">📋</div>
                        <h2 className="mcq-instructions-title" style={{ color: '#f43f5e' }}>Unanswered Questions</h2>
                        <p style={{ textAlign: 'center', color: '#94a3b8', fontSize: '0.95rem', lineHeight: 1.6, margin: '0.5rem 0 1rem' }}>
                            You have <strong style={{ color: '#f43f5e' }}>{skippedQuestionsList.length}</strong> unanswered questions. Please attempt them before submitting.
                        </p>
                        <div style={{
                            display: 'flex', flexWrap: 'wrap', gap: '0.4rem', justifyContent: 'center',
                            maxHeight: '120px', overflowY: 'auto', padding: '0.75rem',
                            background: 'rgba(244, 63, 94, 0.08)', borderRadius: '12px', margin: '0 0 1.5rem'
                        }}>
                            {skippedQuestionsList.map(q => (
                                <span key={q} style={{
                                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                                    width: '32px', height: '32px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 700,
                                    background: 'rgba(244, 63, 94, 0.15)', color: '#f43f5e', border: '1px solid rgba(244, 63, 94, 0.25)'
                                }}>{q}</span>
                            ))}
                        </div>
                        <button
                            className="mcq-instructions-start-btn"
                            style={{ background: 'linear-gradient(135deg, #f43f5e, #e11d48)' }}
                            onClick={() => setShowSkippedWarning(false)}
                        >
                            ← Go Back & Answer
                        </button>
                    </div>
                </div>
            )}

            {/* === Reattempt Confirm Popup === */}
            {showReattemptConfirm && (
                <div className="mcq-instructions-overlay">
                    <div className="mcq-instructions-card" style={{ maxWidth: '420px' }}>
                        <div className="mcq-instructions-icon">🔄</div>
                        <h2 className="mcq-instructions-title" style={{ color: '#8b5cf6' }}>Reattempt Test?</h2>
                        <p style={{ textAlign: 'center', color: '#94a3b8', fontSize: '0.95rem', lineHeight: 1.6, margin: '0.5rem 0 1.5rem' }}>
                            Your previous progress will be <strong style={{ color: '#f43f5e' }}>permanently cleared</strong>. You'll start fresh from Question 1.
                        </p>
                        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                            <button
                                className="mcq-instructions-start-btn"
                                style={{ background: 'linear-gradient(135deg, #8b5cf6, #6366f1)', minWidth: '140px' }}
                                onClick={handleReattempt}
                            >
                                🔄 Yes, Reattempt
                            </button>
                            <button
                                className="mcq-instructions-start-btn"
                                style={{ background: 'linear-gradient(135deg, #475569, #334155)', minWidth: '140px' }}
                                onClick={() => setShowReattemptConfirm(false)}
                            >
                                ✗ Cancel
                            </button>
                        </div>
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
                                <h4 className="navigator-title">{test?.name}</h4>
                                <p className="navigator-subtitle">Test Questions</p>
                            </div>
                        </div>

                        <button className="questions-list-btn">Questions List</button>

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

                        <div className="question-grid">
                            {mcqs.map((_, index) => {
                                if (filterStatus === 'attempted' && !studentAnswers[mcqs[index]?._id]) return null;
                                if (filterStatus === 'skipped' && (!viewedQuestions.has(index) || studentAnswers[mcqs[index]?._id])) return null;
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
                            {!timerDisabledByChoice && (
                                <button className="toolbar-btn pause-btn" onClick={handlePauseResumeTimer} disabled={testFinished}>
                                    {isTimerPaused ? '▶ Resume' : '⏸ Pause'}
                                </button>
                            )}
                            <button className="toolbar-btn finish-btn" onClick={() => { setHasFinishedIntentionally(true); handleFinishTest(); }} disabled={testFinished}>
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

                    {/* Question Content */}
                    {currentMcq && !isReinitializing && (
                        <div className="question-content">
                            <div className="question-header">
                                <span className="question-number-badge">
                                    Question {currentQuestionIndex + 1} of {mcqs.length}
                                </span>
                                <div className='vibrant'>
                                    {!timerDisabledByChoice && (
                                        <span>⏱ {testFinished ? "0:00" : formatTimeDisplay(remainingTime)}</span>
                                    )}
                                    {timerDisabledByChoice && (
                                        <span style={{ color: '#6366f1' }}>∞ No Timer</span>
                                    )}

                                </div>
                            </div>

                            {renderQuestionContent(currentMcq)}

                            {/* Enhanced Options */}
                            <div className="options-container">
                                {currentMcq.options.map((option, optionIndex) => {
                                    const isEliminated = eliminatedOptions[currentQuestionIndex]?.has(optionIndex);
                                    const isSelected = studentAnswers[currentMcq._id] === option;

                                    return (
                                        <div
                                            key={optionIndex}
                                            className={`option-enhanced ${isSelected ? 'selected' : ''} ${isEliminated ? 'eliminated' : ''}`}
                                        >
                                            <div
                                                className="option-main"
                                                onClick={() => {
                                                    if (!isEliminated && !isTimerPaused && !testFinished) {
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
                                disabled={currentQuestionIndex === 0 || isTimerPaused || testFinished}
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
                                    onClick={() => { setHasFinishedIntentionally(true); handleFinishTest(); }}
                                    disabled={isTimerPaused || testFinished}
                                >
                                    Finish
                                </button>
                            ) : (
                                <button
                                    className="nav-btn primary"
                                    onClick={handleNextQuestion}
                                    disabled={isTimerPaused || testFinished}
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
        </div>
    );
};

export default TopicTests;
