import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import StudentLayout from '../../Components/StudentLayout';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { LuArrowLeft, LuChevronLeft, LuChevronRight, LuRotateCcw, LuAtom, LuFileText, LuWalletCards, LuCheck, LuX } from 'react-icons/lu';
import '../../Styles/PageStyles/Flashcards.css';

const API_URL = process.env.REACT_APP_API_URL;

const Flashcards = () => {
    const { categorySlug } = useParams();
    // Navigation: 'subjects' | 'chapters' | 'cards'
    const [step, setStep] = useState('subjects');
    const [currentCategory, setCurrentCategory] = useState(null);

    const [subjects, setSubjects] = useState([]);
    const [selectedSubject, setSelectedSubject] = useState(null);

    const [chapters, setChapters] = useState([]);
    const [selectedChapter, setSelectedChapter] = useState(null);

    const [mcqs, setMcqs] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);

    const [isLoading, setIsLoading] = useState(true);
    const [isChapterLoading, setIsChapterLoading] = useState(false);
    const [isMcqLoading, setIsMcqLoading] = useState(false);

    // Tick / Cross feedback
    const [gotItCount, setGotItCount] = useState(0);
    const [tryAgainCount, setTryAgainCount] = useState(0);
    const [flashFeedback, setFlashFeedback] = useState(null); // 'gotit' | 'tryagain' | null

    // Resume prompt
    const [resumePrompt, setResumePrompt] = useState(null); // { chapterId, index, gotIt, tryAgain } | null

    // Save progress to localStorage
    const saveProgress = (chapterId, index, gotIt, tryAgain) => {
        const key = `fc_progress_${chapterId}`;
        localStorage.setItem(key, JSON.stringify({ index, gotIt, tryAgain, timestamp: Date.now() }));
    };

    const clearProgress = (chapterId) => {
        localStorage.removeItem(`fc_progress_${chapterId}`);
    };

    const getSavedProgress = (chapterId) => {
        try {
            const raw = localStorage.getItem(`fc_progress_${chapterId}`);
            return raw ? JSON.parse(raw) : null;
        } catch { return null; }
    };

    // Fetch subjects on mount (or when category changes)
    useEffect(() => {
        setStep('subjects');
        setSelectedSubject(null);
        setSelectedChapter(null);
        setMcqs([]);
        setCurrentIndex(0);
        setIsFlipped(false);
        setCurrentCategory(null);

        const init = async () => {
            setIsLoading(true);
            try {
                // If we have a category slug, fetch its ID first
                let categoryId = null;
                if (categorySlug) {
                    const { data: catData } = await axios.get(`${API_URL}/api/v1/flashcard-category/get-all`);
                    if (catData.success) {
                        const found = catData.categories.find(c => c.slug === categorySlug);
                        if (found) {
                            categoryId = found._id;
                            setCurrentCategory(found);
                        }
                    }
                }

                const { data } = await axios.get(`${API_URL}/api/v1/flashcard-subject/get-all`);
                if (data.success) {
                    let subjectList = data.subjects || [];
                    // If category is active, filter subjects to only those that have flashcards in this category
                    if (categoryId) {
                        const { data: fcData } = await axios.get(`${API_URL}/api/v1/flashcard/get-all`, {
                            params: { flashcardCategory: categoryId, limit: 9999 }
                        });
                        if (fcData.success) {
                            const subjectIds = [...new Set(fcData.data.map(fc => fc.subject?._id || fc.subject))];
                            subjectList = subjectList.filter(s => subjectIds.includes(s._id));
                        }
                    }
                    setSubjects(subjectList);
                }
            } catch (error) {
                toast.error('Failed to load subjects');
            } finally {
                setIsLoading(false);
            }
        };
        init();
    }, [categorySlug]);

    // Select subject → fetch its chapters
    const handleSelectSubject = async (subject) => {
        setSelectedSubject(subject);
        setIsChapterLoading(true);
        setStep('chapters');
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/flashcard-chapter/get-all`);
            if (data.success) {
                const filtered = (data.chapters || []).filter(
                    ch => ch.subject?._id === subject._id || ch.subject === subject._id
                );
                setChapters(filtered);
                if (filtered.length === 0) toast('No chapters found for this subject', { icon: 'ℹ️' });
            }
        } catch (error) {
            toast.error('Failed to load chapters');
        } finally {
            setIsChapterLoading(false);
        }
    };

    // Select chapter → fetch its flashcards
    const handleSelectChapter = async (chapter) => {
        setSelectedChapter(chapter);
        setIsMcqLoading(true);
        setCurrentIndex(0);
        setIsFlipped(false);
        setGotItCount(0);
        setTryAgainCount(0);
        setStep('cards');
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/flashcard/get-all`, {
                params: { chapter: chapter._id, limit: 500 }
            });
            if (data.success) {
                setMcqs(data.data || []);
                if (data.data.length === 0) {
                    toast('No flashcards found for this chapter', { icon: 'ℹ️' });
                } else {
                    // Check for saved progress
                    const saved = getSavedProgress(chapter._id);
                    if (saved && saved.index > 0 && saved.index < data.data.length) {
                        setResumePrompt({ chapterId: chapter._id, ...saved });
                    }
                }
            }
        } catch (error) {
            toast.error('Failed to load flashcards');
        } finally {
            setIsMcqLoading(false);
        }
    };

    const handleResume = () => {
        if (resumePrompt) {
            setCurrentIndex(resumePrompt.index);
            setGotItCount(resumePrompt.gotIt || 0);
            setTryAgainCount(resumePrompt.tryAgain || 0);
        }
        setResumePrompt(null);
    };

    const handleStartFresh = () => {
        if (resumePrompt) clearProgress(resumePrompt.chapterId);
        setCurrentIndex(0);
        setGotItCount(0);
        setTryAgainCount(0);
        setResumePrompt(null);
    };

    const goBackToSubjects = () => {
        setStep('subjects');
        setSelectedSubject(null);
        setChapters([]);
        setSelectedChapter(null);
        setMcqs([]);
        setCurrentIndex(0);
        setIsFlipped(false);
    };

    const goBackToChapters = () => {
        setStep('chapters');
        setSelectedChapter(null);
        setMcqs([]);
        setCurrentIndex(0);
        setIsFlipped(false);
    };

    const nextCard = () => {
        if (currentIndex < mcqs.length - 1) {
            setIsFlipped(false);
            setTimeout(() => setCurrentIndex(prev => prev + 1), 150);
        }
    };

    const prevCard = () => {
        if (currentIndex > 0) {
            setIsFlipped(false);
            setTimeout(() => setCurrentIndex(prev => prev - 1), 150);
        }
    };

    const resetCards = () => {
        setCurrentIndex(0);
        setIsFlipped(false);
        setGotItCount(0);
        setTryAgainCount(0);
        setFlashFeedback(null);
        if (selectedChapter) clearProgress(selectedChapter._id);
    };

    const handleGotIt = () => {
        const newGotIt = gotItCount + 1;
        setGotItCount(newGotIt);
        setFlashFeedback('gotit');
        const nextIdx = currentIndex < mcqs.length - 1 ? currentIndex + 1 : currentIndex;
        if (selectedChapter) saveProgress(selectedChapter._id, nextIdx, newGotIt, tryAgainCount);
        setTimeout(() => {
            setFlashFeedback(null);
            nextCard();
        }, 800);
    };

    const handleTryAgain = () => {
        const newTryAgain = tryAgainCount + 1;
        setTryAgainCount(newTryAgain);
        setFlashFeedback('tryagain');
        const nextIdx = currentIndex < mcqs.length - 1 ? currentIndex + 1 : currentIndex;
        if (selectedChapter) saveProgress(selectedChapter._id, nextIdx, gotItCount, newTryAgain);
        setTimeout(() => {
            setFlashFeedback(null);
            nextCard();
        }, 800);
    };

    const currentMcq = mcqs[currentIndex];

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (step !== 'cards' || mcqs.length === 0) return;
            if (e.key === 'ArrowRight') nextCard();
            if (e.key === 'ArrowLeft') prevCard();
            if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setIsFlipped(f => !f); }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [step, mcqs.length, currentIndex]);

    return (
        <StudentLayout title="Flashcards">
            <div className="fc-page">

                {/* ========= STEP 1: Subjects ========= */}
                {step === 'subjects' && (
                    <>
                        <div className="fc-header">
                            <h2 className="fc-title">📚 {currentCategory ? currentCategory.name : 'Flashcards'}</h2>
                            <p className="fc-subtitle">Select a subject to get started</p>
                        </div>

                        {isLoading ? (
                            <div className="fc-loading"><div className="fc-spinner" /> Loading subjects...</div>
                        ) : subjects.length === 0 ? (
                            <div className="fc-empty">No subjects available</div>
                        ) : (
                            <div className="fc-chapters-grid">
                                {subjects.map((sub) => (
                                    <div
                                        key={sub._id}
                                        className="fc-chapter-card"
                                        onClick={() => handleSelectSubject(sub)}
                                    >
                                        <div className="fc-chapter-icon fc-subject-icon">
                                            <LuAtom />
                                        </div>
                                        <div className="fc-chapter-info">
                                            <h3 className="fc-chapter-name">{sub.name}</h3>
                                        </div>
                                        <div className="fc-chapter-arrow">→</div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}

                {/* ========= STEP 2: Chapters ========= */}
                {step === 'chapters' && (
                    <>
                        <div className="fc-toolbar">
                            <button className="fc-back-btn" onClick={goBackToSubjects}>
                                <LuArrowLeft /> Back to Subjects
                            </button>
                            <div className="fc-toolbar-info">
                                <LuAtom />
                                <span>{selectedSubject?.name}</span>
                            </div>
                        </div>

                        <div className="fc-header">
                            <h2 className="fc-title">Select a Chapter</h2>
                            <p className="fc-subtitle">Choose a chapter to review flashcards</p>
                        </div>

                        {isChapterLoading ? (
                            <div className="fc-loading"><div className="fc-spinner" /> Loading chapters...</div>
                        ) : chapters.length === 0 ? (
                            <div className="fc-empty">No chapters available for this subject</div>
                        ) : (
                            <div className="fc-chapters-grid">
                                {chapters.map((ch) => (
                                    <div
                                        key={ch._id}
                                        className="fc-chapter-card"
                                        onClick={() => handleSelectChapter(ch)}
                                    >
                                        <div className="fc-chapter-icon">
                                            <LuFileText />
                                        </div>
                                        <div className="fc-chapter-info">
                                            <h3 className="fc-chapter-name">{ch.name}</h3>
                                        </div>
                                        <div className="fc-chapter-arrow">→</div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}

                {/* ========= STEP 3: Flashcards ========= */}
                {step === 'cards' && (
                    <>
                        <div className="fc-toolbar">
                            <button className="fc-back-btn" onClick={goBackToChapters}>
                                <LuArrowLeft /> Back to Chapters
                            </button>
                            <div className="fc-toolbar-info">
                                <LuWalletCards />
                                <span>{selectedChapter?.name}</span>
                            </div>
                        </div>

                        {/* Resume Prompt */}
                        {resumePrompt && (
                            <div className="fc-resume-overlay">
                                <div className="fc-resume-card">
                                    <h3 className="fc-resume-title">Welcome Back!</h3>
                                    <p className="fc-resume-desc">
                                        You left off at card <strong>{resumePrompt.index + 1}</strong> of {mcqs.length}
                                    </p>
                                    <div className="fc-resume-stats">
                                        <span className="fc-resume-stat fc-resume-stat--green">✓ {resumePrompt.gotIt || 0}</span>
                                        <span className="fc-resume-stat fc-resume-stat--red">✗ {resumePrompt.tryAgain || 0}</span>
                                    </div>
                                    <div className="fc-resume-actions">
                                        <button className="fc-resume-btn fc-resume-btn--continue" onClick={handleResume}>
                                            Continue
                                        </button>
                                        <button className="fc-resume-btn fc-resume-btn--fresh" onClick={handleStartFresh}>
                                            Start Fresh
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {isMcqLoading ? (
                            <div className="fc-loading"><div className="fc-spinner" /> Loading flashcards...</div>
                        ) : mcqs.length === 0 ? (
                            <div className="fc-empty">No flashcards available for this chapter</div>
                        ) : (
                            <div className="fc-card-area">
                                {/* Progress bar */}
                                <div className="fc-progress-wrap">
                                    <div className="fc-progress-bar">
                                        <div
                                            className="fc-progress-fill"
                                            style={{ width: `${((currentIndex + 1) / mcqs.length) * 100}%` }}
                                        />
                                    </div>
                                    <span className="fc-progress-text">{currentIndex + 1} / {mcqs.length}</span>
                                </div>

                                {/* The Flashcard */}
                                <div
                                    className={`fc-card ${isFlipped ? 'fc-card--flipped' : ''}`}
                                    onClick={() => setIsFlipped(f => !f)}
                                >
                                    {/* Front — Question */}
                                    <div className="fc-card-face fc-card-front">
                                        <div className="fc-card-label">QUESTION</div>
                                        <div className="fc-card-content">
                                            {currentMcq.questionImage && (
                                                <img src={currentMcq.questionImage} alt="Question" className="fc-card-image" />
                                            )}
                                            {currentMcq.questionText && (
                                                <p className="fc-card-text">{currentMcq.questionText}</p>
                                            )}
                                        </div>
                                        <div className="fc-card-hint">Click to flip</div>
                                    </div>

                                    {/* Back — Answer */}
                                    <div className="fc-card-face fc-card-back">
                                        <div className="fc-card-label fc-card-label--answer">ANSWER</div>
                                        <div className="fc-card-content">
                                            {currentMcq.answerImage && (
                                                <img src={currentMcq.answerImage} alt="Answer" className="fc-card-image" />
                                            )}
                                            {currentMcq.answerText && (
                                                <p className="fc-answer-text">{currentMcq.answerText}</p>
                                            )}
                                            {!currentMcq.answerText && !currentMcq.answerImage && (
                                                <p className="fc-card-text" style={{ opacity: 0.4 }}>No answer provided</p>
                                            )}
                                        </div>
                                        <div className="fc-card-hint">Click to flip back</div>
                                    </div>
                                </div>

                                {/* Flash Feedback Overlay */}
                                {flashFeedback && (
                                    <div className={`fc-flash-overlay fc-flash--${flashFeedback}`}>
                                        <div className="fc-flash-icon">
                                            {flashFeedback === 'gotit' ? <LuCheck /> : <LuX />}
                                        </div>
                                        <span className="fc-flash-text">
                                            {flashFeedback === 'gotit' ? 'I got it! ✓' : "I'll try again ✗"}
                                        </span>
                                    </div>
                                )}

                                {/* Navigation Controls */}
                                <div className="fc-controls">
                                    <button className="fc-nav-btn fc-nav-btn--prev" onClick={prevCard} disabled={currentIndex === 0}>
                                        <LuChevronLeft /> Previous
                                    </button>

                                    <span className="fc-nav-counter">{currentIndex + 1} / {mcqs.length}</span>

                                    <button className="fc-nav-btn fc-nav-btn--next" onClick={nextCard} disabled={currentIndex === mcqs.length - 1}>
                                        Next <LuChevronRight />
                                    </button>
                                </div>

                                {/* Feedback + Reset */}
                                <div className="fc-feedback-row">
                                    <button className="fc-feedback-btn fc-feedback-btn--cross" onClick={handleTryAgain} disabled={!!flashFeedback}>
                                        <LuX />
                                        <span className="fc-feedback-count">{tryAgainCount}</span>
                                    </button>

                                    <button className="fc-reset-btn-small" onClick={resetCards}>
                                        <LuRotateCcw /> Reset
                                    </button>

                                    <button className="fc-feedback-btn fc-feedback-btn--tick" onClick={handleGotIt} disabled={!!flashFeedback}>
                                        <LuCheck />
                                        <span className="fc-feedback-count">{gotItCount}</span>
                                    </button>
                                </div>

                                <p className="fc-keyboard-hint">
                                    Use ← → arrow keys to navigate, <strong>Space</strong> to flip
                                </p>
                            </div>
                        )}
                    </>
                )}
            </div>
        </StudentLayout>
    );
};

export default Flashcards;
