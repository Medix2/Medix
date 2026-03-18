import React, { useState, useEffect, useContext } from "react";
import StudentLayout from '../../Components/StudentLayout';
import { toast } from "react-hot-toast";
import axios from "axios";
import { AuthContext } from "../../Context/AuthContext";
import { Link } from 'react-router-dom';
import { Spin } from 'antd';
import '../../Styles/PageStyles/QuizBuilder.css';
const API_URL = process.env.REACT_APP_API_URL;

const QuizBuilder = () => {
    // Builder state
    const [categories, setCategories] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [subjectChaptersMap, setSubjectChaptersMap] = useState({}); // { subjectId: [chapters] }
    const [topics, setTopics] = useState([]);
    const [selectedSubjects, setSelectedSubjects] = useState([]);
    const [selectedChapters, setSelectedChapters] = useState([]);
    const [selectedTopics, setSelectedTopics] = useState([]);
    const [quizName, setQuizName] = useState("");
    const [quizType, setQuizType] = useState("");
    const [difficultyLevel, setDifficultyLevel] = useState("");
    const [duration, setDuration] = useState(30);
    const [numberOfMcqs, setNumberOfMcqs] = useState(20);
    const [auth] = useContext(AuthContext);
    const userId = auth?.user?._id;
    const [topicMcqCounts, setTopicMcqCounts] = useState({});
    const [chapterMcqCounts, setChapterMcqCounts] = useState({});
    const [contentDropdownOpen, setContentDropdownOpen] = useState(false);
    const [expandedSubjects, setExpandedSubjects] = useState([]);
    const [chapterMcqSelections, setChapterMcqSelections] = useState({});

    // My quizzes state
    const [quizzes, setQuizzes] = useState([]);
    const [loadingQuizzes, setLoadingQuizzes] = useState(true);

    useEffect(() => {
        if (userId) {
            fetchUserAndCategories();
            fetchStudentQuizzes();
        }
    }, [userId]);

    useEffect(() => {
        if (selectedChapters.length > 0) {
            fetchTopics();
        } else {
            setTopics([]);
            setSelectedTopics([]);
            setTopicMcqCounts({});
        }
    }, [selectedChapters]);

    // Fetch chapter MCQ counts when chapters change and difficulty is selected
    useEffect(() => {
        const allChapters = Object.values(subjectChaptersMap).flat();
        if (quizType === 'chapter-wise' && difficultyLevel && allChapters.length > 0) {
            fetchChapterMcqCounts(allChapters);
        } else {
            setChapterMcqCounts({});
        }
    }, [subjectChaptersMap, difficultyLevel, quizType]);

    const fetchUserAndCategories = async () => {
        try {
            const userResponse = await axios.get(`${API_URL}/api/v1/auth/user/${userId}`);
            const userData = userResponse.data.user;
            if (userData.subscriptions && userData.subscriptions.length > 0) {
                // Collect category IDs from ALL active subscriptions
                const allCategoryIds = new Set();
                userData.subscriptions.forEach(sub => {
                    if (sub.active && sub.subscriptionId) {
                        (sub.subscriptionId.categories || []).forEach(id => allCategoryIds.add(id));
                    }
                });

                const allCategoriesResponse = await axios.get(`${API_URL}/api/v1/category/get-categories`);
                const allCategoriesData = allCategoriesResponse.data.categories;
                const filteredCategories = allCategoriesData.filter(cat => allCategoryIds.has(cat._id));
                setCategories(filteredCategories);

                // Collect all unique subjects from all subscribed categories
                const allSubjects = [];
                const seenIds = new Set();
                filteredCategories.forEach(cat => {
                    if (cat.subjects) {
                        cat.subjects.forEach(sub => {
                            if (!seenIds.has(sub._id)) {
                                seenIds.add(sub._id);
                                allSubjects.push(sub);
                            }
                        });
                    }
                });
                setSubjects(allSubjects);
            } else {
                toast.error("No active subscription found.");
            }
        } catch (err) {
            toast.error("Something went wrong while fetching data");
            console.error("Fetch Error:", err);
        }
    };

    const fetchChaptersForSubject = async (subjectId) => {
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/chapter/get-chapters`);
            if (data.success) {
                const filteredChapters = data.chapters.filter(chapter =>
                    chapter.subject._id === subjectId
                );
                setSubjectChaptersMap(prev => ({ ...prev, [subjectId]: filteredChapters }));
            }
        } catch (error) {
            console.error('Error fetching chapters:', error);
        }
    };

    const fetchTopics = async () => {
        try {
            const res = await axios.get(`${API_URL}/api/v1/topic/get-topics`);
            if (res.data.success) {
                const filteredTopics = res.data.topics.filter(topic => {
                    if (topic.chapter) {
                        let chapterId;
                        if (Array.isArray(topic.chapter)) {
                            if (topic.chapter.length > 0) {
                                chapterId = topic.chapter[0]._id;
                            } else {
                                return false;
                            }
                        } else {
                            chapterId = topic.chapter._id;
                        }
                        return selectedChapters.includes(chapterId);
                    }
                    return false;
                });
                setTopics(filteredTopics);
                const counts = {};
                filteredTopics.forEach(topic => {
                    counts[topic._id] = topic.mcqs ? topic.mcqs.length : 0;
                });
                setTopicMcqCounts(counts);
            }
        } catch (error) {
            console.error('Error fetching topics:', error);
        }
    };

    const fetchStudentQuizzes = async () => {
        setLoadingQuizzes(true);
        try {
            const response = await axios.get(`${API_URL}/api/v1/quiz/quizzes/${userId}`, {
                headers: { Authorization: `Bearer ${auth?.token}` },
            });
            setQuizzes(response.data);
        } catch (error) {
            console.error('Error fetching quizzes:', error);
        } finally {
            setLoadingQuizzes(false);
        }
    };

    const fetchChapterMcqCounts = async (allChapters) => {
        try {
            const chapterIds = allChapters.map(ch => ch._id);
            const { data } = await axios.post(`${API_URL}/api/v1/mcqs/chapter-mcq-counts`, {
                chapterIds,
                difficulty: difficultyLevel
            });
            if (data.success) {
                setChapterMcqCounts(prev => ({ ...prev, ...data.counts }));
            }
        } catch (error) {
            console.error('Error fetching chapter MCQ counts:', error);
        }
    };

    const handleCreateQuiz = async () => {
        if (!quizName) return toast.error("Quiz name is required.");
        if (!quizType) return toast.error("Please select a quiz type.");
        if (selectedSubjects.length === 0) return toast.error("Please select at least one subject.");
        if (quizType === 'chapter-wise' && !difficultyLevel) return toast.error("Please select a difficulty level.");
        if (quizType === 'topic-wise' && selectedTopics.length === 0) return toast.error("Please select at least one topic.");
        if (quizType === 'chapter-wise' && selectedChapters.length === 0) return toast.error("Please select at least one chapter.");
        if (duration <= 0) return toast.error("Duration must be greater than 0.");

        try {
            await axios.post(`${API_URL}/api/v1/quiz/quizzes`, {
                user: userId, quizName, quizType, difficultyLevel: quizType === 'chapter-wise' ? difficultyLevel : undefined,
                duration, selectedSubject: selectedSubjects[0], selectedSubjects,
                selectedChapters, selectedTopics, chapterMcqSelections,
                numberOfMcqs: quizType === 'topic-wise' ? numberOfMcqs : undefined,
            }, { headers: { Authorization: `Bearer ${auth?.token}` } });
            toast.success("Quiz created successfully!");
            setQuizName(""); setQuizType(""); setDifficultyLevel(""); setDuration(30); setNumberOfMcqs(20);
            setSelectedSubjects([]); setSelectedChapters([]); setSelectedTopics([]); setChapterMcqSelections({});
            setSubjectChaptersMap({}); setExpandedSubjects([]);
            fetchStudentQuizzes();
        } catch (error) {
            toast.error("Failed to create quiz.");
            console.error("Quiz creation error:", error);
        }
    };

    const handleSubjectToggle = (subjectId) => {
        const isSelected = selectedSubjects.includes(subjectId);
        if (isSelected) {
            // Deselect subject: remove its chapters from selectedChapters
            const subChapters = subjectChaptersMap[subjectId] || [];
            const subChapterIds = subChapters.map(c => c._id);
            setSelectedSubjects(prev => prev.filter(id => id !== subjectId));
            setSelectedChapters(prev => prev.filter(id => !subChapterIds.includes(id)));
            setExpandedSubjects(prev => prev.filter(id => id !== subjectId));
        } else {
            setSelectedSubjects(prev => [...prev, subjectId]);
            setExpandedSubjects(prev => [...prev, subjectId]);
            if (!subjectChaptersMap[subjectId]) {
                fetchChaptersForSubject(subjectId);
            }
        }
    };

    const toggleExpandSubject = (subjectId) => {
        setExpandedSubjects(prev =>
            prev.includes(subjectId) ? prev.filter(id => id !== subjectId) : [...prev, subjectId]
        );
    };

    const handleChapterSelection = (chapterId) => {
        setSelectedChapters(prev => prev.includes(chapterId) ? prev.filter(id => id !== chapterId) : [...prev, chapterId]);
    };

    const handleTopicSelection = (topicId) => {
        setSelectedTopics(prev => prev.includes(topicId) ? prev.filter(id => id !== topicId) : [...prev, topicId]);
    };

    return (
        <StudentLayout title="AI Quiz Builder">
            <div className="qb-container">

                {/* ── Top Card: Create Quiz ── */}
                <div className="contentArea">
                    <div className="qb-card-title">
                        <span className="qb-emoji">🛠️</span>
                        Create Your Quiz
                    </div>

                    <form onSubmit={(e) => { e.preventDefault(); handleCreateQuiz(); }}>
                        <div className="qb-form-row">
                            <div>
                                <label className="qb-label">Quiz Name</label>
                                <input type="text" className="qb-input" value={quizName} onChange={(e) => setQuizName(e.target.value)} placeholder="My Quiz" />
                            </div>
                            <div>
                                <label className="qb-label">Quiz Type</label>
                                <select className="qb-select" value={quizType} onChange={(e) => { setQuizType(e.target.value); setDifficultyLevel(""); }}>
                                    <option value="">Select Quiz Type</option>
                                    <option value="chapter-wise">Chapter-wise</option>
                                    <option value="topic-wise">Topic-wise</option>
                                </select>
                            </div>
                        </div>

                        {quizType === 'chapter-wise' && (
                            <div style={{ marginBottom: '14px' }}>
                                <label className="qb-label">Difficulty Level</label>
                                <select className="qb-select" value={difficultyLevel} onChange={(e) => setDifficultyLevel(e.target.value)}>
                                    <option value="">Select Difficulty</option>
                                    <option value="easy">Easy</option>
                                    <option value="medium">Medium</option>
                                    <option value="hard">Hard</option>
                                </select>
                            </div>
                        )}

                        {/* ── Contents: Q-Bank style nested dropdown ── */}
                        <div style={{ marginBottom: '14px', position: 'relative' }}>
                            <label className="qb-label">Contents</label>
                            <div
                                className="qb-input qb-content-trigger"
                                onClick={() => setContentDropdownOpen(!contentDropdownOpen)}
                            >
                                <span style={{ opacity: selectedChapters.length > 0 ? 1 : 0.5 }}>
                                    {selectedChapters.length > 0
                                        ? `${selectedChapters.length} chapter${selectedChapters.length > 1 ? 's' : ''} selected`
                                        : 'Select Subjects & Chapters'}
                                </span>
                                {quizType === 'chapter-wise' && selectedChapters.length > 0 && (
                                    <span className="qb-total-mcqs-badge">
                                        Total MCQs: {selectedChapters.reduce((sum, id) => sum + (chapterMcqSelections[id] || 10), 0)}
                                    </span>
                                )}
                                <span className={`qb-trigger-arrow ${contentDropdownOpen ? 'open' : ''}`}>▾</span>
                            </div>

                            {contentDropdownOpen && (
                                <div className="qb-content-dropdown">
                                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8px' }}>
                                        <button
                                            type="button"
                                            onClick={() => setContentDropdownOpen(false)}
                                            style={{
                                                background: 'rgba(244, 63, 94, 0.1)',
                                                border: '1px solid rgba(244, 63, 94, 0.2)',
                                                color: '#f43f5e',
                                                borderRadius: '8px',
                                                padding: '4px 14px',
                                                fontSize: '0.78rem',
                                                fontWeight: 700,
                                                cursor: 'pointer',
                                                transition: 'all 0.2s',
                                            }}
                                        >
                                            ✕ Close
                                        </button>
                                    </div>
                                    {subjects.map(sub => {
                                        const isSelected = selectedSubjects.includes(sub._id);
                                        const isExpanded = expandedSubjects.includes(sub._id);
                                        const subChapters = subjectChaptersMap[sub._id] || [];
                                        const subSelectedCount = subChapters.filter(c => selectedChapters.includes(c._id)).length;
                                        const totalMcqs = subChapters.reduce((s, ch) => s + (chapterMcqCounts[ch._id] || 0), 0);
                                        return (
                                            <div key={sub._id} className="qb-content-block">
                                                {/* Subject header */}
                                                <div
                                                    className={`qb-content-subject ${isSelected ? 'active' : ''}`}
                                                    onClick={() => handleSubjectToggle(sub._id)}
                                                >
                                                    <div className={`qb-ch-radio ${isSelected ? 'checked' : ''}`}></div>
                                                    <div className="qb-subject-info">
                                                        <div className="qb-subject-name">{sub.name}</div>
                                                        {isSelected && subChapters.length > 0 && <div className="qb-subject-meta">{subChapters.length} chapters{quizType === 'chapter-wise' ? ` • ${totalMcqs} MCQs` : ''}</div>}
                                                    </div>
                                                    {subSelectedCount > 0 && (
                                                        <span className="qb-selected-badge">{subSelectedCount} selected</span>
                                                    )}
                                                    {isSelected && subChapters.length > 0 && (
                                                        <span
                                                            className={`qb-subject-arrow ${isExpanded ? 'open' : ''}`}
                                                            onClick={(e) => { e.stopPropagation(); toggleExpandSubject(sub._id); }}
                                                        >▾</span>
                                                    )}
                                                </div>

                                                {/* Expanded chapters */}
                                                {isSelected && isExpanded && subChapters.length > 0 && (
                                                    <div className="qb-content-chapters">
                                                        <div className="qb-chapters-actions">
                                                            <span onClick={(e) => { e.stopPropagation(); setSelectedChapters(prev => [...new Set([...prev, ...subChapters.map(c => c._id)])]); }}>✔ Select All</span>
                                                            <span onClick={(e) => { e.stopPropagation(); const ids = subChapters.map(c => c._id); setSelectedChapters(prev => prev.filter(id => !ids.includes(id))); }}>✖ Clear All</span>
                                                        </div>
                                                        {subChapters.map(ch => {
                                                            const isChSelected = selectedChapters.includes(ch._id);
                                                            const mcqCount = chapterMcqCounts[ch._id] || 0;
                                                            const selectedCount = chapterMcqSelections[ch._id] || 10;
                                                            return (
                                                                <div
                                                                    key={ch._id}
                                                                    className={`qb-content-chapter ${isChSelected ? 'active' : ''}`}
                                                                    onClick={(e) => { e.stopPropagation(); handleChapterSelection(ch._id); }}
                                                                >
                                                                    <div className={`qb-ch-radio ${isChSelected ? 'checked' : ''}`}></div>
                                                                    <span className="qb-ch-name">{ch.name} {quizType === 'chapter-wise' && <span className="qb-ch-mcqs">{mcqCount} MCQs</span>}</span>
                                                                    {quizType === 'chapter-wise' && isChSelected && (
                                                                        <div className="qb-ch-stepper" onClick={(e) => e.stopPropagation()}>
                                                                            <button type="button" className="qb-stepper-btn" onClick={() => setChapterMcqSelections(prev => ({ ...prev, [ch._id]: Math.max(1, (prev[ch._id] || 10) - 1) }))}>−</button>
                                                                            <input type="number" className="qb-stepper-input" value={selectedCount} onChange={(e) => { const v = Math.max(1, Math.min(mcqCount || 999, parseInt(e.target.value) || 1)); setChapterMcqSelections(prev => ({ ...prev, [ch._id]: v })); }} />
                                                                            <button type="button" className="qb-stepper-btn" onClick={() => setChapterMcqSelections(prev => ({ ...prev, [ch._id]: Math.min(mcqCount || 999, (prev[ch._id] || 10) + 1) }))}>+</button>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* ── Duration ── */}
                        {quizType === 'topic-wise' && topics.length > 0 && (
                            <div style={{ marginBottom: '18px' }}>
                                <label className="qb-label">Topics</label>
                                <div className="qb-pills">
                                    {topics.map(topic => (
                                        topic && topic._id && (
                                            <label key={topic._id} className={`qb-pill qb-pill--topic ${selectedTopics.includes(topic._id) ? 'active' : ''}`} onClick={() => handleTopicSelection(topic._id)}>
                                                {topic.name}
                                                <span className="qb-mcq-count">({topicMcqCounts[topic._id] || 0})</span>
                                            </label>
                                        )
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className={`qb-form-row ${quizType !== 'topic-wise' ? 'qb-form-row--single' : ''}`}>
                            <div>
                                <label className="qb-label">Duration (minutes)</label>
                                <div className="qb-mcq-stepper-row">
                                    <button type="button" className="qb-stepper-btn-lg" onClick={() => setDuration(prev => Math.max(1, prev - 1))}>−</button>
                                    <input type="number" className="qb-input qb-mcq-stepper-input" value={duration} onChange={(e) => setDuration(Math.max(1, parseInt(e.target.value) || 1))} />
                                    <button type="button" className="qb-stepper-btn-lg" onClick={() => setDuration(prev => prev + 1)}>+</button>
                                </div>
                            </div>
                            {quizType === 'topic-wise' && (
                                <div>
                                    <label className="qb-label">Number of MCQs</label>
                                    <div className="qb-mcq-stepper-row">
                                        <button type="button" className="qb-stepper-btn-lg" onClick={() => setNumberOfMcqs(prev => Math.max(1, prev - 1))}>−</button>
                                        <input type="number" className="qb-input qb-mcq-stepper-input" value={numberOfMcqs} onChange={(e) => setNumberOfMcqs(Math.max(1, parseInt(e.target.value) || 1))} />
                                        <button type="button" className="qb-stepper-btn-lg" onClick={() => setNumberOfMcqs(prev => prev + 1)}>+</button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <button type="submit" className="qb-submit-btn">✨ Create Quiz</button>
                    </form>
                </div>

                {/* ── Bottom Card: My Quizzes ── */}
                <div className="contentArea">
                    <div className="qb-card-title">
                        <span className="qb-emoji">📋</span>
                        My Created Quizzes
                        {quizzes.length > 0 && (
                            <span className="qb-badge">
                                {quizzes.length} Quiz{quizzes.length !== 1 ? 'zes' : ''}
                            </span>
                        )}
                    </div>

                    {loadingQuizzes ? (
                        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
                            <Spin size="large" />
                        </div>
                    ) : quizzes.length > 0 ? (
                        <div>
                            {quizzes.map((quiz, idx) => (
                                <Link key={quiz._id} to={`/student/attempt-quiz/${quiz._id}`} className="qb-quiz-item">
                                    <span className="qb-quiz-idx">{idx + 1}</span>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div className="qb-quiz-name">{quiz.quizName}</div>
                                        <div className="qb-quiz-badges">
                                            <span className="qb-quiz-badge qb-quiz-badge--time">⏱ {quiz.duration}min</span>
                                            <span className="qb-quiz-badge qb-quiz-badge--mcq">{quiz.numberOfMcqs} MCQs</span>
                                        </div>
                                    </div>
                                    <span className="qb-quiz-arrow">ATTEMPT</span>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="qb-empty">
                            <div className="qb-empty-icon">📝</div>
                            <div className="qb-empty-title">No quizzes yet</div>
                            <div className="qb-empty-text">Create your first quiz using the form above!</div>
                        </div>
                    )}
                </div>

            </div>
        </StudentLayout>
    );
};

export default QuizBuilder;