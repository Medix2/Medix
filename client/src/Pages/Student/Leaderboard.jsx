import React, { useState, useEffect, useContext } from 'react';
import StudentLayout from '../../Components/StudentLayout';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { AuthContext } from '../../Context/AuthContext';
import { LuSearch, LuUser } from 'react-icons/lu';
import '../../Styles/PageStyles/Leaderboard.css';

const API_URL = process.env.REACT_APP_API_URL;

const Leaderboard = () => {
    const [auth] = useContext(AuthContext);
    const [activeTab, setActiveTab] = useState('overall');
    const [showDisclaimer, setShowDisclaimer] = useState(true);

    // Overall state
    const [leaderboard, setLeaderboard] = useState([]);
    const [currentUser, setCurrentUser] = useState({ rank: '-', correctMcqs: 0 });
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [timePeriod, setTimePeriod] = useState('all');
    const [totalUsers, setTotalUsers] = useState(0);

    // Per-test state
    const [tests, setTests] = useState([]);
    const [selectedTest, setSelectedTest] = useState('');
    const [testLeaderboard, setTestLeaderboard] = useState([]);
    const [testCurrentUser, setTestCurrentUser] = useState({ rank: '-', accuracy: 0 });
    const [isTestLoading, setIsTestLoading] = useState(false);

    const fetchLeaderboard = async () => {
        setIsLoading(true);
        try {
            const response = await axios.get(`${API_URL}/api/v1/leaderboard/rankings`, {
                params: { period: timePeriod, search: searchQuery }
            });
            if (response.data.success) {
                setLeaderboard(response.data.leaderboard);
                setCurrentUser(response.data.currentUser);
                setTotalUsers(response.data.totalUsers);
            }
        } catch (error) {
            toast.error('Failed to load leaderboard');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchTests = async () => {
        try {
            const response = await axios.get(`${API_URL}/api/v1/leaderboard/tests`);
            if (response.data.success) {
                setTests(response.data.tests);
                if (response.data.tests.length > 0 && !selectedTest) {
                    setSelectedTest(response.data.tests[0]._id);
                }
            }
        } catch (error) {
            console.error('Error fetching tests:', error);
        }
    };

    const fetchTestLeaderboard = async (testId) => {
        if (!testId) return;
        setIsTestLoading(true);
        try {
            const response = await axios.get(`${API_URL}/api/v1/leaderboard/test/${testId}`);
            if (response.data.success) {
                setTestLeaderboard(response.data.leaderboard);
                setTestCurrentUser(response.data.currentUser);
            }
        } catch (error) {
            toast.error('Failed to load test leaderboard');
        } finally {
            setIsTestLoading(false);
        }
    };

    useEffect(() => { fetchLeaderboard(); }, [timePeriod]);
    useEffect(() => { fetchTests(); }, []);
    useEffect(() => { if (selectedTest) fetchTestLeaderboard(selectedTest); }, [selectedTest]);

    const handleSearch = (e) => { e.preventDefault(); fetchLeaderboard(); };

    // Extract top 3 and the rest
    const top3 = leaderboard.slice(0, 3);
    const rest = leaderboard.slice(3);

    // For per-test
    const testTop3 = testLeaderboard.slice(0, 3);
    const testRest = testLeaderboard.slice(3);

    // Podium order: [2nd, 1st, 3rd]
    const podiumOrder = (items, valueKey) => {
        const first = items[0] || null;
        const second = items[1] || null;
        const third = items[2] || null;
        return [second, first, third].map((item, i) => ({ item, position: [2, 1, 3][i], valueKey }));
    };

    const getPodiumEmoji = (pos) => {
        if (pos === 1) return '👑';
        if (pos === 2) return '🔥';
        return '⚡';
    };

    const renderPodium = (items, valueKey) => {
        const blocks = podiumOrder(items, valueKey);
        return (
            <div className="lb-podium">
                {blocks.map(({ item, position }, i) => (
                    <div key={i} className={`lb-podium-slot lb-podium-slot--${position}`}>
                        {item ? (
                            <>
                                <div className="lb-podium-emoji">{getPodiumEmoji(position)}</div>
                                <div className="lb-podium-avatar">
                                    <LuUser />
                                </div>
                                <div className="lb-podium-name">{item.name}</div>
                                <div className="lb-podium-streak">🔥 {item.streak || 0} day streak</div>
                                <div className="lb-podium-score">
                                    {valueKey === 'correctMcqs'
                                        ? item.correctMcqs?.toLocaleString()
                                        : `${item.accuracy}%`}
                                </div>
                                <div className={`lb-podium-block lb-podium-block--${position}`}>
                                    <span>{position}</span>
                                </div>
                            </>
                        ) : (
                            <div className="lb-podium-block lb-podium-block--empty">
                                <span>{position}</span>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        );
    };

    const rankEmojis = { 4: '💎', 5: '🌟', 6: '✨', 7: '🔷', 8: '🎯', 9: '🏅', 10: '🎖️' };

    const renderRow = (entry, idx, valueKey) => (
        <div
            key={entry.userId || idx}
            className={`lb-row ${entry.userId === auth?.user?._id ? 'lb-row--me' : ''}`}
        >
            <span className="lb-row-rank">{entry.rank}</span>
            <div className="lb-row-user">
                {entry.rank <= 10 && rankEmojis[entry.rank] ? (
                    <span className="lb-row-emoji">{rankEmojis[entry.rank]}</span>
                ) : (
                    <div className="lb-row-avatar">
                        <LuUser />
                    </div>
                )}
                <div className="lb-row-user-info">
                    <span className="lb-row-name">{entry.name}</span>
                    <span className="lb-row-streak">🔥 {entry.streak || 0} day streak</span>
                </div>
            </div>
            <span className="lb-row-val">
                {valueKey === 'correctMcqs'
                    ? entry.correctMcqs?.toLocaleString()
                    : `${entry.accuracy}%`}
            </span>
        </div>
    );

    return (
        <StudentLayout title="Leaderboard">
            <div className="lb-page">

                {/* Disclaimer Popup */}
                {showDisclaimer && (
                    <div className="lb-disclaimer-overlay" onClick={() => setShowDisclaimer(false)}>
                        <div className="lb-disclaimer-popup" onClick={e => e.stopPropagation()}>
                            <div className="lb-disclaimer-icon">ℹ️</div>
                            <h3 className="lb-disclaimer-title">Disclaimer</h3>
                            <p className="lb-disclaimer-text">
                                This leaderboard is based on the number of <strong>Correct MCQs</strong> out of <strong>Total Attempted MCQs</strong>.
                            </p>
                            <button className="lb-disclaimer-btn" onClick={() => setShowDisclaimer(false)}>Got it</button>
                        </div>
                    </div>
                )}
                {/* Header */}
                <div className="lb-header">
                    <div>
                        <h2 className="lb-title">Leaderboard</h2>
                        <p className="lb-subtitle">Top performers {timePeriod === 'all' ? 'all time' : `this ${timePeriod}`}</p>
                    </div>
                </div>

                {/* Section tabs */}
                <div className="lb-section-tabs">
                    <button
                        className={`lb-section-tab ${activeTab === 'overall' ? 'lb-section-tab--active' : ''}`}
                        onClick={() => setActiveTab('overall')}
                    >Overall</button>
                    <button
                        className={`lb-section-tab ${activeTab === 'per-test' ? 'lb-section-tab--active' : ''}`}
                        onClick={() => setActiveTab('per-test')}
                    >Per Test</button>
                </div>

                {/* ===== OVERALL ===== */}
                {activeTab === 'overall' && (
                    <>
                        {/* Time filter pills + Search */}
                        <div className="lb-filters-wrap">
                            <div className="lb-pills">
                                {[
                                    { value: 'all', label: 'All Time' },
                                    { value: 'daily', label: 'Daily' },
                                ].map(p => (
                                    <button
                                        key={p.value}
                                        className={`lb-pill ${timePeriod === p.value ? 'lb-pill--active' : ''}`}
                                        onClick={() => setTimePeriod(p.value)}
                                    >{p.label}</button>
                                ))}
                                <select
                                    className={`lb-pill lb-pill-select ${!['all', 'daily'].includes(timePeriod) ? 'lb-pill--active' : ''}`}
                                    value={['all', 'daily'].includes(timePeriod) ? '' : timePeriod}
                                    onChange={(e) => { if (e.target.value) setTimePeriod(e.target.value); }}
                                >
                                    <option value="" disabled>Custom</option>
                                    <option value="7d">Last 7 Days</option>
                                    <option value="1m">1 Month</option>
                                    <option value="2m">2 Months</option>
                                    <option value="3m">3 Months</option>
                                </select>
                            </div>
                            <form onSubmit={handleSearch} className="lb-search-wrap">
                                <LuSearch className="lb-search-icon" />
                                <input
                                    type="text"
                                    placeholder="Search students..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="lb-search"
                                />
                            </form>
                        </div>

                        {isLoading ? (
                            <div className="lb-loading"><div className="lb-spinner" /> Loading...</div>
                        ) : (
                            <>
                                {/* Podium */}
                                {top3.length > 0 && renderPodium(top3, 'correctMcqs')}

                                {/* Your Rank */}
                                <div className="lb-your-rank">
                                    <span className="lb-your-rank-pos">#{currentUser.rank}</span>
                                    <div className="lb-your-rank-info">
                                        <span className="lb-your-rank-label">Your Ranking</span>
                                        <span className="lb-your-rank-name">{auth?.user?.name}</span>
                                    </div>
                                    <span className="lb-your-rank-val">{currentUser.correctMcqs?.toLocaleString()} Correct</span>
                                </div>

                                {/* Rest of rankings */}
                                <div className="lb-list">
                                    {rest.map((entry, i) => renderRow(entry, i, 'correctMcqs'))}
                                    {rest.length === 0 && top3.length > 0 && (
                                        <div className="lb-empty-sm">No more students to display</div>
                                    )}
                                </div>
                            </>
                        )}
                    </>
                )}

                {/* ===== PER-TEST ===== */}
                {activeTab === 'per-test' && (
                    <>
                        {/* Test selector */}
                        <div className="lb-test-selector">
                            <select
                                value={selectedTest}
                                onChange={(e) => setSelectedTest(e.target.value)}
                                className="lb-select"
                            >
                                {tests.map(t => (
                                    <option key={t._id} value={t._id}>{t.name}</option>
                                ))}
                            </select>
                        </div>

                        {isTestLoading ? (
                            <div className="lb-loading"><div className="lb-spinner" /> Loading...</div>
                        ) : testLeaderboard.length === 0 ? (
                            <div className="lb-empty">No attempts for this test yet</div>
                        ) : (
                            <>
                                {testTop3.length > 0 && renderPodium(testTop3, 'accuracy')}

                                <div className="lb-list">
                                    {testRest.map((entry, i) => renderRow(entry, i, 'accuracy'))}
                                    {testRest.length === 0 && testTop3.length > 0 && (
                                        <div className="lb-empty-sm">No more students to display</div>
                                    )}
                                </div>
                            </>
                        )}
                    </>
                )}
            </div>
        </StudentLayout>
    );
};

export default Leaderboard;
