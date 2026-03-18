import React, { useState } from 'react'
import AdminMenu from '../Components/AdminMenu'
import '../Styles/Layout.css'
import user from '../Assets/user.jpg'
import { FaBell, FaChevronLeft } from "react-icons/fa";
import { Link, NavLink } from 'react-router-dom'
import { Helmet } from "react-helmet";
import toast, { Toaster } from "react-hot-toast";
import { AuthContext } from "../Context/AuthContext";
import { useContext } from "react";
import ThemeToggleButton from '../Components/ThemeToggleButton';

const Layout = ({ children, title }) => {

  const [userDropdownVisible, setUserDropdownVisible] = useState(false);
  const [bellDropdownVisible, setBellDropdownVisible] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const useAuth = () => useContext(AuthContext);
  const [auth, setAuth] = useAuth();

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

  return (
    <div>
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
          <AdminMenu onNavClick={() => { if (window.innerWidth <= 768 && !sidebarCollapsed) toggleSidebar(); }} />
        </div>

        {/* Page Content */}
        <div className='PageContentSide'>

          {/* Page Top Bar */}
          <div className='PageTopBar pb-4'>

            <div className='greetingText' style={{ flexShrink: 0 }}>
              <h4>{title}</h4>
              <Helmet>
                <meta charSet="utf-8" />
                <title>{title}</title>
              </Helmet>
            </div>

            <div className='RightSearchNInfo'>

              {/* Mobile hamburger */}
              <button className="mobile-hamburger" style={{ display: 'none' }} onClick={toggleSidebar}>
                ☰
              </button>

              {/* Bell Icon Dropdown */}
              <div
                className="BellIconContainer"
                onMouseEnter={handleBellMouseEnter}
                onMouseLeave={handleBellMouseLeave}
              >
                <button className='roundBtn'><NavLink to={"/admin/notifications"} className={"NavLink"}> <FaBell /> </NavLink></button>
                {bellDropdownVisible && (
                  <div className="BellDropdown">
                    <h4>Notifications</h4>
                    <hr />
                    <p>No Notifications Yet...</p>
                  </div>
                )}
              </div>

              {/* Theme Toggle */}
              <ThemeToggleButton />

              {/* User Info Dropdown */}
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
                    <h4>Hi! admin</h4>
                    <p>Welcome Back</p>
                    <hr />
                    <div>
                      <Link to="/admin/profile-settings" className="DropdownLink">Settings</Link>
                      <Link onClick={handleLogout}
                        to="/" className="DropdownLink">Logout</Link>
                    </div>

                  </div>
                )}
              </div>

            </div>

          </div>

          {/* Page Content Here */}
          <main>
            <Toaster />
            {children}
          </main>

        </div>

      </div>
    </div>
  )
}

export default Layout
