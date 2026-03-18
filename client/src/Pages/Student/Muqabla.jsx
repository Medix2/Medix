import React, { useState, useEffect, useContext } from 'react';
import StudentLayout from '../../Components/StudentLayout';
import { AuthContext } from '../../Context/AuthContext';
import { useMuqablaSocket } from '../../Context/MuqablaSocketContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Spin } from 'antd';
import '../../Styles/PageStyles/Muqabla.css';

const API_URL = process.env.REACT_APP_API_URL;

const Muqabla = () => {
    const [auth] = useContext(AuthContext);
    const navigate = useNavigate();
    const userId = auth?.user?._id;
    const { socket, onlineStudents, openBattles, pendingInvite, dismissInvite } = useMuqablaSocket();

    const [showContent, setShowContent] = useState(false);
    const [selectedMode, setSelectedMode] = useState(null);
    const [starting, setStarting] = useState(false);
    const [showInstructions, setShowInstructions] = useState(false);
    const [battleName, setBattleName] = useState('');

    // Content selection state
    const [subjects, setSubjects] = useState([]);
    const [subjectChaptersMap, setSubjectChaptersMap] = useState({});
    const [topics, setTopics] = useState([]);
    const [selectedSubjects, setSelectedSubjects] = useState([]);
    const [selectedChapters, setSelectedChapters] = useState([]);
    const [selectedTopics, setSelectedTopics] = useState([]);
    const [contentDropdownOpen, setContentDropdownOpen] = useState(false);
    const [expandedSubjects, setExpandedSubjects] = useState([]);
    const [loadingContent, setLoadingContent] = useState(false);
    const [loadingChapters, setLoadingChapters] = useState({});
    const [loadingTopics, setLoadingTopics] = useState(false);

    // Battle history
    const [battleHistory, setBattleHistory] = useState([]);
    const [stats, setStats] = useState({ totalBattles: 0, wins: 0, losses: 0, draws: 0, winRate: 0 });
    const [leaderboard, setLeaderboard] = useState([]);

    // Multiplayer state
    const [waitingBattleId, setWaitingBattleId] = useState(null);
    const [waitingJoinCode, setWaitingJoinCode] = useState('');
    const [joinCodeInput, setJoinCodeInput] = useState('');
    const [joiningBattle, setJoiningBattle] = useState(false);
    const [activeTab, setActiveTab] = useState('create'); // 'create' | 'join'
    const [showCreateInfo, setShowCreateInfo] = useState(false);
    const [showJoinInfo, setShowJoinInfo] = useState(false);

    useEffect(() => { setTimeout(() => setShowContent(true), 100); }, []);

    // Fetch subjects from subscriptions
    useEffect(() => {
        const fetchSubjects = async () => {
            if (!userId) return;
            setLoadingContent(true);
            try {
                const userRes = await axios.get(`${API_URL}/api/v1/auth/user/${userId}`);
                const userData = userRes.data.user;
                if (userData.subscriptions?.length > 0) {
                    const allCategoryIds = new Set();
                    userData.subscriptions.forEach(sub => {
                        if (sub.active && sub.subscriptionId) {
                            (sub.subscriptionId.categories || []).forEach(id => allCategoryIds.add(id));
                        }
                    });
                    const catRes = await axios.get(`${API_URL}/api/v1/category/get-categories`);
                    const allCats = catRes.data.categories;
                    const myCats = allCats.filter(cat => allCategoryIds.has(cat._id));
                    const allSubjects = [];
                    const seenIds = new Set();
                    myCats.forEach(cat => {
                        if (cat.subjects) {
                            cat.subjects.forEach(sub => {
                                if (!seenIds.has(sub._id)) { seenIds.add(sub._id); allSubjects.push(sub); }
                            });
                        }
                    });
                    setSubjects(allSubjects);
                }
            } catch (err) { console.error('Error fetching subjects:', err); }
            finally { setLoadingContent(false); }
        };
        fetchSubjects();
    }, [userId]);

    // Fetch topics when chapters change
    useEffect(() => {
        if (selectedChapters.length > 0) fetchTopics();
        else { setTopics([]); setSelectedTopics([]); }
    }, [selectedChapters]);

    // Fetch battle history
    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const { data } = await axios.get(`${API_URL}/api/v1/muqabla/history`);
                if (data.success) { setBattleHistory(data.battles || []); setStats(data.stats || {}); }
            } catch (err) { console.error('Error fetching history:', err); }
        };
        if (auth?.token) fetchHistory();
    }, [auth?.token]);

    // Fetch leaderboard
    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const { data } = await axios.get(`${API_URL}/api/v1/muqabla/leaderboard`);
                if (data.success) setLeaderboard(data.leaderboard || []);
            } catch (err) { console.error('Error fetching leaderboard:', err); }
        };
        if (auth?.token) fetchLeaderboard();
    }, [auth?.token]);

    // Socket listeners for battle-start (when opponent joins your battle)
    useEffect(() => {
        if (!socket) return;
        const handleBattleStart = (data) => {
            setWaitingBattleId(null);
            setWaitingJoinCode('');
            navigate(`/student/muqabla/battle/${data.battle._id}`, {
                state: { battle: data.battle, mcqs: data.mcqs, isLive: true },
            });
        };
        socket.on('battle-start', handleBattleStart);
        return () => socket.off('battle-start', handleBattleStart);
    }, [socket, navigate]);

    const fetchChaptersForSubject = async (subjectId) => {
        setLoadingChapters(prev => ({ ...prev, [subjectId]: true }));
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/chapter/get-chapters`);
            if (data.success) {
                const filtered = data.chapters.filter(ch => ch.subject._id === subjectId);
                setSubjectChaptersMap(prev => ({ ...prev, [subjectId]: filtered }));
            }
        } catch (err) { console.error('Error fetching chapters:', err); }
        finally { setLoadingChapters(prev => ({ ...prev, [subjectId]: false })); }
    };

    const fetchTopics = async () => {
        setLoadingTopics(true);
        try {
            const res = await axios.get(`${API_URL}/api/v1/topic/get-topics`);
            if (res.data.success) {
                const filtered = res.data.topics.filter(topic => {
                    if (topic.chapter) {
                        const chapterId = Array.isArray(topic.chapter) ? topic.chapter[0]?._id : topic.chapter._id;
                        return selectedChapters.includes(chapterId);
                    }
                    return false;
                });
                setTopics(filtered);
            }
        } catch (err) { console.error('Error fetching topics:', err); }
        finally { setLoadingTopics(false); }
    };

    const handleSubjectToggle = (subjectId) => {
        const isSelected = selectedSubjects.includes(subjectId);
        if (isSelected) {
            const subChapters = subjectChaptersMap[subjectId] || [];
            const subChapterIds = subChapters.map(c => c._id);
            setSelectedSubjects(prev => prev.filter(id => id !== subjectId));
            setSelectedChapters(prev => prev.filter(id => !subChapterIds.includes(id)));
            setExpandedSubjects(prev => prev.filter(id => id !== subjectId));
        } else {
            setSelectedSubjects(prev => [...prev, subjectId]);
            setExpandedSubjects(prev => [...prev, subjectId]);
            if (!subjectChaptersMap[subjectId]) fetchChaptersForSubject(subjectId);
        }
    };

    const toggleExpandSubject = (subjectId) => {
        setExpandedSubjects(prev => prev.includes(subjectId) ? prev.filter(id => id !== subjectId) : [...prev, subjectId]);
    };

    const handleChapterSelection = (chapterId) => {
        setSelectedChapters(prev => prev.includes(chapterId) ? prev.filter(id => id !== chapterId) : [...prev, chapterId]);
    };

    const handleTopicSelection = (topicId) => {
        setSelectedTopics(prev => prev.includes(topicId) ? prev.filter(id => id !== topicId) : [...prev, topicId]);
    };

    // ─── Solo Battle (vs Bot) ───
    const handleStartSolo = async () => {
        if (selectedSubjects.length === 0) { toast.error('Select at least one subject!'); return; }
        setStarting(true);
        try {
            const { data } = await axios.post(`${API_URL}/api/v1/muqabla/start`, {
                mode: selectedMode, battleName: battleName.trim() || undefined,
                selectedSubjects, selectedChapters, selectedTopics,
            });
            if (data.success) navigate(`/student/muqabla/battle/${data.battle._id}`, { state: { battle: data.battle, mcqs: data.mcqs } });
        } catch (err) { toast.error(err.response?.data?.message || 'Failed to start battle.'); }
        finally { setStarting(false); }
    };

    // ─── Create Live Battle (wait for opponent) ───
    const handleCreateLiveBattle = () => {
        if (!socket) { toast.error('Connection not ready. Try again.'); return; }
        if (selectedSubjects.length === 0) { toast.error('Select at least one subject!'); return; }
        if (!selectedMode) { toast.error('Select a battle mode first!'); return; }

        // Build content summary from names
        const subjectNames = subjects.filter(s => selectedSubjects.includes(s._id)).map(s => s.name);
        const chapterNames = selectedChapters.map(chId => {
            for (const subId of Object.keys(subjectChaptersMap)) {
                const ch = subjectChaptersMap[subId]?.find(c => c._id === chId);
                if (ch) return ch.name;
            }
            return null;
        }).filter(Boolean);
        const topicNames = topics.filter(t => selectedTopics.includes(t._id)).map(t => t.name);

        let contentParts = [];
        if (subjectNames.length > 0) contentParts.push(`Subjects: ${subjectNames.join(', ')}`);
        if (chapterNames.length > 0) contentParts.push(`Chapters: ${chapterNames.join(', ')}`);
        if (topicNames.length > 0) contentParts.push(`Topics: ${topicNames.join(', ')}`);
        const contentSummary = contentParts.join(' | ');

        socket.emit('create-battle', {
            mode: selectedMode,
            battleName: battleName.trim() || undefined,
            contentSummary,
            selectedSubjects, selectedChapters, selectedTopics,
        }, (res) => {
            if (res.success) {
                setWaitingBattleId(res.battleId);
                setWaitingJoinCode(res.joinCode);
                toast.success('Battle created! Share the code or wait for someone to join.');
            } else {
                toast.error(res.message || 'Failed to create battle.');
            }
        });
    };

    // ─── Invite a specific online student ───
    const handleInvitePlayer = (targetUserId) => {
        if (!socket || !waitingBattleId) return;
        socket.emit('invite-player', { targetUserId, battleId: waitingBattleId, joinCode: waitingJoinCode });
        toast.success('Invitation sent!');
    };

    // ─── Join battle by code ───
    const handleJoinByCode = () => {
        if (!socket) return;
        if (!joinCodeInput.trim()) { toast.error('Enter a join code!'); return; }
        setJoiningBattle(true);
        socket.emit('join-battle', { joinCode: joinCodeInput.trim().toUpperCase() }, (res) => {
            setJoiningBattle(false);
            if (res.success) {
                navigate(`/student/muqabla/battle/${res.battle._id}`, {
                    state: { battle: res.battle, mcqs: res.mcqs, isLive: true },
                });
            } else {
                toast.error(res.message || 'Could not join battle.');
            }
        });
    };

    // ─── Join open battle directly ───
    const handleJoinOpenBattle = (battleId) => {
        if (!socket) return;
        setJoiningBattle(true);
        socket.emit('join-battle', { battleId }, (res) => {
            setJoiningBattle(false);
            if (res.success) {
                navigate(`/student/muqabla/battle/${res.battle._id}`, {
                    state: { battle: res.battle, mcqs: res.mcqs, isLive: true },
                });
            } else {
                toast.error(res.message || 'Could not join battle.');
            }
        });
    };

    // ─── Accept invite ───
    const handleAcceptInvite = () => {
        if (!pendingInvite || !socket) return;
        setJoiningBattle(true);
        socket.emit('join-battle', { battleId: pendingInvite.battleId }, (res) => {
            setJoiningBattle(false);
            dismissInvite();
            if (res.success) {
                navigate(`/student/muqabla/battle/${res.battle._id}`, {
                    state: { battle: res.battle, mcqs: res.mcqs, isLive: true },
                });
            } else {
                toast.error(res.message || 'Could not join battle.');
            }
        });
    };

    // ─── Cancel waiting battle ───
    const handleCancelWaiting = () => {
        if (socket && waitingBattleId) {
            socket.emit('cancel-battle', { battleId: waitingBattleId });
            setWaitingBattleId(null);
            setWaitingJoinCode('');
        }
    };

    const battleModes = [
        { id: 'quick', icon: '⚡', title: 'Quick Battle', desc: '10 MCQs • 30s each', mcqs: 10, time: 30, color: '#f59e0b', gradient: 'linear-gradient(135deg, #f59e0b, #f97316)' },
        { id: 'classic', icon: '⚔️', title: 'Classic Duel', desc: '25 MCQs • 36s each', mcqs: 25, time: 36, color: '#f43f5e', gradient: 'linear-gradient(135deg, #f43f5e, #e11d48)' },
        { id: 'ranked', icon: '👑', title: 'Ranked Match', desc: '50 MCQs • 36s each', mcqs: 50, time: 36, color: '#8b5cf6', gradient: 'linear-gradient(135deg, #8b5cf6, #6366f1)' },
    ];

    const handleModeSelect = (modeId) => {
        setSelectedMode(modeId);
        setShowInstructions(true);
    };

    const activeModeData = battleModes.find(m => m.id === selectedMode);

    const statCards = [
        { label: 'Battles Won', value: stats.wins || 0, icon: '🏆', color: '#f59e0b' },
        { label: 'Battles Lost', value: stats.losses || 0, icon: '💔', color: '#f43f5e' },
        { label: 'Win Rate', value: `${stats.winRate || 0}%`, icon: '📈', color: '#06d6a0' },
        { label: 'Total Battles', value: stats.totalBattles || 0, icon: '⚔️', color: '#8b5cf6' },
    ];

    const contentSummary = (() => {
        if (selectedTopics.length > 0) return `${selectedTopics.length} topic${selectedTopics.length > 1 ? 's' : ''} selected`;
        if (selectedChapters.length > 0) return `${selectedChapters.length} chapter${selectedChapters.length > 1 ? 's' : ''} selected`;
        if (selectedSubjects.length > 0) return `${selectedSubjects.length} subject${selectedSubjects.length > 1 ? 's' : ''} selected`;
        return 'Select Subjects, Chapters & Topics';
    })();

    const copyJoinCode = () => {
        navigator.clipboard.writeText(waitingJoinCode);
        toast.success('Code copied!');
    };

    return (
        <StudentLayout title="Muqabla 1v1">
            <div className={`muq-page ${showContent ? 'muq-visible' : ''}`}>

                {/* Hero Section */}
                <div className="muq-hero">
                    <div className="muq-hero-orb muq-hero-orb--1"></div>
                    <div className="muq-hero-orb muq-hero-orb--2"></div>
                    <div className="muq-hero-orb muq-hero-orb--3"></div>
                    <div className="muq-hero-content">
                        <h1 className="muq-hero-title">
                            <span className="muq-hero-icon">⚔️</span>
                            Medix <span className="muq-hero-gradient">Muqabla</span>
                        </h1>
                        <p className="muq-hero-subtitle">
                            Challenge an opponent to real-time MCQ duels. Test your knowledge, speed, and accuracy!
                        </p>
                    </div>
                    <div className="muq-vs-container">
                        <div className="muq-player muq-player--left">
                            <div className="muq-player-avatar">
                                {auth?.user?.photo ? (
                                    <img src={auth.user.photo} alt="You" />
                                ) : (
                                    <span>{auth?.user?.name ? auth.user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '??'}</span>
                                )}
                            </div>
                            <div className="muq-player-name">{auth?.user?.name?.split(' ')[0] || 'You'}</div>
                            <div className="muq-player-rank">Challenger</div>
                        </div>
                        <div className="muq-vs-badge"><span>VS</span></div>
                        <div className="muq-player muq-player--right">
                            <div className="muq-player-avatar muq-player-mystery"><span>?</span></div>
                            <div className="muq-player-name">???</div>
                            <div className="muq-player-rank">Opponent</div>
                        </div>
                    </div>
                </div>

                {/* Online Indicator */}
                <div className="muq-online-bar">
                    <div className="muq-online-dot"></div>
                    <span>{onlineStudents.length} student{onlineStudents.length !== 1 ? 's' : ''} online</span>
                </div>

                {/* Battle Stats */}
                <div className="muq-stats-grid">
                    {statCards.map((stat, i) => (
                        <div className="muq-stat-card" key={i} style={{ '--stat-color': stat.color }}>
                            <div className="muq-stat-icon">{stat.icon}</div>
                            <div className="muq-stat-value">{stat.value}</div>
                            <div className="muq-stat-label">{stat.label}</div>
                        </div>
                    ))}
                </div>

                {/* ─── Join Battle (above battle mode) ─── */}
                <div className="muq-section">
                    <h3 className="muq-section-title"><span>🎯</span> Join Battle</h3>
                    <div className="muq-join-code-section">
                        <label className="muq-join-label">Enter Battle Code</label>
                        <div className="muq-join-row">
                            <input type="text" className="muq-join-input" placeholder="ABC123" value={joinCodeInput} onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())} maxLength={6} />
                            <button className="muq-join-btn" onClick={handleJoinByCode} disabled={joiningBattle || !joinCodeInput.trim()}>
                                {joiningBattle ? <Spin size="small" /> : 'Join ⚔️'}
                            </button>
                        </div>
                    </div>

                    {/* Open Battles */}
                    {openBattles.length > 0 && (
                        <div className="muq-open-battles">
                            <label className="muq-join-label">Open Battles</label>
                            {openBattles.map(b => (
                                <div className="muq-open-battle-card" key={b.battleId}>
                                    <div className="muq-ob-info">
                                        <div className="muq-ob-avatar">
                                            <span>{b.creatorName?.charAt(0)}</span>
                                        </div>
                                        <div>
                                            <div className="muq-ob-name">{b.creatorName}</div>
                                            <div className="muq-ob-meta">{b.mode} • {b.battleName || 'Unnamed'}</div>
                                        </div>
                                    </div>
                                    <button className="muq-ob-join" onClick={() => handleJoinOpenBattle(b.battleId)} disabled={joiningBattle}> Join</button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Battle Setup */}
                <div className="muq-section">
                    <h3 className="muq-section-title"><span>🎮</span> Select Battle Mode</h3>
                    <div className="muq-modes-grid">
                        {battleModes.map((mode) => (
                            <button
                                key={mode.id}
                                className={`muq-mode-card ${selectedMode === mode.id ? 'muq-mode-active' : ''}`}
                                onClick={() => handleModeSelect(mode.id)}
                                style={{ '--mode-color': mode.color, '--mode-gradient': mode.gradient }}
                            >
                                <div className="muq-mode-icon">{mode.icon}</div>
                                <div className="muq-mode-title">{mode.title}</div>
                                <div className="muq-mode-desc">{mode.desc}</div>
                                {selectedMode === mode.id && <div className="muq-mode-selected">✓ Selected</div>}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Content Selection */}
                <div className="muq-section">
                    <h3 className="muq-section-title"><span>📚</span> Choose Content</h3>
                    <div className="muq-name-field">
                        <label className="muq-name-label">Muqabla Name <span>(optional)</span></label>
                        <input type="text" className="muq-name-input" placeholder="e.g. Anatomy Showdown" value={battleName} onChange={(e) => setBattleName(e.target.value)} maxLength={60} />
                    </div>

                    {loadingContent ? (
                        <div style={{ textAlign: 'center', padding: '2rem' }}><Spin size="large" /></div>
                    ) : subjects.length === 0 ? (
                        <div className="muq-empty-subjects"><span>📭</span><p>No subjects available. Make sure you have an active subscription.</p></div>
                    ) : (
                        <>
                            <div className="muq-content-trigger" onClick={() => setContentDropdownOpen(!contentDropdownOpen)}>
                                <span style={{ opacity: selectedSubjects.length > 0 ? 1 : 0.5 }}>{contentSummary}</span>
                                <span className={`muq-trigger-arrow ${contentDropdownOpen ? 'open' : ''}`}>▾</span>
                            </div>

                            {contentDropdownOpen && (
                                <div className="muq-content-dropdown">
                                    {subjects.map(sub => {
                                        const isSelected = selectedSubjects.includes(sub._id);
                                        const isExpanded = expandedSubjects.includes(sub._id);
                                        const subChapters = subjectChaptersMap[sub._id] || [];
                                        const subSelectedCount = subChapters.filter(c => selectedChapters.includes(c._id)).length;
                                        return (
                                            <div key={sub._id} className="muq-content-block">
                                                <div className={`muq-content-subject ${isSelected ? 'active' : ''}`} onClick={() => handleSubjectToggle(sub._id)}>
                                                    <div className={`muq-ch-radio ${isSelected ? 'checked' : ''}`}></div>
                                                    <div className="muq-subject-info">
                                                        <div className="muq-content-subject-name">{sub.name}</div>
                                                        {isSelected && loadingChapters[sub._id] && (
                                                            <div className="muq-subject-meta"><Spin size="small" style={{ marginRight: 4 }} /> Loading chapters...</div>
                                                        )}
                                                        {isSelected && !loadingChapters[sub._id] && subChapters.length > 0 && (
                                                            <div className="muq-subject-meta">{subChapters.length} chapters</div>
                                                        )}
                                                    </div>
                                                    {subSelectedCount > 0 && <span className="muq-selected-badge">{subSelectedCount} selected</span>}
                                                    {isSelected && subChapters.length > 0 && (
                                                        <span className={`muq-subject-arrow ${isExpanded ? 'open' : ''}`} onClick={(e) => { e.stopPropagation(); toggleExpandSubject(sub._id); }}>▾</span>
                                                    )}
                                                </div>
                                                {isSelected && isExpanded && subChapters.length > 0 && (
                                                    <div className="muq-content-chapters">
                                                        <div className="muq-chapters-actions">
                                                            <span onClick={(e) => { e.stopPropagation(); setSelectedChapters(prev => [...new Set([...prev, ...subChapters.map(c => c._id)])]); }}>✔ Select All</span>
                                                            <span onClick={(e) => { e.stopPropagation(); const ids = subChapters.map(c => c._id); setSelectedChapters(prev => prev.filter(id => !ids.includes(id))); }}>✖ Clear All</span>
                                                        </div>
                                                        {subChapters.map(ch => {
                                                            const isChSelected = selectedChapters.includes(ch._id);
                                                            return (
                                                                <div key={ch._id} className={`muq-content-chapter ${isChSelected ? 'active' : ''}`} onClick={(e) => { e.stopPropagation(); handleChapterSelection(ch._id); }}>
                                                                    <div className={`muq-ch-radio ${isChSelected ? 'checked' : ''}`}></div>
                                                                    <span className="muq-ch-name">{ch.name}</span>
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

                            {loadingTopics && (
                                <div className="muq-topics-section">
                                    <label className="muq-topics-label">Topics</label>
                                    <div style={{ padding: '0.5rem 0' }}><Spin size="small" /> <span style={{ color: '#64748b', fontSize: '0.8rem', marginLeft: 6 }}>Loading topics...</span></div>
                                </div>
                            )}
                            {!loadingTopics && topics.length > 0 && (
                                <div className="muq-topics-section">
                                    <label className="muq-topics-label">Topics</label>
                                    <div className="muq-topics-pills">
                                        {topics.map(topic => (
                                            topic && topic._id && (
                                                <button key={topic._id} className={`muq-topic-pill ${selectedTopics.includes(topic._id) ? 'active' : ''}`} onClick={() => handleTopicSelection(topic._id)}>
                                                    {topic.name}
                                                </button>
                                            )
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Start Battle — Tabs: Solo vs Live */}
                {selectedMode && (
                    <div className="muq-section">
                        <h3 className="muq-section-title"><span>🚀</span> Start Battle</h3>
                        <div className="muq-battle-tabs">
                            <button className={`muq-tab active`} onClick={() => { setShowCreateInfo(true); }}>⚔️ Create Battle</button>
                        </div>

                        {/* Create Tab Info Popup */}
                        {showCreateInfo && (
                            <div className="muq-popup-overlay" onClick={() => setShowCreateInfo(false)}>
                                <div className="muq-popup" onClick={(e) => e.stopPropagation()}>
                                    <div className="muq-popup-icon">⚔️</div>
                                    <h3 className="muq-popup-title">Create a Battle</h3>
                                    <div className="muq-popup-settings">
                                        <div className="muq-popup-setting"><span className="muq-popup-setting-icon">🤖</span><span>Click <strong>Play Solo</strong> to battle the Medix Bot</span></div>
                                        <div className="muq-popup-setting"><span className="muq-popup-setting-icon">👥</span><span>Click <strong>Challenge a Student</strong> to challenge someone online or by sharing the battle code</span></div>
                                    </div>
                                    <button className="muq-popup-btn" onClick={() => setShowCreateInfo(false)}>Got it! 👍</button>
                                </div>
                            </div>
                        )}

                        {/* Join Tab Info Popup */}
                        {showJoinInfo && (
                            <div className="muq-popup-overlay" onClick={() => setShowJoinInfo(false)}>
                                <div className="muq-popup" onClick={(e) => e.stopPropagation()}>
                                    <div className="muq-popup-icon">🎯</div>
                                    <h3 className="muq-popup-title">Join a Battle</h3>
                                    <div className="muq-popup-settings">
                                        <div className="muq-popup-setting"><span className="muq-popup-setting-icon">🔑</span><span>Enter the <strong>6-character battle code</strong> from a fellow student to join their battle</span></div>
                                        <div className="muq-popup-setting"><span className="muq-popup-setting-icon">📋</span><span>Or join any <strong>open battle</strong> listed below</span></div>
                                    </div>
                                    <button className="muq-popup-btn" onClick={() => setShowJoinInfo(false)}>Got it! 👍</button>
                                </div>
                            </div>
                        )}

                        {activeTab === 'create' && (
                            <div className="muq-tab-content">
                                <div className="muq-battle-actions">
                                    <button className="muq-start-btn muq-btn-solo" onClick={handleStartSolo} disabled={selectedSubjects.length === 0 || starting}>
                                        {starting ? <><Spin size="small" /> Starting...</> : <>🤖 Play Solo (vs Bot)</>}
                                    </button>
                                    <div className="muq-btn-divider"><span>OR</span></div>
                                    <button className="muq-start-btn muq-btn-live" onClick={handleCreateLiveBattle} disabled={selectedSubjects.length === 0}>
                                        👥 Challenge a Student
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Waiting Overlay */}
                {waitingBattleId && (
                    <div className="muq-popup-overlay">
                        <div className="muq-popup muq-waiting-popup">
                            <div className="muq-waiting-spinner"><Spin size="large" /></div>
                            <h3 className="muq-popup-title">Waiting for Opponent...</h3>
                            <p className="muq-popup-instruction">Share this code with another student to join your battle:</p>
                            <div className="muq-join-code-display" onClick={copyJoinCode}>
                                <span className="muq-code-text">{waitingJoinCode}</span>
                                <span className="muq-code-copy">📋 Copy</span>
                            </div>

                            {/* Online Students to Invite */}
                            {onlineStudents.length > 0 && (
                                <div className="muq-invite-list">
                                    <label className="muq-invite-label">Invite Online Students</label>
                                    {onlineStudents.slice(0, 8).map(s => (
                                        <div className="muq-invite-row" key={s.userId}>
                                            <div className="muq-invite-avatar">
                                                <span>{s.name?.charAt(0)}</span>
                                            </div>
                                            <span className="muq-invite-name">{s.name}</span>
                                            <button className="muq-invite-btn" onClick={() => handleInvitePlayer(s.userId)}>Invite ⚔️</button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <button className="muq-popup-btn muq-cancel-btn" onClick={handleCancelWaiting}>Cancel Battle</button>
                        </div>
                    </div>
                )}

                {/* Instructions Popup */}
                {showInstructions && activeModeData && (
                    <div className="muq-popup-overlay" onClick={() => setShowInstructions(false)}>
                        <div className="muq-popup" onClick={(e) => e.stopPropagation()}>
                            <div className="muq-popup-icon">{activeModeData.icon}</div>
                            <h3 className="muq-popup-title">{activeModeData.title} Selected</h3>
                            <div className="muq-popup-settings">
                                <div className="muq-popup-setting"><span className="muq-popup-setting-icon">📝</span><span>{activeModeData.mcqs} Random MCQs</span></div>
                                <div className="muq-popup-setting"><span className="muq-popup-setting-icon">⏱️</span><span>{activeModeData.time} seconds per question</span></div>
                                <div className="muq-popup-setting"><span className="muq-popup-setting-icon">🎯</span><span>Speed bonus for faster answers</span></div>
                            </div>
                            <p className="muq-popup-instruction">
                                Now choose your <strong>Content</strong> below — select from <strong>Subjects</strong>, <strong>Chapters</strong>, and <strong>Topics</strong>. The battle will be created from randomly chosen questions based on your selection.
                            </p>
                            <button className="muq-popup-btn" onClick={() => setShowInstructions(false)}>Got it! ⚔️</button>
                        </div>
                    </div>
                )}

                {/* Incoming Invite Popup */}
                {pendingInvite && (
                    <div className="muq-popup-overlay">
                        <div className="muq-popup">
                            <div className="muq-popup-icon">⚔️</div>
                            <h3 className="muq-popup-title">Battle Invite!</h3>
                            <div className="muq-invite-from">
                                <div className="muq-invite-from-avatar">
                                    {pendingInvite.fromPhoto ? <img src={pendingInvite.fromPhoto} alt="" /> : <span>{pendingInvite.fromName?.charAt(0)}</span>}
                                </div>
                                <div>
                                    <div className="muq-invite-from-name">{pendingInvite.fromName}</div>
                                    <div className="muq-invite-from-mode">{pendingInvite.mode} battle</div>
                                </div>
                            </div>
                            {pendingInvite.battleName && (
                                <div style={{
                                    background: 'rgba(244, 63, 94, 0.08)',
                                    border: '1px solid rgba(244, 63, 94, 0.15)',
                                    borderRadius: '8px',
                                    padding: '8px 14px',
                                    marginTop: '8px',
                                    textAlign: 'center',
                                }}>
                                    <div style={{ fontSize: '0.65rem', color: '#94a3b8', fontWeight: 600, marginBottom: 2, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Battle Name</div>
                                    <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#f43f5e' }}>{pendingInvite.battleName}</div>
                                </div>
                            )}
                            {pendingInvite.contentSummary && (
                                <div style={{
                                    background: 'rgba(139, 92, 246, 0.06)',
                                    border: '1px solid rgba(139, 92, 246, 0.12)',
                                    borderRadius: '8px',
                                    padding: '8px 14px',
                                    marginTop: '6px',
                                    textAlign: 'center',
                                }}>
                                    <div style={{ fontSize: '0.65rem', color: '#94a3b8', fontWeight: 600, marginBottom: 2, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Test Content</div>
                                    <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#8b5cf6', lineHeight: 1.5 }}>{pendingInvite.contentSummary}</div>
                                </div>
                            )}
                            <p className="muq-popup-instruction">wants to battle you! Accept the challenge?</p>
                            <div className="muq-invite-actions">
                                <button className="muq-popup-btn" onClick={handleAcceptInvite} disabled={joiningBattle}>
                                    {joiningBattle ? <Spin size="small" /> : 'Accept ⚔️'}
                                </button>
                                <button className="muq-popup-btn muq-cancel-btn" onClick={dismissInvite}>Decline</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Battle History */}
                {battleHistory.length > 0 && (
                    <div className="muq-section">
                        <h3 className="muq-section-title"><span>📜</span> Recent Battles</h3>
                        <div className="muq-history-list">
                            {battleHistory.map((battle) => (
                                <div className={`muq-history-item muq-history-${battle.result}`} key={battle._id} onClick={() => navigate(`/student/muqabla/result/${battle._id}`)}>
                                    <div className="muq-history-result">{battle.result === 'win' ? '🏆' : battle.result === 'loss' ? '💔' : '🤝'}</div>
                                    <div className="muq-history-info">
                                        <div className="muq-history-opponent">vs {battle.opponentName}</div>
                                        <div className="muq-history-meta">{battle.subject?.name || 'Unknown'} • {battle.mode}</div>
                                    </div>
                                    <div className="muq-history-score">
                                        <span className="muq-history-player-score">{battle.playerScore}</span>
                                        <span className="muq-history-separator">-</span>
                                        <span className="muq-history-opp-score">{battle.opponentScore}</span>
                                    </div>
                                    <div className={`muq-history-badge muq-badge-${battle.result}`}>{battle.result.toUpperCase()}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Muqabla Leaderboard */}
                <div className="muq-section">
                    <h3 className="muq-section-title"><span>🏅</span> Muqabla Leaderboard</h3>
                    {leaderboard.length === 0 ? (
                        <div className="muq-empty-subjects"><span>🏆</span><p>No battles played yet. Be the first to compete!</p></div>
                    ) : (
                        <>
                            <div className="muq-lb-table">
                                <div className="muq-lb-header">
                                    <span className="muq-lb-col muq-lb-rank">#</span>
                                    <span className="muq-lb-col muq-lb-player">Player</span>
                                    <span className="muq-lb-col muq-lb-stat">B</span>
                                    <span className="muq-lb-col muq-lb-stat">W</span>
                                    <span className="muq-lb-col muq-lb-stat">L</span>
                                    <span className="muq-lb-col muq-lb-stat">Win%</span>
                                    <span className="muq-lb-col muq-lb-score">Score</span>
                                </div>
                                {leaderboard.slice(0, 5).map((player, idx) => {
                                    const isMe = player._id === userId;
                                    return (
                                        <div className={`muq-lb-row ${isMe ? 'muq-lb-me' : ''} ${idx < 3 ? 'muq-lb-top' : ''}`} key={player._id}>
                                            <span className={`muq-lb-col muq-lb-rank muq-lb-rank-${idx + 1}`}>{idx + 1}</span>
                                            <span className="muq-lb-col muq-lb-player">
                                                <span className="muq-lb-name">{player.name}{isMe && <span className="muq-lb-you">YOU</span>}</span>
                                            </span>
                                            <span className="muq-lb-col muq-lb-stat">{player.totalBattles}</span>
                                            <span className="muq-lb-col muq-lb-stat muq-lb-win">{player.wins}</span>
                                            <span className="muq-lb-col muq-lb-stat muq-lb-loss">{player.losses}</span>
                                            <span className="muq-lb-col muq-lb-stat">{player.winRate}%</span>
                                            <span className="muq-lb-col muq-lb-score">{player.totalScore}</span>
                                        </div>
                                    );
                                })}
                            </div>
                            <div className="muq-lb-footer">
                                <button className="muq-lb-view-all-btn" onClick={() => navigate('/student/muqabla/leaderboard')}>
                                    🏆 View Complete Leaderboard
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </StudentLayout>
    );
};

export default Muqabla;
