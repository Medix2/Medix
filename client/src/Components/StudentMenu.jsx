import React, { useState, useEffect, useContext, useRef } from "react";
import "../Styles/StudentMenu.css";
import { FaChevronDown } from "react-icons/fa";
import {
    LuLayoutDashboard,
    LuBookOpen,
    LuFileText,
    LuBrain,
    LuLayers,
    LuTrophy,
    LuSwords,
    LuTrendingUp,
    LuMessageCircle,
    LuCrown,
    LuBell,
    LuBookmark,
    LuChevronRight,
    LuVideo,
    LuCreditCard
} from "react-icons/lu";
import Logo from "../Assets/Logo.jpg";
import { NavLink, useNavigate } from "react-router-dom";
import { AuthContext } from "../Context/AuthContext";
import { useGuest } from "../Context/GuestContext";
import { toast } from "react-hot-toast";
import axios from "axios";
import { BrandingContext } from '../Context/BrandingContext';
const API_URL = process.env.REACT_APP_API_URL;

const StudentMenu = ({ onNavClick }) => {
    const [openMenu, setOpenMenu] = useState(null);
    const menuRef = useRef(null);
    const [auth] = useContext(AuthContext);
    const { isGuest, exitGuestMode } = useGuest();
    const navigate = useNavigate();
    const userId = auth?.user?._id;
    const [showSignInModal, setShowSignInModal] = useState(false);
    const { branding } = useContext(BrandingContext);
    const logoSrc = branding?.logo ? (branding.logo.startsWith('http') ? branding.logo : `${API_URL}${branding.logo}`) : Logo;

    // Helper: navigate or show sign-in popup for guests
    const guestGuard = (path) => (e) => {
        if (isGuest) {
            e.preventDefault();
            setShowSignInModal(true);
        }
    };
    const [categories, setCategories] = useState([]);
    const [allCategories, setAllCategories] = useState([]);
    const [testSessions, setTestSessions] = useState([]);
    const [flashcardCategories, setFlashcardCategories] = useState([]);
    const [targetGoal, setTargetGoal] = useState(null);
    const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0 });
    const [activeGoalIdx, setActiveGoalIdx] = useState(0);
    const [hasUnreadMessages, setHasUnreadMessages] = useState(false);
    const [hasNewUpdates, setHasNewUpdates] = useState(false);

    const fetchUserAndCategories = async () => {
        try {
            const userResponse = await axios.get(`${API_URL}/api/v1/auth/user/${userId}`);
            const userData = userResponse.data.user;

            if (userData.subscriptions && userData.subscriptions.length > 0) {
                // Collect category & test session IDs from ALL active subscriptions
                const allCategoryIds = new Set();
                const allTestSessionIds = new Set();

                userData.subscriptions.forEach(sub => {
                    if (sub.active && sub.subscriptionId) {
                        (sub.subscriptionId.categories || []).forEach(id => allCategoryIds.add(id));
                        (sub.subscriptionId.testSessions || []).forEach(id => allTestSessionIds.add(id));
                    }
                });

                const allCategoriesResponse = await axios.get(`${API_URL}/api/v1/category/get-categories`);
                const allCategoriesData = allCategoriesResponse.data.categories;
                setAllCategories(allCategoriesData);

                const filteredCategories = allCategoriesData.filter(cat => allCategoryIds.has(cat._id));
                setCategories(filteredCategories);

                const allTestSessionsResponse = await axios.get(`${API_URL}/api/v1/test-session/get-testSession`);
                const allTestSessionsData = allTestSessionsResponse.data.testSession;

                const filteredTestSessions = allTestSessionsData.filter(session => allTestSessionIds.has(session._id));
                setTestSessions(filteredTestSessions);
            } else {
                setCategories([]);
                setAllCategories([]);
                setTestSessions([]);
            }
        } catch (err) {
            toast.error("Something went wrong while fetching data");
            console.error("Fetch Error:", err);
        }
    };

    const fetchTargetGoal = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/target-goal`);
            if (data.success) {
                setTargetGoal(data.targetGoal);
            }
        } catch (err) {
            console.error("Error fetching target goal:", err);
        }
    };

    // Live countdown timer
    useEffect(() => {
        if (!targetGoal?.targetDate) return;
        const update = () => {
            const now = new Date();
            const target = new Date(targetGoal.targetDate);
            const diff = Math.max(0, target - now);
            setCountdown({
                days: Math.floor(diff / (1000 * 60 * 60 * 24)),
                hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((diff / (1000 * 60)) % 60)
            });
        };
        update();
        const interval = setInterval(update, 60000); // update every minute
        return () => clearInterval(interval);
    }, [targetGoal?.targetDate]);

    const checkUnreadMessages = async () => {
        if (!userId || isGuest) return;
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/messages/check-unread`);
            if (data.success) setHasUnreadMessages(data.hasUnread);
        } catch (err) { /* silent */ }
    };

    const checkNewUpdates = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/updates/latest-timestamp`);
            if (data.success && data.latestAt) {
                const lastSeen = localStorage.getItem('lastSeenUpdatesAt');
                if (!lastSeen || new Date(data.latestAt) > new Date(lastSeen)) {
                    setHasNewUpdates(true);
                }
            }
        } catch (err) { /* silent */ }
    };

    useEffect(() => {
        fetchTargetGoal();
        fetchFlashcardCategories();
        checkNewUpdates();
        if (isGuest) {
            fetchGuestContent();
        } else if (userId) {
            fetchUserAndCategories();
            checkUnreadMessages();
        }
    }, [userId, isGuest]);

    // Fetch content visible to guests (from subscriptions with showGuest=true)
    const fetchGuestContent = async () => {
        try {
            // Get all subscriptions
            const { data: subData } = await axios.get(`${API_URL}/api/v1/subscription/get-subscriptions`);
            if (!subData?.success) return;

            // Filter to showGuest=true subscriptions
            const guestSubs = subData.subscriptions.filter(s => s.showGuest);

            // Collect all category IDs, test session IDs, and flashcard category IDs
            const guestCategoryIds = new Set();
            const guestTestSessionIds = new Set();
            const guestFlashcardCatIds = new Set();
            guestSubs.forEach(sub => {
                (sub.categories || []).forEach(cat => guestCategoryIds.add(cat._id || cat));
                (sub.testSessions || []).forEach(ts => guestTestSessionIds.add(ts._id || ts));
                (sub.flashcardCategories || []).forEach(fc => guestFlashcardCatIds.add(fc._id || fc));
            });

            // Fetch all categories and filter
            const { data: catData } = await axios.get(`${API_URL}/api/v1/category/get-categories`);
            if (catData?.success) {
                const allCats = catData.categories || [];
                setAllCategories(allCats);
                setCategories(allCats.filter(c => guestCategoryIds.has(c._id)));
            }

            // Fetch all test sessions and filter
            const { data: tsData } = await axios.get(`${API_URL}/api/v1/test-session/get-testSession`);
            if (tsData?.success) {
                setTestSessions((tsData.testSession || []).filter(t => guestTestSessionIds.has(t._id)));
            }

            // Fetch all flashcard categories and filter
            const { data: fcData } = await axios.get(`${API_URL}/api/v1/flashcard-category/get-all`);
            if (fcData?.success) {
                setFlashcardCategories((fcData.categories || []).filter(fc => guestFlashcardCatIds.has(fc._id)));
            }
        } catch (err) {
            console.error('Error fetching guest content:', err);
        }
    };

    const fetchFlashcardCategories = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/api/v1/flashcard-category/get-all`);
            if (data.success) setFlashcardCategories(data.categories || []);
        } catch (err) { console.error('Error fetching flashcard categories:', err); }
    };

    const handleMenuClick = (menu) => {
        setOpenMenu(openMenu === menu ? null : menu);
    };

    return (
        <div className="userMenu" ref={menuRef}>
            <div className="logoContainer"><img src={logoSrc} alt="Logo" className="logo" /><div className="LogoText"><h2 className="LogoText1">{branding?.siteName?.split(' ')[0] || 'Medix'}</h2><p className="LogoText2">{branding?.siteName?.split(' ').slice(1).join(' ') || 'Prep Point'}</p></div></div>


            <nav className="navContainer">

                {/* Target Goal — compact chip layout */}
                {targetGoal?.isVisible && auth?.user?.goals && auth.user.goals.length > 0 && (
                    <div className="sidebar-target-goal">
                        <div className="stg-header">
                            <span className="stg-icon">🎯</span>
                            <span className="stg-label">{targetGoal.label || 'Target Goal'}</span>
                        </div>
                        {auth.user.goals.includes('MDCAT') && auth.user.dreamColleges?.[0] && (
                            <div className="stg-college-name">{auth.user.dreamColleges[0]}</div>
                        )}
                        {auth.user.goals.includes('MDCAT') && (
                            <div className="stg-chips-row">
                                <span className="stg-chip">{countdown.days} Days</span>
                                <span className="stg-chip">{countdown.hours} Hrs</span>
                                <span className="stg-chip">{countdown.minutes} Min</span>
                            </div>
                        )}
                        <div className="stg-goals-line">
                            {auth.user.goals.map((goal, i) => (
                                <span key={goal}>
                                    {i > 0 && <span className="stg-dot">•</span>}
                                    {goal === 'ARMY TESTS' ? 'ARMY' : goal}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                <div className="nav-section-label">MAIN</div>

                <NavLink to={"/student/dashboard"} className="navItem NavLink" onClick={onNavClick}>
                    <div className="d-flex align-items-center">
                        <span className="navIcon-3d navIcon-3d--rose"><LuLayoutDashboard /></span>
                        <span className="px-2"> Dashboard</span>
                    </div>
                </NavLink>

                <div className="navItem" onClick={() => handleMenuClick("Q-Bank")}>
                    <div className="d-flex align-items-center">
                        <span className="navIcon-3d navIcon-3d--blue"><LuBookOpen /></span>
                        <span className="px-2"> Medix Q-Bank</span>
                    </div>
                    <FaChevronDown className="dropdownIcon" />
                </div>

                {openMenu === 'Q-Bank' && (
                    <div className={`subMenu popup-submenu ${openMenu === 'Q-Bank' ? 'show' : ''}`}>
                        {categories.map(category =>
                            <NavLink
                                key={category._id}
                                to={`/student/q-bank/${category.slug}`}
                                className='NavLink subItem d-flex align-items-center'
                                onClick={onNavClick}
                            >
                                <span className="subItem-dot"><LuChevronRight /></span>
                                <span className='px-2'>{category?.name}</span>
                            </NavLink>
                        )}
                    </div>
                )}

                <div className="navItem" onClick={() => handleMenuClick("test")}>
                    <div className="d-flex align-items-center">
                        <span className="navIcon-3d navIcon-3d--emerald"><LuFileText /></span>
                        <span className="px-2"> Test Sessions</span>
                    </div>
                    <FaChevronDown className="dropdownIcon" />
                </div>


                {openMenu === 'test' && (
                    <div className={`subMenu popup-submenu ${openMenu === 'test' ? 'show' : ''}`}>
                        {testSessions.map(session =>
                            <NavLink
                                key={session._id}
                                to={`/student/test-session/${session.slug}`}
                                className='NavLink subItem d-flex align-items-center'
                                onClick={onNavClick}
                            >
                                <span className="subItem-dot"><LuChevronRight /></span>
                                <span className='px-2'>{session?.name}</span>
                            </NavLink>
                        )}
                    </div>
                )}

                <NavLink to={"/student/quiz-builder"} className="navItem NavLink" onClick={(e) => { guestGuard()(e); onNavClick?.(); }}>
                    <div className="d-flex align-items-center">
                        <span className="navIcon-3d navIcon-3d--purple"><LuBrain /></span>
                        <span className="px-2"> AI Quiz Builder</span>
                    </div>
                    <span className="nav-badge nav-badge--ai">AI</span>
                </NavLink>

                <div className="navItem" onClick={() => handleMenuClick("flashcards")}>
                    <div className="d-flex align-items-center">
                        <span className="navIcon-3d navIcon-3d--amber"><LuLayers /></span>
                        <span className="px-2"> Flashcards</span>
                    </div>
                    <FaChevronDown className="dropdownIcon" />
                </div>

                {openMenu === 'flashcards' && (
                    <div className={`subMenu popup-submenu ${openMenu === 'flashcards' ? 'show' : ''}`}>
                        {flashcardCategories.length === 0 ? (
                            <NavLink
                                to="/student/flashcards"
                                className='NavLink subItem d-flex align-items-center'
                                onClick={onNavClick}
                            >
                                <span className="subItem-dot"><LuChevronRight /></span>
                                <span className='px-2'>All Flashcards</span>
                            </NavLink>
                        ) : (
                            flashcardCategories.map(cat =>
                                <NavLink
                                    key={cat._id}
                                    to={`/student/flashcards/${cat.slug}`}
                                    className='NavLink subItem d-flex align-items-center'
                                    onClick={onNavClick}
                                >
                                    <span className="subItem-dot"><LuChevronRight /></span>
                                    <span className='px-2'>{cat.name}</span>
                                </NavLink>
                            )
                        )}
                    </div>
                )}

                <NavLink to={"/student/saved-questions"} className="navItem NavLink" onClick={(e) => { guestGuard()(e); onNavClick?.(); }}>
                    <div className="d-flex align-items-center">
                        <span className="navIcon-3d navIcon-3d--rose"><LuBookmark /></span>
                        <span className="px-2"> Saved Questions</span>
                    </div>
                </NavLink>


                <div className="nav-section-label">COMPETE</div>

                <NavLink to={"/student/leaderboard"} className="navItem NavLink" onClick={onNavClick}>
                    <div className="d-flex align-items-center">
                        <span className="navIcon-3d navIcon-3d--gold"><LuTrophy /></span>
                        <span className="px-2"> Leaderboard</span>
                    </div>
                    <span className="nav-badge nav-badge--hot">HOT</span>
                </NavLink>

                <NavLink to={"/student/muqabla"} className="navItem NavLink" onClick={(e) => { guestGuard()(e); onNavClick?.(); }}>
                    <div className="d-flex align-items-center">
                        <span className="navIcon-3d navIcon-3d--red"><LuSwords /></span>
                        <span className="px-2"> Muqabla 1v1</span>
                    </div>
                    <span className="nav-badge nav-badge--new">NEW</span>
                </NavLink>

                <div className="nav-section-label">TOOLS</div>

                <NavLink to={"/student/stats"} className="navItem NavLink" onClick={(e) => { guestGuard()(e); onNavClick?.(); }}>
                    <div className="d-flex align-items-center">
                        <span className="navIcon-3d navIcon-3d--teal"><LuTrendingUp /></span>
                        <span className="px-2"> Progress</span>
                    </div>
                </NavLink>

                <NavLink to={"/student/talk-to-medix"} className="navItem NavLink" onClick={(e) => { guestGuard()(e); onNavClick?.(); setHasUnreadMessages(false); }}>
                    <div className="d-flex align-items-center">
                        <span className="navIcon-3d navIcon-3d--indigo"><LuMessageCircle /></span>
                        <span className="px-2"> Talk to Medix</span>
                    </div>
                    {hasUnreadMessages && <span className="nav-badge nav-badge--unread"></span>}
                </NavLink>

                <NavLink to={"/student/live-class"} className="navItem NavLink" onClick={(e) => { guestGuard()(e); onNavClick?.(); }}>
                    <div className="d-flex align-items-center">
                        <span className="navIcon-3d navIcon-3d--red"><LuVideo /></span>
                        <span className="px-2"> Live Class</span>
                    </div>
                    <span className="nav-badge nav-badge--soon">SOON</span>
                </NavLink>

                <div className="nav-section-label">ACCOUNT</div>

                <NavLink to={"/student/subscription-plans"} className="navItem NavLink" onClick={onNavClick}>
                    <div className="d-flex align-items-center">
                        <span className="navIcon-3d navIcon-3d--orange"><LuCrown /></span>
                        <span className="px-2"> Subscriptions</span>
                    </div>
                </NavLink>

                <NavLink to={"/student/my-subscription"} className="navItem NavLink" onClick={(e) => { guestGuard()(e); onNavClick?.(); }}>
                    <div className="d-flex align-items-center">
                        <span className="navIcon-3d navIcon-3d--emerald"><LuCreditCard /></span>
                        <span className="px-2"> My Subscription</span>
                    </div>
                </NavLink>

                <NavLink to={"/student/updates"} className="navItem NavLink" onClick={() => { onNavClick?.(); setHasNewUpdates(false); }}>
                    <div className="d-flex align-items-center">
                        <span className="navIcon-3d navIcon-3d--pink"><LuBell /></span>
                        <span className="px-2"> Updates</span>
                    </div>
                    {hasNewUpdates && <span className="nav-badge nav-badge--unread"></span>}
                </NavLink>

            </nav>

            {/* Guest Sign-In Modal */}
            {showSignInModal && (
                <div style={{
                    position: 'fixed', inset: 0, zIndex: 9999,
                    background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }} onClick={() => setShowSignInModal(false)}>
                    <div style={{
                        background: '#fff', borderRadius: '20px', padding: '2.5rem',
                        maxWidth: '380px', width: '90%', textAlign: 'center',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
                        animation: 'fadeInUp 0.3s ease'
                    }} onClick={e => e.stopPropagation()}>
                        <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🔒</div>
                        <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.3rem', fontWeight: 700, color: '#1e293b' }}>Sign In Required</h3>
                        <p style={{ margin: '0 0 1.5rem', fontSize: '0.9rem', color: '#64748b', lineHeight: 1.5 }}>
                            Please sign in to access this feature and unlock the full Medix experience.
                        </p>
                        <button onClick={() => { setShowSignInModal(false); exitGuestMode(); navigate('/'); }} style={{
                            width: '100%', height: '48px', border: 'none', borderRadius: '14px',
                            background: 'linear-gradient(135deg, #f43f5e, #8b5cf6)',
                            color: '#fff', fontSize: '1rem', fontWeight: 700, cursor: 'pointer',
                            marginBottom: '0.75rem'
                        }}>Sign In Now</button>
                        <button onClick={() => setShowSignInModal(false)} style={{
                            width: '100%', height: '40px', border: '1px solid #e2e8f0',
                            borderRadius: '12px', background: 'transparent',
                            color: '#64748b', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer'
                        }}>Continue Browsing</button>
                    </div>
                </div>
            )}

            {isGuest ? (
                <div className="sidebar-profile" style={{ cursor: 'pointer' }} onClick={() => { exitGuestMode(); navigate('/'); }}>
                    <div className="sidebar-profile-avatar" style={{ background: 'rgba(244, 63, 94, 0.1)', color: '#f43f5e' }}>
                        🔑
                    </div>
                    <div className="sidebar-profile-info">
                        <span className="sidebar-profile-name">Guest User</span>
                        <span className="sidebar-profile-city" style={{ color: '#f43f5e' }}>Sign In →</span>
                    </div>
                </div>
            ) : (
                <NavLink to={"/student/profile-settings"} className="sidebar-profile NavLink">
                    <div className="sidebar-profile-avatar">
                        {auth?.user?.photo ? (
                            <img src={auth.user.photo} alt={auth.user.name} className="sidebar-profile-img" />
                        ) : (
                            auth?.user?.name ? auth.user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '??'
                        )}
                    </div>
                    <div className="sidebar-profile-info">
                        <span className="sidebar-profile-name">{auth?.user?.name || 'Student'}</span>
                        <span className="sidebar-profile-city">{auth?.user?.city || ''}</span>
                    </div>
                    <span className="sidebar-profile-arrow">›</span>
                </NavLink>
            )}
        </div>
    );
};

export default StudentMenu;