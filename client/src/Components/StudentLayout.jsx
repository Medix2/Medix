import React, { useState, useEffect, } from 'react'
import StudentMenu from '../Components/StudentMenu'
import MedixChatWidget from '../Components/MedixChat/MedixChatWidget'
import '../Styles/Layout.css'
import user from '../Assets/user.jpg'
import { FaBell, FaChevronLeft } from "react-icons/fa";
import { Link, NavLink } from 'react-router-dom'
import ThemeToggleButton from '../Components/ThemeToggleButton';
import { Helmet } from "react-helmet";
import toast, { Toaster } from "react-hot-toast";
import { AuthContext } from "../Context/AuthContext";
import { useGuest } from "../Context/GuestContext";
import { useContext } from "react";
import axios from 'axios';
import moment from 'moment';
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";


const StudentLayout = ({ children, title }) => {

  const [userDropdownVisible, setUserDropdownVisible] = useState(false);
  const [bellDropdownVisible, setBellDropdownVisible] = useState(false);
  const [latestNotification, setLatestNotification] = useState([]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => window.innerWidth <= 768);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [maintenanceMessage, setMaintenanceMessage] = useState('');
  const useAuth = () => useContext(AuthContext);
  const [auth, setAuth] = useAuth();
  const { isGuest, exitGuestMode } = useGuest();

  const handleLogout = () => {
    setAuth({
      ...auth,
      user: null,
      token: "",
    });
    localStorage.removeItem("auth");
    toast.success("Logout Successfully");
  };

  const handleUserMouseEnter = () => {
    setUserDropdownVisible(true);
  };

  const handleUserMouseLeave = () => {
    setUserDropdownVisible(false);
  };

  const handleBellMouseEnter = () => {
    setBellDropdownVisible(true);
  };

  const handleBellMouseLeave = () => {
    setBellDropdownVisible(false);
  };

  const handleUserToggleClick = () => {
    setUserDropdownVisible(!userDropdownVisible);
  };

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };


  const fetchLatestNotification = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/v1/notification/student-notifications?limit=1`);
      if (res?.data?.success && res.data.notifications.length > 0) {
        setLatestNotification(res.data.notifications[0]);
      }
    } catch (error) {
      console.error("Error fetching latest notification:", error);
    }
  };

  useEffect(() => {
    if (auth.user && auth.user._id && !isGuest) {
      fetchLatestNotification();
    }
  }, [auth.user, isGuest]);

  // Check maintenance mode
  useEffect(() => {
    const checkMaintenance = async () => {
      try {
        const { data } = await axios.get(`${API_URL}/api/v1/site-settings/get`);
        if (data.success && data.settings.maintenanceMode) {
          setMaintenanceMode(true);
          setMaintenanceMessage(data.settings.maintenanceMessage || 'We are currently under maintenance.');
        }
      } catch (err) {
        console.error('Maintenance check error:', err);
      }
    };
    checkMaintenance();
  }, []);

  // Maintenance Mode Screen
  if (maintenanceMode) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
        padding: '2rem',
        fontFamily: 'Inter, sans-serif'
      }}>
        <div style={{
          maxWidth: '520px',
          width: '100%',
          textAlign: 'center',
          padding: '3rem 2.5rem',
          borderRadius: '24px',
          background: 'rgba(255,255,255,0.06)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 30px 80px rgba(0,0,0,0.4)'
        }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🔧</div>
          <h1 style={{
            fontSize: '1.8rem',
            fontWeight: 800,
            color: '#fff',
            marginBottom: '0.75rem',
            letterSpacing: '-0.02em'
          }}>Under Maintenance</h1>
          <p style={{
            fontSize: '1rem',
            color: 'rgba(255,255,255,0.7)',
            lineHeight: 1.6,
            marginBottom: '2rem',
            whiteSpace: 'pre-line'
          }}>{maintenanceMessage}</p>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 20px',
            borderRadius: '12px',
            background: 'rgba(244, 63, 94, 0.15)',
            border: '1px solid rgba(244, 63, 94, 0.25)',
            color: '#fb7185',
            fontSize: '0.85rem',
            fontWeight: 600
          }}>
            <span style={{
              width: '8px', height: '8px', borderRadius: '50%',
              background: '#f43f5e',
              animation: 'pulse 2s infinite'
            }} />
            We'll be back shortly
          </div>
        </div>
        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.4; transform: scale(0.8); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <>

      <div className='layout'>
        {/* Mobile sidebar overlay */}
        <div
          className={`mobile-sidebar-overlay ${!sidebarCollapsed ? 'active' : ''}`}
          onClick={toggleSidebar}
        />

        {/* Menu */}
        <div
          className={`menuSide ${sidebarCollapsed ? 'collapsed' : ''}`}
          onClick={sidebarCollapsed ? toggleSidebar : undefined}
        >
          <button className="collapseBtn" onClick={(e) => { e.stopPropagation(); toggleSidebar(); }}>
            {sidebarCollapsed ? <span className="collapse-hamburger">☰</span> : <FaChevronLeft size={12} />}
          </button>
          <StudentMenu onNavClick={() => { if (window.innerWidth <= 768 && !sidebarCollapsed) toggleSidebar(); }} />
        </div>

        {/* Page Content */}
        <div className='PageContentSide'>

          {/* Guest Banner */}
          {isGuest && (
            <div style={{
              background: 'linear-gradient(135deg, #f43f5e 0%, #8b5cf6 100%)',
              color: '#fff',
              padding: '10px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderRadius: '12px',
              margin: '12px 12px 0',
              fontSize: '0.85rem',
              fontWeight: 600
            }}>
              <span>👀 You're browsing as a guest. Sign in for full access.</span>
              <Link to="/" onClick={() => exitGuestMode()} style={{
                color: '#fff',
                background: 'rgba(255,255,255,0.2)',
                padding: '6px 16px',
                borderRadius: '8px',
                fontSize: '0.8rem',
                fontWeight: 700,
                textDecoration: 'none'
              }}>Sign In</Link>
            </div>
          )}

          {/* Page Top Bar */}
          <div className='PageTopBar pb-4' style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>

            <div className='greetingText' style={{ flexShrink: 0 }}>
              <h4>{title}</h4>
              <Helmet>
                <meta charSet="utf-8" />
                <title>{title}</title>
              </Helmet>
            </div>

            <div className='RightSearchNInfo' style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flex: 1, justifyContent: 'flex-end' }}>

              {/* Mobile hamburger */}
              <button className="mobile-hamburger" style={{ display: 'none' }} onClick={toggleSidebar}>
                ☰
              </button>

              <div
                className="BellIconContainer"
                onMouseEnter={handleBellMouseEnter}
                onMouseLeave={handleBellMouseLeave}
              >
                <button className='roundBtn'> <FaBell /> </button>
                {bellDropdownVisible && (
                  <div className="BellDropdown">
                    {latestNotification ? (
                      <div className="latest-notification-item">
                        <div className="latest-notification-body">
                          {latestNotification.heading && (
                            <h4 style={{ margin: '0 0 4px', fontSize: '0.85rem', fontWeight: 700, color: '#f43f5e' }}>{latestNotification.heading}</h4>
                          )}
                          <p className="latest-notification-message" style={{ whiteSpace: 'pre-line' }}>{latestNotification.message}</p>
                          <small className="latest-notification-date">
                            {moment(latestNotification.createdAt).fromNow()}
                          </small>
                        </div>
                      </div>
                    ) : (
                      <p>No notifications, yet...</p>
                    )}
                    <NavLink className={"dashboardLinks"} to={"/student/notifications"}>View All Notifications</NavLink>

                  </div>
                )}
              </div>

              {/* Theme Toggle */}
              <ThemeToggleButton />

              {/* User Info Dropdown */}
              {isGuest ? (
                <Link to="/" onClick={() => exitGuestMode()} style={{
                  background: 'linear-gradient(135deg, #f43f5e, #8b5cf6)',
                  color: '#fff',
                  padding: '8px 20px',
                  borderRadius: '10px',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  textDecoration: 'none'
                }}>Sign In</Link>
              ) : (
              <div
                className="UserInfoContainer"
                onMouseEnter={handleUserMouseEnter}
                onMouseLeave={handleUserMouseLeave}
              >
                <img
                  src={auth?.user?.photo || user}
                  alt="User"
                  className="UserImage"
                  onClick={handleUserToggleClick}
                />
                {userDropdownVisible && (
                  <div className="UserDropdown">
                    <h4>Hi! {auth.user?.name} </h4>
                    <p>Welcome</p>


                    <hr />
                    <div>
                      <Link to="/student/profile-settings" className="DropdownLink">Settings</Link>
                      {/* <Link to="/support" className="DropdownLink">Support</Link> */}
                      <Link onClick={handleLogout}
                        to="/" className="DropdownLink">Logout</Link>
                    </div>

                  </div>
                )}
              </div>
              )}

            </div>

          </div>

          {/* Page Content Here */}
          <main>
            <Toaster />
            {children}
          </main>

        </div>

      </div>
      {!isGuest && <MedixChatWidget />}
    </>
  )
}

export default StudentLayout
