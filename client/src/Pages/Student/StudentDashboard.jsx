import React, { useState, useEffect, useContext, useRef } from 'react'
import '../../Styles/PageStyles/AdminDashboard.css'
// import { FaBox } from 'react-icons/fa';
import StudentLayout from '../../Components/StudentLayout';
import axios from 'axios';
import { AuthContext } from "../../Context/AuthContext";
import { BrandingContext } from "../../Context/BrandingContext";
import { toast } from 'react-hot-toast';
import { NavLink } from 'react-router-dom';
import moment from 'moment';
import ProfileUploadModal from '../../Components/ProfileUploadModal';
import GoalSelectionModal from '../../Components/GoalSelectionModal';
import { useGuest } from '../../Context/GuestContext';
import { useMuqablaSocket } from '../../Context/MuqablaSocketContext';
const API_URL = process.env.REACT_APP_API_URL;

const StudentDashboard = () => {
  const [auth, setAuth] = useContext(AuthContext);
  const { branding } = useContext(BrandingContext);
  const { isGuest } = useGuest();
  const { onlineStudents } = useMuqablaSocket() || {};
  const userId = auth?.user?._id;
  const [categories, setCategories] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [testSessions, setTestSessions] = useState([]);
  const [userData, setUserData] = useState([]);
  const [latestNotification, setLatestNotification] = useState(null);

  const [bannerUrl, setBannerUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    preparationAttempts: 0,
    testAttempts: 0,
    quizAttempts: 0
  });
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [streak, setStreak] = useState(0);
  const [recentTests, setRecentTests] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [userRank, setUserRank] = useState('-');
  const [notifDismissed, setNotifDismissed] = useState(() => {
    const dismissed = localStorage.getItem('dismissedNotifId');
    return dismissed || null;
  });
  const [muqablaWins, setMuqablaWins] = useState(0);
  const [muqablaRank, setMuqablaRank] = useState('-');
  const sparksRef = useRef(null);

  // Generate sparkle particles for party popper
  useEffect(() => {
    const container = sparksRef.current;
    if (!container) return;
    const colors = ['#ff6eb4', '#ffd93d', '#4ecdc4', '#a29bfe', '#ff8c42', '#fff', '#6c5ce7', '#fd79a8'];
    for (let i = 0; i < 22; i++) {
      const angle = Math.random() * Math.PI * 1.2 - 0.3;
      const dist = 40 + Math.random() * 60;
      const tx = Math.cos(angle) * dist;
      const ty = -(Math.sin(angle) * dist + 10);
      const size = 4 + Math.random() * 7;
      const color = colors[Math.floor(Math.random() * colors.length)];
      const dur = 0.7 + Math.random() * 0.8;
      const delay = Math.random() * 1.5;
      const el = document.createElement('div');
      if (Math.random() > 0.5) {
        el.className = 'medix-spark';
        const isSquare = Math.random() > 0.5;
        el.style.cssText = `width:${size}px;height:${size}px;background:${color};border-radius:${isSquare ? '2px' : '50%'};left:calc(50% + 38px);top:calc(50% - 48px);--tx:${tx}px;--ty:${ty}px;--dur:${dur}s;--delay:${delay}s;`;
      } else {
        el.className = 'medix-star-spark';
        el.textContent = ['✦', '✧', '★', '✸', '✺', '❋'][Math.floor(Math.random() * 6)];
        el.style.cssText = `left:calc(50% + 38px);top:calc(50% - 48px);--tx:${tx}px;--ty:${ty}px;--dur:${dur}s;--delay:${delay}s;--size:${size + 4}px;color:${color};text-shadow:0 0 6px ${color};`;
      }
      container.appendChild(el);
    }
    for (let i = 0; i < 12; i++) {
      const el = document.createElement('div');
      el.className = 'medix-ribbon';
      const color = colors[Math.floor(Math.random() * colors.length)];
      const angle = Math.random() * 1.8 - 0.3;
      const dist = 35 + Math.random() * 55;
      const tx = Math.cos(angle) * dist;
      const ty = -(Math.sin(angle) * dist);
      const dur = 0.8 + Math.random() * 0.7;
      const delay = Math.random() * 1.5;
      el.style.cssText = `background:${color};left:calc(50% + 40px);top:calc(50% - 45px);--tx:${tx}px;--ty:${ty}px;--rot:${Math.random() * 360}deg;--dur:${dur}s;--delay:${delay}s;width:${3 + Math.random() * 3}px;height:${8 + Math.random() * 8}px;`;
      container.appendChild(el);
    }
    return () => { container.innerHTML = ''; };
  }, []);
  const [leaderboardData, setLeaderboardData] = useState([]);

  // Check Profile Picture and Update Streak
  useEffect(() => {
    if (auth?.user && !isGuest) {
      if (!auth.user.photo) {
        // Delay slighty to ensure smooth load
        setTimeout(() => setShowProfileModal(true), 1000);
      }


      // Check if goal setup is completed (handles false, undefined, null)
      if (!auth.user.hasCompletedGoalSetup) {
        setTimeout(() => setShowGoalModal(true), 1500);
      }

      const updateStreak = async () => {
        try {
          const { data } = await axios.put(`${API_URL}/api/v1/auth/streak`);
          if (data?.success) {
            setStreak(data.streak);
          }
        } catch (error) {
          console.error("Streak sync error:", error);
        }
      };

      if (auth?.token) updateStreak();
    }
  }, [auth, isGuest]);

  useEffect(() => {
    const fetchBanner = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/v1/banner/get`);
        setBannerUrl(response.data.imageUrl);
      } catch (error) {
        console.error('Fetch Banner Error:', error);
      }
    };
    fetchBanner();
  }, []);


  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        // Single consolidated API call replaces 7+ sequential calls
        const { data } = await axios.get(`${API_URL}/api/v1/dashboard/student/${userId}`);
        
        if (data.success) {
          setUserData(data.user);
          setCategories(data.categories);
          setAllCategories(data.allCategories);
          setTestSessions(data.testSessions);
          setStats(data.stats);
          
          // Recent tests
          const sorted = [...(data.recentTests || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          setRecentTests(sorted.slice(0, 3));
          
          // Notification
          if (data.latestNotification) {
            setLatestNotification(data.latestNotification);
          }
        }

        // Leaderboard (separate call since it uses auth middleware)
        try {
          const lbResponse = await axios.get(`${API_URL}/api/v1/leaderboard/rankings`, {
            params: { period: 'all' }
          });
          if (lbResponse.data.success) {
            const fullLb = lbResponse.data.leaderboard;
            setTotalUsers(fullLb.length);
            const myIndex = fullLb.findIndex(e => e.userId === userId);
            setUserRank(myIndex >= 0 ? myIndex + 1 : '-');
            setLeaderboardData(fullLb.slice(0, 3));
          }
        } catch (lbErr) {
          console.error('Leaderboard fetch error:', lbErr);
        }

        // Muqabla stats for the logged-in user
        try {
          const histRes = await axios.get(`${API_URL}/api/v1/muqabla/history`);
          if (histRes.data.success) {
            setMuqablaWins(histRes.data.stats?.wins || 0);
          }
          const mlbRes = await axios.get(`${API_URL}/api/v1/muqabla/leaderboard?limit=200`);
          if (mlbRes.data.success) {
            const mlb = mlbRes.data.leaderboard;
            const myMlbIndex = mlb.findIndex(e => e._id === userId);
            setMuqablaRank(myMlbIndex >= 0 ? myMlbIndex + 1 : '-');
          }
        } catch (mqErr) {
          console.error('Muqabla stats fetch error:', mqErr);
        }
      } catch (error) {
        console.error("Error fetching dashboard:", error);
        toast.error("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    if (userId && !isGuest) {
      fetchDashboardData();
    }
  }, [userId, isGuest]);

  return (
    <StudentLayout title={"Dashboard"}>

      <div>
        {/* Reborn Welcome Banner - with Branding Integration */}
        <div className="welcome-banner" style={branding?.bannerImage ? {
          backgroundImage: `linear-gradient(135deg, rgba(13,4,21,0.92) 0%, rgba(16,8,32,0.88) 100%), url(${API_URL}${branding.bannerImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        } : {}}>
          <div className="banner-content">
            <div className="banner-text">
              {/* Login Streak Badge */}
              <div className="login-streak-badge">
                <span className="online-dot"></span>
                <span>{streak || 0} Day{streak !== 1 ? 's' : ''} of Prep</span>
              </div>

              <h3>Welcome Back, <span className="gradient-username">{auth?.user?.name || 'Student'}</span>!</h3>
              <p>{branding?.bannerQuote || "The future belongs to those who believe in the beauty of their dreams."}</p>
              <NavLink to="/student/leaderboard" className="leaderboard-glow-btn">
                🏆 View Leaderboard
              </NavLink>
            </div>

            <div className="banner-darood">
              <span>صَلَّى اللَّهُ عَلَيْهِ وَ آلِهِ وَسَلَّمَ</span>
            </div>

            <div className="banner-image">
              <div className="mascot-wrapper">
                <img
                  src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Animals/Bear.png"
                  alt="Bear Mascot"
                  className="mascot-img"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Premium Stat Cards */}
        <div className="premium-stats-grid">
          <div className="premium-stat-card stat-rose">
            <div className="stat-card-top">
              <div className="stat-icon-box stat-icon-rose">📋</div>
              <svg className="stat-ring" viewBox="0 0 56 56">
                <circle className="stat-ring-bg" cx="28" cy="28" r="22" />
                <circle className="stat-ring-fill stat-ring-rose" cx="28" cy="28" r="22"
                  strokeDasharray="138.23"
                  strokeDashoffset={138.23 - (138.23 * Math.min((stats.preparationAttempts + stats.quizAttempts) / 100, 1))}
                />
              </svg>
            </div>
            <div className="stat-card-value">{(stats.preparationAttempts + stats.quizAttempts).toLocaleString()}</div>
            <div className="stat-card-label">MCQs Solved</div>
            <div className="stat-accent-line stat-line-rose"></div>
          </div>

          <div className="premium-stat-card stat-green">
            <div className="stat-card-top">
              <div className="stat-icon-box stat-icon-green">🎯</div>
              <svg className="stat-ring" viewBox="0 0 56 56">
                <circle className="stat-ring-bg" cx="28" cy="28" r="22" />
                <circle className="stat-ring-fill stat-ring-green" cx="28" cy="28" r="22"
                  strokeDasharray="138.23"
                  strokeDashoffset={138.23 - (138.23 * Math.min((stats.accuracy || 0) / 100, 1))}
                />
              </svg>
            </div>
            <div className="stat-card-value">{stats.accuracy || 0}%</div>
            <div className="stat-card-label">Avg Accuracy</div>
            <div className="stat-accent-line stat-line-green"></div>
          </div>

          <div className="premium-stat-card stat-amber">
            <div className="stat-card-top">
              <div className="stat-icon-box stat-icon-amber">📝</div>
              <svg className="stat-ring" viewBox="0 0 56 56">
                <circle className="stat-ring-bg" cx="28" cy="28" r="22" />
                <circle className="stat-ring-fill stat-ring-amber" cx="28" cy="28" r="22"
                  strokeDasharray="138.23"
                  strokeDashoffset={138.23 - (138.23 * Math.min(stats.testAttempts / 100, 1))}
                />
              </svg>
            </div>
            <div className="stat-card-value">{stats.testAttempts}</div>
            <div className="stat-card-label">Test Attempts</div>
            <div className="stat-accent-line stat-line-amber"></div>
          </div>

          <div className="premium-stat-card stat-cyan">
            <div className="stat-card-top">
              <div className="stat-icon-box stat-icon-cyan">⏱️</div>
              <svg className="stat-ring" viewBox="0 0 56 56">
                <circle className="stat-ring-bg" cx="28" cy="28" r="22" />
                <circle className="stat-ring-fill stat-ring-cyan" cx="28" cy="28" r="22"
                  strokeDasharray="138.23"
                  strokeDashoffset={138.23 - (138.23 * Math.min(((stats.totalStudySeconds || 0) / 3600) / 100, 1))}
                />
              </svg>
            </div>
            <div className="stat-card-value">{((stats.totalStudySeconds || 0) / 3600).toFixed(1)}h</div>
            <div className="stat-card-label">Study Hours</div>
            <div className="stat-accent-line stat-line-cyan"></div>
          </div>
        </div>

        <div className="dash-row-flex" style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: '2rem',
          marginBottom: '3rem',
          flexWrap: 'wrap',
        }}>
          {/* Recent Tests Card */}
          <div className="recent-tests-card" style={{ flex: '1', minWidth: 0 }}>
            <div className="recent-tests-header">
              <div className="recent-tests-title">
                <span>📋</span>
                <h4>Recent Tests</h4>
              </div>
            </div>
            <div className="recent-tests-list">
              {recentTests.length > 0 ? recentTests.map((attempt, idx) => {
                const total = attempt.attemptedQuestions?.length || 1;
                const correct = attempt.attemptedQuestions?.filter(q => q.isCorrect).length || 0;
                const pct = Math.round((correct / total) * 100);
                const grade = pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B+' : pct >= 60 ? 'B' : pct >= 50 ? 'C' : 'D';
                const colors = ['#f43f5e', '#06d6a0', '#fbbf24'];
                const labels = ['T1', 'T2', 'T3'];
                const timeAgo = moment(attempt.createdAt).fromNow();
                return (
                  <div className="recent-test-item" key={attempt._id || idx}>
                    <div className="recent-test-badge" style={{ background: colors[idx % 3] + '22', color: colors[idx % 3] }}>
                      {labels[idx]}
                    </div>
                    <div className="recent-test-info">
                      <div className="recent-test-name">{attempt.test?.name || `Test ${idx + 1}`}</div>
                      <div className="recent-test-meta">{timeAgo}</div>
                      <div className="recent-test-bar">
                        <div className="recent-test-bar-fill" style={{ width: `${pct}%`, background: colors[idx % 3] }}></div>
                      </div>
                    </div>
                    <div className="recent-test-score">
                      <div className="recent-test-grade" style={{ color: colors[idx % 3] }}>{grade}</div>
                      <div className="recent-test-fraction">{correct}/{total}</div>
                    </div>
                  </div>
                );
              }) : (
                <div style={{ color: '#6b7280', fontSize: '13px', textAlign: 'center', padding: '20px 0' }}>No tests attempted yet</div>
              )}
            </div>
          </div>

          <div style={{ flex: '1', minWidth: 0 }}>
            {/* Streak Card */}
            <div className="streak-card" style={{ margin: 0 }}>
              <div className="streak-card-header">
                <div className="streak-card-left">
                  <h4 className="streak-title">STEADY PROGRESS</h4>
                  <p className="streak-subtitle">Keep going, gotta fill this shiny paunch card!</p>
                </div>
                <div className="streak-card-right">
                  <div className="streak-count">{streak}</div>
                  <div className="streak-label">day streak</div>
                </div>
              </div>
              <div className="streak-indicators">
                {[...Array(7)].map((_, index) => (
                  <div
                    key={index}
                    className={`streak-check ${index < Math.min(streak, 7) ? 'active' : ''}`}
                  >
                    {index < Math.min(streak, 7) && (
                      <span className="streak-fire-icon">🔥</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Leaderboard Widget */}
            <div className="lb-widget-card">
              <div className="lb-widget-header">
                <div className="lb-widget-title">
                  <span>🏆</span>
                  <h4>Leaderboard</h4>
                </div>
                <span className="lb-live-badge">LIVE</span>
              </div>
              <div className="lb-widget-list">
                {leaderboardData.length > 0 ? leaderboardData.map((entry, idx) => {
                  const emojis = ['🏆', '🔥', '⚡'];
                  const isMe = entry.userId === auth?.user?._id;
                  return (
                    <div className={`lb-widget-item ${isMe ? 'lb-widget-me' : ''}`} key={entry.userId || idx}>
                      <div className="lb-widget-rank-icon">{emojis[idx]}</div>
                      <div className="lb-widget-info">
                        <div className="lb-widget-name">{entry.name}</div>
                        <div className="lb-widget-sub">{isMe ? 'You' : `+${Math.floor(Math.random() * 3) + 1} today`}</div>
                      </div>
                      <div className="lb-widget-score">{entry.totalAttempts?.toLocaleString()}</div>
                    </div>
                  );
                }) : (
                  <div style={{ color: '#6b7280', fontSize: '13px', textAlign: 'center', padding: '16px 0' }}>No rankings yet</div>
                )}
              </div>
              <NavLink to="/student/leaderboard" className="lb-widget-viewall">
                View Full Rankings →
              </NavLink>
            </div>
          </div>
        </div>


        {/* Medix Takra — Full Width Challenge Banner */}
        <div className="medix-takra-banner">
          <div className="takra-sparkles">
            <span className="takra-sparkle">✦</span>
            <span className="takra-sparkle">✧</span>
            <span className="takra-sparkle">★</span>
            <span className="takra-sparkle">✦</span>
            <span className="takra-sparkle">✧</span>
            <span className="takra-sparkle">★</span>
            <span className="takra-sparkle">✦</span>
            <span className="takra-sparkle">✧</span>
            <span className="takra-sparkle">★</span>
            <span className="takra-sparkle">✦</span>
          </div>
          <div className="takra-left">
            <div className="takra-title-row">
              <h4 className="takra-title">⚔️ Medix Muqabla</h4>
              <span className="takra-level-badge"><span className="takra-online-dot"></span>{onlineStudents?.length || 0} Online</span>
            </div>
            <p className="takra-subtitle">1 on 1 Pro Battle</p>
          </div>
          <div className="takra-bottom-row">
            <div className="takra-stats">
              <div className="takra-stat">
                <span className="takra-stat-icon">🏆</span>
                <span className="takra-stat-value">{muqablaWins}</span>
                <span className="takra-stat-label">Victories</span>
              </div>
              <div className="takra-stat">
                <span className="takra-stat-icon">🔥</span>
                <span className="takra-stat-value">{muqablaRank}</span>
                <span className="takra-stat-label">Win Rank</span>
              </div>
            </div>
          </div>
          <NavLink to="/student/muqabla" className="takra-find-btn">
            ⚔ Find Opponent
          </NavLink>
        </div>
      </div>

      <div className='dashboardContainer mt-3 animate-slide-up stagger-1'>
        <div className='dashInnerContainer'>
          <div className='medix-features-card'>
            <div className="medix-popper-right">
              <div className="medix-popper-glow"></div>
              <div className="medix-sparks" ref={sparksRef}></div>
              <div className="medix-popper-wrap">
                <svg className="medix-popper-svg" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 95 L75 25 L90 40 Z" fill="url(#coneGrad)" rx="4" />
                  <path d="M30 85 L72 32" stroke="rgba(255,255,255,0.35)" strokeWidth="3" strokeLinecap="round" />
                  <path d="M42 90 L80 37" stroke="rgba(255,255,255,0.2)" strokeWidth="2" strokeLinecap="round" />
                  <ellipse cx="82" cy="32" rx="8" ry="8" fill="url(#tipGrad)" />
                  <circle cx="83" cy="32" r="12" fill="url(#burstGrad)" opacity="0.6" />
                  <circle cx="83" cy="32" r="7" fill="#fff" opacity="0.9" />
                  <path d="M83 32 Q100 15 115 10" stroke="#ff6eb4" strokeWidth="3" strokeLinecap="round" fill="none" className="medix-streamer s1" />
                  <path d="M83 32 Q105 25 118 28" stroke="#4ecdc4" strokeWidth="3" strokeLinecap="round" fill="none" className="medix-streamer s2" />
                  <path d="M83 32 Q98 45 108 55" stroke="#ffd93d" strokeWidth="3" strokeLinecap="round" fill="none" className="medix-streamer s3" />
                  <path d="M83 32 Q75 12 80 2" stroke="#a29bfe" strokeWidth="2.5" strokeLinecap="round" fill="none" className="medix-streamer s4" />
                  <circle cx="100" cy="12" r="4" fill="#ff6eb4" className="medix-confetti-dot c1" />
                  <rect x="110" y="20" width="7" height="5" rx="1" fill="#ffd93d" transform="rotate(30 113 22)" className="medix-confetti-dot c2" />
                  <circle cx="115" cy="38" r="3" fill="#4ecdc4" className="medix-confetti-dot c3" />
                  <rect x="88" y="5" width="6" height="4" rx="1" fill="#a29bfe" transform="rotate(-20 91 7)" className="medix-confetti-dot c4" />
                  <circle cx="106" cy="52" r="3.5" fill="#ff8c42" className="medix-confetti-dot c5" />
                  <defs>
                    <linearGradient id="coneGrad" x1="20" y1="95" x2="90" y2="25" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#ff8c42" />
                      <stop offset="50%" stopColor="#ff6eb4" />
                      <stop offset="100%" stopColor="#a29bfe" />
                    </linearGradient>
                    <radialGradient id="tipGrad" cx="50%" cy="50%">
                      <stop offset="0%" stopColor="#fff3d0" />
                      <stop offset="100%" stopColor="#ffb347" />
                    </radialGradient>
                    <radialGradient id="burstGrad" cx="50%" cy="50%">
                      <stop offset="0%" stopColor="#fff" stopOpacity="0.9" />
                      <stop offset="100%" stopColor="#ffd93d" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                </svg>
              </div>
            </div>
            <div className='medix-features-header'>
              <h4>✨ What Medix is Providing</h4>
              <p>Over 100,000+ MDCAT, NUMS, AFNS, AMC, PAF, BSN &amp; MBBS Quiz Bank</p>
            </div>
            <div className='medix-features-list'>
              <NavLink to="/student/leaderboard" className='medix-feature-item'>
                <div className='medix-feature-icon' style={{ background: 'rgba(251, 191, 36, 0.12)' }}>🏆</div>
                <div className='medix-feature-text'>
                  <span className='medix-feature-name'>Leaderboard</span>
                  <span className='medix-feature-desc'>Compete &amp; rank up</span>
                </div>
              </NavLink>
              <NavLink to="/student/test-sessions" className='medix-feature-item'>
                <div className='medix-feature-icon' style={{ background: 'rgba(34, 211, 238, 0.12)' }}>⏱️</div>
                <div className='medix-feature-text'>
                  <span className='medix-feature-name'>Timer Quiz</span>
                  <span className='medix-feature-desc'>Timed practice tests</span>
                </div>
              </NavLink>
              <NavLink to="/student/quiz-builder" className='medix-feature-item'>
                <div className='medix-feature-icon' style={{ background: 'rgba(244, 63, 94, 0.12)' }}>⚔️</div>
                <div className='medix-feature-text'>
                  <span className='medix-feature-name'>Medix Muqabla</span>
                  <span className='medix-feature-desc'>Challenge friends</span>
                </div>
              </NavLink>
              <NavLink to="/student/ai-support" className='medix-feature-item'>
                <div className='medix-feature-icon' style={{ background: 'rgba(139, 92, 246, 0.12)' }}>🤖</div>
                <div className='medix-feature-text'>
                  <span className='medix-feature-name'>AI Support</span>
                  <span className='medix-feature-desc'>Smart study assistant</span>
                </div>
              </NavLink>
            </div>
          </div>


          <div className='notif-message-card'>
            <div className='notif-msg-header'>
              <div className='notif-msg-title'>
                <span className='notif-msg-icon'>💬</span>
                <h4>Notifications</h4>
              </div>
              {(!notifDismissed || notifDismissed !== latestNotification?._id) && latestNotification && (
                <button className='notif-mark-read-btn' onClick={() => {
                  const id = latestNotification._id;
                  setNotifDismissed(id);
                  localStorage.setItem('dismissedNotifId', id);
                }}>
                  ✓ Mark as Read
                </button>
              )}
            </div>
            {(!notifDismissed || notifDismissed !== latestNotification?._id) && latestNotification ? (
              <div className='notif-msg-bubble'>
                {latestNotification.heading && (
                  <h4 style={{ margin: '0 0 6px', fontSize: '0.95rem', fontWeight: 700, color: '#f43f5e' }}>{latestNotification.heading}</h4>
                )}
                <p className='notif-msg-text' style={{ whiteSpace: 'pre-line' }}>{latestNotification.message}</p>
                <span className='notif-msg-time'>{moment(latestNotification.createdAt).fromNow()}</span>
              </div>
            ) : (
              <div className='notif-msg-empty'>
                <span>📭</span>
                <p>No recent notifications</p>
              </div>
            )}
            <NavLink className='notif-msg-viewall' to={'/student/notifications'}>View All Notifications →</NavLink>
          </div>

          <div className='quiz-builder-card'>
            <div className='qb-header'>
              <span className='qb-icon'>🧩</span>
              <div>
                <h4 className='qb-title'>Quiz Builder</h4>
                <p className='qb-subtitle'>Create Your Own Challenge</p>
              </div>
            </div>
            <div className='qb-features'>
              <div className='qb-feature'><span>🎯</span> Custom Topics</div>
              <div className='qb-feature'><span>📊</span> Set Difficulty</div>
              <div className='qb-feature'><span>⏱️</span> Timed Mode</div>
            </div>
            <NavLink className='qb-cta-btn' to={"/student/quiz-builder"}>
              🚀 Build a Quiz
            </NavLink>
          </div>

        </div>

        <div className='dashInnerContainer'>
          {/* Active Subscription */}
          <div className='dash-premium-card'>
            <div className='dash-premium-header'>
              <span>💎</span>
              <h4>Active Subscription</h4>
            </div>
            <div className="dash-premium-body">
              {userData?.subscriptions?.[0]?.subscriptionId?.name && <h3 className="dash-premium-value">{userData.subscriptions[0].subscriptionId.name}</h3>}
            </div>
            <NavLink className="dash-premium-link" to={"/student/my-subscription"}>View Subscriptions →</NavLink>
          </div>

          {/* Recently Added */}
          <div className='dash-premium-card'>
            <div className='dash-premium-header'>
              <span>📝</span>
              <h4>Recently Added</h4>
            </div>
            {/* <p className="dash-premium-desc">Want revision? No problem, Medix Prep Point Will Ace It!</p> */}
            <div className="dash-premium-list">
              {testSessions.map(session =>
                <NavLink
                  key={session._id}
                  to={`/student/test-session/${session.slug}`}
                  className='dash-premium-list-item'
                >
                  <span>�</span> {session?.name}
                </NavLink>
              )}
            </div>
          </div>
        </div>


      </div>
      {showProfileModal && <ProfileUploadModal onClose={() => setShowProfileModal(false)} />}
      {
        showGoalModal && (
          <GoalSelectionModal
            onComplete={(updatedUser) => {
              setShowGoalModal(false);
              // Update auth context with new user data
              setAuth({
                ...auth,
                user: updatedUser
              });
              // Update localStorage
              const authData = JSON.parse(localStorage.getItem('auth'));
              localStorage.setItem('auth', JSON.stringify({
                ...authData,
                user: updatedUser
              }));
            }}
            onSkip={() => {
              setShowGoalModal(false);
              // Mark as completed so it doesn't show again
              const updatedUser = { ...auth.user, hasCompletedGoalSetup: true };
              setAuth({ ...auth, user: updatedUser });
              const authData = JSON.parse(localStorage.getItem('auth'));
              localStorage.setItem('auth', JSON.stringify({
                ...authData,
                user: updatedUser
              }));
            }}
          />
        )
      }
    </StudentLayout >

  )
}

export default StudentDashboard;


