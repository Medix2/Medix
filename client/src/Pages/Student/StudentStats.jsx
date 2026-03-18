import React, { useState, useEffect, useContext } from 'react';
import StudentLayout from '../../Components/StudentLayout';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { AuthContext } from "../../Context/AuthContext";
import { useTheme } from "../../Context/ThemeContext";
import {
    PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
    BarChart, Bar, XAxis, YAxis, CartesianGrid,
    LineChart, Line, Area, AreaChart
} from 'recharts';
import {
    LuBookOpen, LuBrain, LuFileText, LuTarget,
    LuClock, LuTrendingUp, LuBarChart3, LuPieChart, LuFlame
} from 'react-icons/lu';
import '../../Styles/PageStyles/StudentStats.css';
const API_URL = process.env.REACT_APP_API_URL;

/* ---- Custom Tooltip ---- */
const CustomTooltip = ({ active, payload, label, formatter }) => {
    if (!active || !payload || !payload.length) return null;
    return (
        <div className="sp-tooltip">
            <div className="sp-tooltip-label">{label}</div>
            {payload.map((entry, i) => (
                <div key={i} className="sp-tooltip-value" style={{ color: entry.color }}>
                    {formatter ? formatter(entry.value, entry.name) : `${entry.name}: ${entry.value}`}
                </div>
            ))}
        </div>
    );
};

const CHART_COLORS = ['#14b8a6', '#8b5cf6', '#f43f5e'];

const StudentStats = () => {
    const [stats, setStats] = useState({
        preparationAttempts: 0,
        totalMcqs: 0,
        dailyStreak: 0,
        testAttempts: 0,
        quizAttempts: 0,
        accuracy: 0,
        totalTime: "00:00:00",
        preparationTime: "00:00:00",
        testTime: "00:00:00",
        quizTime: "00:00:00",
        preparationStartTime: null,
        preparationEndTime: null,
        testStartTime: null,
        testEndTime: null,
        quizStartTime: null,
        quizEndTime: null,
        accuracyOverTime: [],
        weeklyAccuracy: [],
        correctMcqs: 0,
        incorrectMcqs: 0,
        skippedMcqs: 0,
        strongAreas: [],
        weakAreas: [],
        recentActivity: [],
    });
    const [loading, setLoading] = useState(false);
    const [auth] = useContext(AuthContext);
    const { isDark } = useTheme();
    const userId = auth?.user?._id;

    useEffect(() => {
        const fetchStats = async () => {
            setLoading(true);
            try {
                const preparationResponse = await axios.get(`${API_URL}/api/v1/attempts/user/${userId}`);
                const testResponse = await axios.get(`${API_URL}/api/v1/attempts/test-attempts/user/${userId}`);
                const quizResponse = await axios.get(`${API_URL}/api/v1/attempts/quiz-attempts/user/${userId}`);

                const preparationAttempts = preparationResponse.data.attempts.length;
                const testAttempts = testResponse.data.attempts.length;
                const quizAttempts = quizResponse.data.attempts.length;

                let totalScore = 0;
                let totalQuestions = 0;
                let totalSeconds = 0;
                let preparationSeconds = 0;
                let testSeconds = 0;
                let quizSeconds = 0;
                let preparationStart = null;
                let preparationEnd = null;
                let testStart = null;
                let testEnd = null;
                let quizStart = null;
                let quizEnd = null;

                if (preparationResponse.data.attempts.length > 0) {
                    preparationStart = preparationResponse.data.attempts[0].startTime;
                    preparationEnd = preparationResponse.data.attempts[preparationResponse.data.attempts.length - 1].endTime;
                }
                if (testResponse.data.attempts.length > 0) {
                    testStart = testResponse.data.attempts[0].startTime;
                    testEnd = testResponse.data.attempts[testResponse.data.attempts.length - 1].endTime;
                }
                if (quizResponse.data.attempts.length > 0) {
                    quizStart = quizResponse.data.attempts[0].startTime;
                    quizEnd = quizResponse.data.attempts[quizResponse.data.attempts.length - 1].endTime;
                }

                preparationResponse.data.attempts.forEach(attempt => {
                    totalScore += attempt.score;
                    totalQuestions += attempt.attemptedQuestions.length;
                    preparationSeconds += calculateSeconds(attempt.startTime, attempt.endTime);
                });
                testResponse.data.attempts.forEach(attempt => {
                    totalScore += attempt.score;
                    totalQuestions += attempt.attemptedQuestions.length;
                    testSeconds += calculateSeconds(attempt.startTime, attempt.endTime);
                });
                quizResponse.data.attempts.forEach(attempt => {
                    totalScore += attempt.score;
                    totalQuestions += attempt.attemptedQuestions.length;
                    quizSeconds += calculateSeconds(attempt.startTime, attempt.endTime);
                });

                let totalStartTime;
                let totalEndTime;
                if (preparationResponse.data.attempts.length > 0) {
                    totalStartTime = preparationResponse.data.attempts[0].startTime;
                    totalEndTime = preparationResponse.data.attempts[preparationResponse.data.attempts.length - 1].endTime;
                } else if (testResponse.data.attempts.length > 0) {
                    totalStartTime = testResponse.data.attempts[0].startTime;
                    totalEndTime = testResponse.data.attempts[testResponse.data.attempts.length - 1].endTime;
                } else if (quizResponse.data.attempts.length > 0) {
                    totalStartTime = quizResponse.data.attempts[0].startTime;
                    totalEndTime = quizResponse.data.attempts[quizResponse.data.attempts.length - 1].endTime;
                }

                if (totalStartTime && totalEndTime) {
                    totalSeconds = calculateSeconds(totalStartTime, totalEndTime);
                }

                const accuracy = totalQuestions > 0 ? (totalScore / totalQuestions) * 100 : 0;

                // Count correct, incorrect, skipped
                let correctCount = 0, incorrectCount = 0, skippedCount = 0;
                const countFromAttempts = (attempts) => {
                    attempts.forEach(attempt => {
                        attempt.attemptedQuestions.forEach(q => {
                            if (!q.selectedAnswer || q.selectedAnswer === '') {
                                skippedCount++;
                            } else if (q.isCorrect) {
                                correctCount++;
                            } else {
                                incorrectCount++;
                            }
                        });
                    });
                };
                countFromAttempts(preparationResponse.data.attempts);
                countFromAttempts(testResponse.data.attempts);
                countFromAttempts(quizResponse.data.attempts);

                const allAttempts = [
                    ...preparationResponse.data.attempts.map(a => ({ ...a, type: 'Preparation', date: new Date(a.startTime).toLocaleDateString() })),
                    ...testResponse.data.attempts.map(a => ({ ...a, type: 'Test', date: new Date(a.startTime).toLocaleDateString() })),
                    ...quizResponse.data.attempts.map(a => ({ ...a, type: 'Quiz', date: new Date(a.startTime).toLocaleDateString() })),
                ];
                allAttempts.sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

                // Group attempts by week and compute weekly accuracy
                const getWeekNumber = (d) => {
                    const date = new Date(d);
                    const firstDay = new Date(date.getFullYear(), 0, 1);
                    return Math.ceil(((date - firstDay) / 86400000 + firstDay.getDay() + 1) / 7);
                };

                const weekMap = {};
                allAttempts.forEach(a => {
                    const d = new Date(a.startTime);
                    const wk = `${d.getFullYear()}-W${getWeekNumber(d)}`;
                    if (!weekMap[wk]) weekMap[wk] = { score: 0, questions: 0 };
                    weekMap[wk].score += a.score;
                    weekMap[wk].questions += a.attemptedQuestions.length;
                });

                const weekKeys = Object.keys(weekMap).sort();
                const weeklyScoreData = weekKeys.map((wk, i) => ({
                    time: `Week ${i + 1}`,
                    accuracy: weekMap[wk].questions > 0 ? parseFloat(((weekMap[wk].score / weekMap[wk].questions) * 100).toFixed(1)) : 0,
                }));

                // Calculate daily streak
                const activityDates = new Set(
                    allAttempts.map(a => {
                        const d = new Date(a.startTime);
                        return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
                    })
                );
                let streak = 0;
                const today = new Date();
                for (let i = 0; i < 365; i++) {
                    const checkDate = new Date(today);
                    checkDate.setDate(today.getDate() - i);
                    const key = `${checkDate.getFullYear()}-${checkDate.getMonth()}-${checkDate.getDate()}`;
                    if (activityDates.has(key)) {
                        streak++;
                    } else if (i > 0) {
                        break;
                    }
                }

                // Calculate weekly accuracy (last 7 days)
                const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                const weeklyAcc = [];
                for (let i = 6; i >= 0; i--) {
                    const d = new Date(today);
                    d.setDate(today.getDate() - i);
                    const dayKey = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
                    const dayAttempts = allAttempts.filter(a => {
                        const ad = new Date(a.startTime);
                        return `${ad.getFullYear()}-${ad.getMonth()}-${ad.getDate()}` === dayKey;
                    });
                    let dayScore = 0, dayQs = 0;
                    dayAttempts.forEach(a => { dayScore += a.score; dayQs += a.attemptedQuestions.length; });
                    weeklyAcc.push({
                        day: dayNames[d.getDay()],
                        accuracy: dayQs > 0 ? Math.round((dayScore / dayQs) * 100) : null,
                    });
                }

                setStats({
                    preparationAttempts, testAttempts, quizAttempts,
                    totalMcqs: totalQuestions,
                    dailyStreak: streak,
                    weeklyAccuracy: weeklyAcc,
                    correctMcqs: correctCount,
                    incorrectMcqs: incorrectCount,
                    skippedMcqs: skippedCount,
                    // Per-test accuracy for strong/weak areas
                    strongAreas: (() => {
                        const testMap = {};
                        testResponse.data.attempts.forEach(a => {
                            const name = a.test?.name || 'Unknown Test';
                            if (!testMap[name]) testMap[name] = { score: 0, total: 0 };
                            testMap[name].score += a.score;
                            testMap[name].total += a.attemptedQuestions.length;
                        });
                        preparationResponse.data.attempts.forEach(a => {
                            const name = a.topic?.name || 'Unknown Topic';
                            if (!testMap[name]) testMap[name] = { score: 0, total: 0 };
                            testMap[name].score += a.score;
                            testMap[name].total += a.attemptedQuestions.length;
                        });
                        const areas = Object.entries(testMap)
                            .map(([name, d]) => ({ name, accuracy: d.total > 0 ? Math.round((d.score / d.total) * 100) : 0 }))
                            .sort((a, b) => b.accuracy - a.accuracy);
                        return areas.filter(a => a.accuracy >= 60).slice(0, 3);
                    })(),
                    weakAreas: (() => {
                        const testMap = {};
                        testResponse.data.attempts.forEach(a => {
                            const name = a.test?.name || 'Unknown Test';
                            if (!testMap[name]) testMap[name] = { score: 0, total: 0 };
                            testMap[name].score += a.score;
                            testMap[name].total += a.attemptedQuestions.length;
                        });
                        preparationResponse.data.attempts.forEach(a => {
                            const name = a.topic?.name || 'Unknown Topic';
                            if (!testMap[name]) testMap[name] = { score: 0, total: 0 };
                            testMap[name].score += a.score;
                            testMap[name].total += a.attemptedQuestions.length;
                        });
                        const areas = Object.entries(testMap)
                            .map(([name, d]) => ({ name, accuracy: d.total > 0 ? Math.round((d.score / d.total) * 100) : 0 }))
                            .sort((a, b) => a.accuracy - b.accuracy);
                        return areas.filter(a => a.accuracy < 60).slice(0, 3);
                    })(),
                    recentActivity: (() => {
                        const all = [
                            ...testResponse.data.attempts.map(a => ({
                                label: a.test?.name || 'Test',
                                score: a.attemptedQuestions.length > 0 ? Math.round((a.score / a.attemptedQuestions.length) * 100) : 0,
                                type: 'Test',
                                time: a.endTime || a.startTime,
                            })),
                            ...preparationResponse.data.attempts.map(a => ({
                                label: a.topic?.name || 'Preparation',
                                score: a.attemptedQuestions.length > 0 ? Math.round((a.score / a.attemptedQuestions.length) * 100) : 0,
                                type: 'Prep',
                                time: a.endTime || a.startTime,
                            })),
                            ...quizResponse.data.attempts.map(a => ({
                                label: 'AI Quiz',
                                score: a.attemptedQuestions.length > 0 ? Math.round((a.score / a.attemptedQuestions.length) * 100) : 0,
                                type: 'Quiz',
                                time: a.endTime || a.startTime,
                            })),
                        ];
                        all.sort((a, b) => new Date(b.time) - new Date(a.time));
                        return all.slice(0, 5);
                    })(),
                    accuracy: accuracy.toFixed(1),
                    totalTime: formatTime(totalSeconds),
                    preparationTime: formatTime(preparationSeconds),
                    testTime: formatTime(testSeconds),
                    quizTime: formatTime(quizSeconds),
                    preparationStartTime: preparationStart, preparationEndTime: preparationEnd,
                    testStartTime: testStart, testEndTime: testEnd,
                    quizStartTime: quizStart, quizEndTime: quizEnd,
                    accuracyOverTime: weeklyScoreData,
                });
            } catch (error) {
                console.error("Error fetching statistics:", error);
                toast.error("Failed to fetch statistics.");
            } finally {
                setLoading(false);
            }
        };
        if (userId) fetchStats();
        // eslint-disable-next-line
    }, [userId]);

    const calculateSeconds = (startTime, endTime) => {
        if (!startTime || !endTime) return 0;
        return Math.floor((new Date(endTime) - new Date(startTime)) / 1000);
    };

    const formatTime = (seconds) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    if (loading) {
        return (
            <StudentLayout title="Progress">
                <div className="sp-loading">
                    <div className="sp-loading-spinner" />
                    Loading your progress...
                </div>
            </StudentLayout>
        );
    }

    const totalAttempts = stats.preparationAttempts + stats.testAttempts + stats.quizAttempts;

    const timeData = [
        { name: 'Preparation', value: calculateSeconds(stats.preparationStartTime, stats.preparationEndTime) },
        { name: 'Test', value: calculateSeconds(stats.testStartTime, stats.testEndTime) },
        { name: 'Quiz', value: calculateSeconds(stats.quizStartTime, stats.quizEndTime) },
    ].filter(item => item.value > 0);

    const attemptData = [
        { name: 'Prep', count: stats.preparationAttempts, fill: '#14b8a6' },
        { name: 'Test', count: stats.testAttempts, fill: '#f43f5e' },
        { name: 'Quiz', count: stats.quizAttempts, fill: '#8b5cf6' },
    ];

    return (
        <StudentLayout title="Progress">
            <div className="sp-page">

                {/* ===== HERO STAT CARDS ===== */}
                <div className="sp-stats-grid">
                    <div className="sp-stat-card sp-stat-card--teal">
                        <div className="sp-icon sp-icon--teal"><LuBookOpen /></div>
                        <div className="sp-stat-info">
                            <span className="sp-stat-value">{stats.totalMcqs}</span>
                            <span className="sp-stat-label">MCQs Attempted</span>
                        </div>
                    </div>
                    <div className="sp-stat-card sp-stat-card--rose">
                        <div className="sp-icon sp-icon--rose"><LuFileText /></div>
                        <div className="sp-stat-info">
                            <span className="sp-stat-value">{stats.testAttempts}</span>
                            <span className="sp-stat-label">Test Attempts</span>
                        </div>
                    </div>
                    <div className="sp-stat-card sp-stat-card--orange">
                        <div className="sp-icon sp-icon--orange"><LuFlame /></div>
                        <div className="sp-stat-info">
                            <span className="sp-stat-value">{stats.dailyStreak}<span className="sp-stat-unit">days</span></span>
                            <span className="sp-stat-label">Daily Streak</span>
                        </div>
                    </div>
                    <div className="sp-stat-card sp-stat-card--amber">
                        <div className="sp-icon sp-icon--amber"><LuTarget /></div>
                        <div className="sp-stat-info">
                            <span className="sp-stat-value">{stats.accuracy}%</span>
                            <span className="sp-stat-label">Overall Accuracy</span>
                            <div className="sp-accuracy-bar">
                                <div className="sp-accuracy-fill" style={{ width: `${Math.min(parseFloat(stats.accuracy), 100)}%` }} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* ===== WEEKLY ACCURACY TREND ===== */}
                <div className="sp-weekly-card">
                    <div className="sp-weekly-header">
                        <span className="sp-icon sp-icon--teal" style={{ width: 28, height: 28, borderRadius: 8 }}><LuTrendingUp style={{ width: 14, height: 14 }} /></span>
                        <span className="sp-weekly-title">Weekly Accuracy Trend</span>
                    </div>
                    <div className="sp-weekly-chart">
                        {stats.weeklyAccuracy.map((d, i) => (
                            <div key={i} className="sp-weekly-day">
                                <div className="sp-weekly-bar-track">
                                    <div
                                        className="sp-weekly-bar-fill"
                                        style={{ width: d.accuracy !== null ? `${d.accuracy}%` : '0%' }}
                                    />
                                </div>
                                <span className="sp-weekly-pct">{d.accuracy !== null ? `${d.accuracy}%` : '—'}</span>
                                <span className="sp-weekly-label">{d.day}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* ===== CHARTS ===== */}
                <div className="sp-section-title">Analytics</div>
                <div className="sp-charts-grid">

                    {/* Donut Chart — MCQ Accuracy */}
                    <div className="sp-chart-card">
                        <div className="sp-chart-title">MCQ Accuracy</div>
                        {(stats.correctMcqs + stats.incorrectMcqs + stats.skippedMcqs) > 0 ? (() => {
                            const mcqData = [
                                { name: 'Correct', value: stats.correctMcqs },
                                { name: 'Incorrect', value: stats.incorrectMcqs },
                                { name: 'Skipped', value: stats.skippedMcqs },
                            ].filter(d => d.value > 0);
                            const MCQ_COLORS = ['#22c55e', '#ef4444', '#eab308'];
                            return (
                                <>
                                    <ResponsiveContainer width="100%" height={240}>
                                        <PieChart>
                                            <Pie
                                                data={mcqData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius="55%"
                                                outerRadius="80%"
                                                paddingAngle={3}
                                                dataKey="value"
                                                stroke="none"
                                            >
                                                {mcqData.map((entry, i) => {
                                                    const colorMap = { Correct: '#22c55e', Incorrect: '#ef4444', Skipped: '#eab308' };
                                                    return <Cell key={i} fill={colorMap[entry.name]} />;
                                                })}
                                            </Pie>
                                            <Tooltip
                                                content={<CustomTooltip formatter={(value, name) => `${name}: ${value}`} />}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <div className="sp-legend">
                                        <div className="sp-legend-item"><div className="sp-legend-dot" style={{ backgroundColor: '#22c55e' }} />Correct</div>
                                        <div className="sp-legend-item"><div className="sp-legend-dot" style={{ backgroundColor: '#ef4444' }} />Incorrect</div>
                                        <div className="sp-legend-item"><div className="sp-legend-dot" style={{ backgroundColor: '#eab308' }} />Skipped</div>
                                    </div>
                                </>
                            );
                        })() : (
                            <div className="sp-empty">No MCQ data yet</div>
                        )}
                    </div>

                    {/* Bar Chart — Attempt Counts */}
                    <div className="sp-chart-card">
                        <div className="sp-chart-title">Attempt Summary</div>
                        {totalAttempts > 0 ? (() => {
                            const isLight = !isDark;
                            const tickColor = isLight ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.45)';
                            const gridColor = isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.05)';
                            return (
                                <ResponsiveContainer width="100%" height={270}>
                                    <BarChart data={attemptData} barSize={36}>
                                        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                                        <XAxis
                                            dataKey="name"
                                            tick={{ fill: tickColor, fontSize: 12, fontWeight: 600 }}
                                            axisLine={false}
                                            tickLine={false}
                                        />
                                        <YAxis
                                            tick={{ fill: tickColor, fontSize: 11 }}
                                            axisLine={false}
                                            tickLine={false}
                                            allowDecimals={false}
                                        />
                                        <Tooltip content={<CustomTooltip formatter={(value, name) => `${value} attempts`} />} />
                                        <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                                            {attemptData.map((entry, i) => (
                                                <Cell key={i} fill={entry.fill} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            );
                        })() : (
                            <div className="sp-empty">No attempts yet</div>
                        )}
                    </div>

                    {/* Line Chart — Accuracy Over Time */}
                    <div className="sp-chart-card sp-chart-card--full sp-score-trend">
                        <div className="sp-score-trend-header" style={{ justifyContent: 'center' }}>
                            <span className="sp-score-trend-title">Accuracy Score Trend</span>
                        </div>
                        {stats.accuracyOverTime.length > 0 ? (() => {
                            const isLight = !isDark;
                            const tickColor = isLight ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.4)';
                            const gridColor = isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.06)';
                            return (
                                <ResponsiveContainer width="100%" height={260}>
                                    <LineChart data={stats.accuracyOverTime} margin={{ top: 10, right: 20, bottom: 5, left: 0 }}>
                                        <CartesianGrid strokeDasharray="4 4" stroke={gridColor} vertical={false} />
                                        <XAxis
                                            dataKey="time"
                                            tick={{ fill: tickColor, fontSize: 12, fontWeight: 600 }}
                                            axisLine={{ stroke: gridColor }}
                                            tickLine={false}
                                            dy={8}
                                        />
                                        <YAxis
                                            domain={[0, 100]}
                                            ticks={[0, 25, 50, 75, 100]}
                                            tick={{ fill: tickColor, fontSize: 11 }}
                                            axisLine={false}
                                            tickLine={false}
                                            width={35}
                                        />
                                        <Tooltip
                                            content={({ active, payload, label }) => {
                                                if (!active || !payload?.length) return null;
                                                return (
                                                    <div className="sp-score-tooltip">
                                                        <div className="sp-score-tooltip-week">{label}</div>
                                                        <div className="sp-score-tooltip-row">
                                                            <span className="sp-score-tooltip-dot" />
                                                            score : <strong>{payload[0].value}%</strong>
                                                        </div>
                                                    </div>
                                                );
                                            }}
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="accuracy"
                                            stroke="#3b82f6"
                                            strokeWidth={2.5}
                                            dot={{ r: 5, fill: '#ffffff', stroke: '#3b82f6', strokeWidth: 2.5 }}
                                            activeDot={{ r: 7, fill: '#3b82f6', stroke: '#ffffff', strokeWidth: 3 }}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            );
                        })() : (
                            <div className="sp-empty">Complete some attempts to see your accuracy trend</div>
                        )}
                    </div>

                </div>

                {/* ===== AI ANALYSIS & RECENT ACTIVITY ===== */}
                <div className="sp-insights-grid">
                    {/* AI Analysis Card */}
                    <div className="sp-chart-card sp-ai-card">
                        <div className="sp-chart-title">AI Analysis</div>

                        <div className="sp-ai-section">
                            <div className="sp-ai-section-header sp-ai-section-header--green">
                                <span className="sp-ai-check">✓</span>
                                <span>Strong Areas</span>
                            </div>
                            <div className="sp-ai-tags">
                                {stats.strongAreas.length > 0 ? stats.strongAreas.map((a, i) => (
                                    <span key={i} className="sp-ai-tag sp-ai-tag--green">{a.name}</span>
                                )) : <span className="sp-ai-empty-hint">Complete more attempts to identify</span>}
                            </div>
                        </div>

                        <div className="sp-ai-section">
                            <div className="sp-ai-section-header sp-ai-section-header--red">
                                <span className="sp-ai-cross">✗</span>
                                <span>Needs Improvement</span>
                            </div>
                            <div className="sp-ai-tags">
                                {stats.weakAreas.length > 0 ? stats.weakAreas.map((a, i) => (
                                    <span key={i} className="sp-ai-tag sp-ai-tag--red">{a.name}</span>
                                )) : <span className="sp-ai-empty-hint">No weak areas detected</span>}
                            </div>
                        </div>

                        {stats.weakAreas.length > 0 && (
                            <div className="sp-ai-tip">
                                <strong>Tip:</strong> Spend extra time on <strong>{stats.weakAreas[0].name}</strong> ({stats.weakAreas[0].accuracy}% accuracy) to boost your overall score.
                            </div>
                        )}
                    </div>

                    {/* Recent Activity Card */}
                    <div className="sp-chart-card sp-activity-card">
                        <div className="sp-chart-title">Recent Activity</div>
                        {stats.recentActivity.length > 0 ? (
                            <div className="sp-activity-list">
                                {stats.recentActivity.map((item, i) => {
                                    const dotColor = item.score >= 70 ? '#22c55e' : item.score >= 40 ? '#eab308' : '#ef4444';
                                    const timeAgo = (() => {
                                        const diff = Date.now() - new Date(item.time).getTime();
                                        const mins = Math.floor(diff / 60000);
                                        if (mins < 60) return `${mins}m ago`;
                                        const hrs = Math.floor(mins / 60);
                                        if (hrs < 24) return `${hrs}h ago`;
                                        const days = Math.floor(hrs / 24);
                                        if (days === 1) return 'Yesterday';
                                        return `${days}d ago`;
                                    })();
                                    return (
                                        <div key={i} className="sp-activity-item">
                                            <span className="sp-activity-dot" style={{ backgroundColor: dotColor }} />
                                            <div className="sp-activity-info">
                                                <span className="sp-activity-text">
                                                    Scored <strong>{item.score}%</strong> in {item.label}
                                                </span>
                                                <span className="sp-activity-meta">{item.type} · {timeAgo}</span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="sp-empty">No recent activity</div>
                        )}
                    </div>
                </div>
            </div>
        </StudentLayout>
    );
};

export default StudentStats;
