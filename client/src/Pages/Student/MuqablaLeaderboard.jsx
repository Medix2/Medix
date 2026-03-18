import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../Context/AuthContext';
import StudentLayout from '../../Components/StudentLayout';
import axios from 'axios';
import { Spin } from 'antd';
import '../../Styles/PageStyles/Muqabla.css';

const API_URL = process.env.REACT_APP_API_URL;

const MuqablaLeaderboard = () => {
    const navigate = useNavigate();
    const [auth] = useContext(AuthContext);
    const userId = auth?.user?._id;

    const [leaderboard, setLeaderboard] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showContent, setShowContent] = useState(false);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const { data } = await axios.get(`${API_URL}/api/v1/muqabla/leaderboard?limit=50`);
                if (data.success) setLeaderboard(data.leaderboard);
            } catch (err) {
                console.error('Error fetching leaderboard:', err);
            } finally {
                setLoading(false);
                setTimeout(() => setShowContent(true), 100);
            }
        };
        fetchLeaderboard();
    }, []);

    const getInitials = (name) => {
        if (!name) return '?';
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    };

    const rankIcons = ['👑', '🥈', '🥉'];

    const top3 = leaderboard.slice(0, 3);
    // Podium order: #2 left, #1 center, #3 right (only rearrange if we have 3)
    const podiumOrder = top3.length === 3 ? [top3[1], top3[0], top3[2]]
        : top3.length === 2 ? [top3[1], top3[0]]
        : [...top3];
    // Map podium index to real rank
    const getRealRank = (i) => {
        if (top3.length === 3) return i === 0 ? 2 : i === 1 ? 1 : 3;
        if (top3.length === 2) return i === 0 ? 2 : 1;
        return 1;
    };

    if (loading) {
        return (
            <StudentLayout title="Muqabla Leaderboard">
                <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><Spin size="large" /></div>
            </StudentLayout>
        );
    }

    return (
        <StudentLayout title="Muqabla Leaderboard">
            <div className={`mlb-page ${showContent ? 'muq-visible' : ''}`}>

                {/* Podium Section */}
                {top3.length > 0 && (
                    <div className="mlb-podium">
                        {podiumOrder.map((player, i) => {
                            const realRank = getRealRank(i);
                            const isChampion = realRank === 1;
                            const isMe = player._id === userId;
                            return (
                                <div className={`mlb-podium-card mlb-podium-${realRank} ${isChampion ? 'mlb-champion' : ''}`} key={player._id}>
                                    <div className="mlb-podium-rank-icon">{rankIcons[realRank - 1]}</div>
                                    <div className={`mlb-podium-avatar ${isChampion ? 'mlb-champion-avatar' : ''}`}>
                                        <span>{getInitials(player.name)}</span>
                                    </div>
                                    <div className="mlb-podium-name">{player.name}</div>
                                    <div className={`mlb-podium-score mlb-score-${realRank}`}>{player.totalScore}</div>
                                    <div className="mlb-podium-label">points</div>
                                    {isChampion && <div className="mlb-champion-badge">👑 Champion</div>}
                                    <div className="mlb-podium-stats">
                                        <span>{player.wins}W</span>
                                        {isMe && <span className="mlb-you-tag">YOU</span>}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* All Challengers */}
                <div className="mlb-challengers">
                    <h3 className="mlb-challengers-title">
                        <span>🏅</span> All Challengers
                        <span className="mlb-total-badge">{leaderboard.length} players</span>
                    </h3>

                    <div className="mlb-list">
                        {/* Header */}
                        <div className="mlb-row mlb-row-header">
                            <div className="mlb-row-rank">#</div>
                            <div className="mlb-row-info">Player</div>
                            <div className="mlb-row-stats">
                                <span className="mlb-stat-label">W</span>
                                <span className="mlb-stat-label">L</span>
                                <span className="mlb-stat-label">WR</span>
                                <span className="mlb-stat-label mlb-stat-label-pts">pts</span>
                            </div>
                        </div>

                        {leaderboard.map((player, idx) => {
                            const isMe = player._id === userId;
                            const lastResult = player.lastBattleResult;
                            const lastOpp = player.lastOpponentName;
                            return (
                                <div className={`mlb-row ${isMe ? 'mlb-row-me' : ''} ${idx < 3 ? 'mlb-row-top' : ''}`} key={player._id}>
                                    <div className={`mlb-row-rank mlb-row-rank-${idx + 1}`}>
                                        {idx + 1}
                                    </div>
                                    <div className="mlb-row-info">
                                        <div className="mlb-row-name">
                                            {player.name}
                                            {isMe && <span className="mlb-you-badge">YOU</span>}
                                        </div>
                                        <div className="mlb-row-meta">
                                            {player.totalBattles} battles
                                            {lastResult && lastOpp && (
                                                <> • {lastResult === 'win' ? '🏆' : lastResult === 'loss' ? '💔' : '🤝'} {lastResult === 'win' ? 'Won' : lastResult === 'loss' ? 'Lost to' : 'Drew with'} vs {lastOpp}</>
                                            )}
                                        </div>
                                    </div>
                                    <div className="mlb-row-stats">
                                        <span className="mlb-stat-w">{player.wins}</span>
                                        <span className="mlb-stat-l">{player.losses}</span>
                                        <span className="mlb-stat-wr">{player.winRate}%</span>
                                        <span className="mlb-stat-pts">{player.totalScore}</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {leaderboard.length === 0 && (
                        <div className="muq-empty-subjects">
                            <span>🏆</span>
                            <p>No battles played yet. Be the first to compete!</p>
                        </div>
                    )}
                </div>

                <div className="mlb-back">
                    <button className="mlb-back-btn" onClick={() => navigate('/student/muqabla')}>
                        ← Back to Muqabla
                    </button>
                </div>
            </div>
        </StudentLayout>
    );
};

export default MuqablaLeaderboard;
