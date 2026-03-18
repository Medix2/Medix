import React, { useState, useRef, useEffect, useContext } from 'react';
import '../Styles/StudentMenu.css';
import { FaChevronDown } from 'react-icons/fa';
import {
    LuLayoutDashboard,
    LuBell,
    LuMessageCircle,
    LuMegaphone,
    LuBookOpen,
    LuFileText,
    LuCrown,
    LuUsers,
    LuSettings,
    LuChevronRight,
    LuMail
} from 'react-icons/lu';
import Logo from '../Assets/Logo.jpg';
import { NavLink } from 'react-router-dom';
import { BrandingContext } from '../Context/BrandingContext';

const AdminMenu = ({ onNavClick }) => {
    const [openMenu, setOpenMenu] = useState(null);
    const menuRef = useRef(null);
    const { branding } = useContext(BrandingContext);
    const API_URL = process.env.REACT_APP_API_URL;
    const logoSrc = branding?.logo ? (branding.logo.startsWith('http') ? branding.logo : `${API_URL}${branding.logo}`) : Logo;

    const handleMenuClick = (menu) => {
        setOpenMenu(openMenu === menu ? null : menu);
    };

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setOpenMenu(null);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [menuRef]);

    return (
        <div className="userMenu" ref={menuRef}>
            <div className="logoContainer">
                <img src={logoSrc} alt="Logo" className="logo" />
                <div className='LogoText'>
                    <h2 className='LogoText1'>{branding?.siteName?.split(' ')[0] || 'Medix'}</h2>
                    <p className='LogoText2'>{branding?.siteName?.split(' ').slice(1).join(' ') || 'Prep Point'}</p>
                </div>
            </div>

            <nav className="navContainer">
                <div className="nav-section-label">MAIN</div>

                <NavLink to={"/admin/dashboard"} className="navItem NavLink" onClick={onNavClick}>
                    <div className='d-flex align-items-center'>
                        <span className="navIcon-3d navIcon-3d--rose"><LuLayoutDashboard /></span>
                        <span className='px-2'> Dashboard</span>
                    </div>
                </NavLink>

                <NavLink to={"/admin/notifications"} className="navItem NavLink" onClick={onNavClick}>
                    <div className='d-flex align-items-center'>
                        <span className="navIcon-3d navIcon-3d--pink"><LuBell /></span>
                        <span className='px-2'> Notifications</span>
                    </div>
                </NavLink>

                <NavLink to={"/admin/messages"} className="navItem NavLink" onClick={onNavClick}>
                    <div className='d-flex align-items-center'>
                        <span className="navIcon-3d navIcon-3d--indigo"><LuMessageCircle /></span>
                        <span className='px-2'> Student Messages</span>
                    </div>
                </NavLink>

                <NavLink to={"/admin/updates"} className="navItem NavLink" onClick={onNavClick}>
                    <div className='d-flex align-items-center'>
                        <span className="navIcon-3d navIcon-3d--teal"><LuMegaphone /></span>
                        <span className='px-2'> Manage Updates</span>
                    </div>
                </NavLink>

                <NavLink to={"/admin/promotional-mail"} className="navItem NavLink" onClick={onNavClick}>
                    <div className='d-flex align-items-center'>
                        <span className="navIcon-3d navIcon-3d--cyan"><LuMail /></span>
                        <span className='px-2'> Promotional Mail</span>
                    </div>
                </NavLink>

                <div className="nav-section-label">CONTENT</div>

                <div className="navItem" onClick={() => handleMenuClick('Q-Bank')}>
                    <div className='d-flex align-items-center'>
                        <span className="navIcon-3d navIcon-3d--blue"><LuBookOpen /></span>
                        <span className='px-2'> Medix Q-Bank</span>
                    </div>
                    <FaChevronDown className="dropdownIcon" />
                </div>
                {openMenu === 'Q-Bank' && (
                    <div className={`subMenu popup-submenu ${openMenu === 'Q-Bank' ? 'show' : ''}`}>
                        <NavLink to={"/admin/categories"} className='NavLink subItem d-flex align-items-center' onClick={onNavClick}>
                            <span className="subItem-dot"><LuChevronRight /></span>
                            <span className='px-2'> Categories</span>
                        </NavLink>
                        <NavLink to={"/admin/subject"} className='NavLink subItem d-flex align-items-center' onClick={onNavClick}>
                            <span className="subItem-dot"><LuChevronRight /></span>
                            <span className='px-2'> Subjects</span>
                        </NavLink>
                        <NavLink to={"/admin/chapters"} className='NavLink subItem d-flex align-items-center' onClick={onNavClick}>
                            <span className="subItem-dot"><LuChevronRight /></span>
                            <span className='px-2'> Chapters</span>
                        </NavLink>
                        <NavLink to={"/admin/topics"} className='NavLink subItem d-flex align-items-center' onClick={onNavClick}>
                            <span className="subItem-dot"><LuChevronRight /></span>
                            <span className='px-2'> Topics</span>
                        </NavLink>
                        <NavLink to={"/admin/add-mcqs"} className='NavLink subItem d-flex align-items-center' onClick={onNavClick}>
                            <span className="subItem-dot"><LuChevronRight /></span>
                            <span className='px-2'> Add MCQ's</span>
                        </NavLink>
                        <NavLink to={"/admin/manage-mcqs"} className='NavLink subItem d-flex align-items-center' onClick={onNavClick}>
                            <span className="subItem-dot"><LuChevronRight /></span>
                            <span className='px-2'> Manage MCQ's</span>
                        </NavLink>
                        <NavLink to={"/admin/study-material"} className='NavLink subItem d-flex align-items-center' onClick={onNavClick}>
                            <span className="subItem-dot"><LuChevronRight /></span>
                            <span className='px-2'> Study Material</span>
                        </NavLink>
                        <NavLink to={"/admin/lectures"} className='NavLink subItem d-flex align-items-center' onClick={onNavClick}>
                            <span className="subItem-dot"><LuChevronRight /></span>
                            <span className='px-2'> Lectures</span>
                        </NavLink>
                        <NavLink to={"/admin/bulk-import"} className='NavLink subItem d-flex align-items-center' onClick={onNavClick}>
                            <span className="subItem-dot"><LuChevronRight /></span>
                            <span className='px-2'> Bulk Import</span>
                        </NavLink>
                        <NavLink to={"/admin/flashcards"} className='NavLink subItem d-flex align-items-center' onClick={onNavClick}>
                            <span className="subItem-dot"><LuChevronRight /></span>
                            <span className='px-2'> Flashcards</span>
                        </NavLink>
                        <NavLink to={"/admin/reported-questions"} className='NavLink subItem d-flex align-items-center' onClick={onNavClick}>
                            <span className="subItem-dot"><LuChevronRight /></span>
                            <span className='px-2'> Reported Questions</span>
                        </NavLink>
                    </div>
                )}

                <div className="navItem" onClick={() => handleMenuClick('testSessions')}>
                    <div className='d-flex align-items-center'>
                        <span className="navIcon-3d navIcon-3d--emerald"><LuFileText /></span>
                        <span className='px-2'> Test Sessions</span>
                    </div>
                    <FaChevronDown className="dropdownIcon" />
                </div>

                {openMenu === 'testSessions' && (
                    <div className={`subMenu popup-submenu ${openMenu === 'testSessions' ? 'show' : ''}`}>
                        <NavLink to={"/admin/test-sessions"} className='NavLink subItem d-flex align-items-center' onClick={onNavClick}>
                            <span className="subItem-dot"><LuChevronRight /></span>
                            <span className='px-2'> Test Sessions</span>
                        </NavLink>
                        <NavLink to={"/admin/test"} className='NavLink subItem d-flex align-items-center' onClick={onNavClick}>
                            <span className="subItem-dot"><LuChevronRight /></span>
                            <span className='px-2'> Tests</span>
                        </NavLink>
                    </div>
                )}

                <div className="nav-section-label">MANAGE</div>

                <div className="navItem" onClick={() => handleMenuClick('Subscriptions')}>
                    <div className='d-flex align-items-center'>
                        <span className="navIcon-3d navIcon-3d--orange"><LuCrown /></span>
                        <span className='px-2'> Subscriptions</span>
                    </div>
                    <FaChevronDown className="dropdownIcon" />
                </div>

                {openMenu === 'Subscriptions' && (
                    <div className={`subMenu popup-submenu ${openMenu === 'Subscriptions' ? 'show' : ''}`}>
                        <NavLink to={"/admin/subscription"} className='NavLink subItem d-flex align-items-center' onClick={onNavClick}>
                            <span className="subItem-dot"><LuChevronRight /></span>
                            <span className='px-2'> Subscriptions</span>
                        </NavLink>
                        <NavLink to={"/admin/manage-subscription"} className='NavLink subItem d-flex align-items-center' onClick={onNavClick}>
                            <span className="subItem-dot"><LuChevronRight /></span>
                            <span className='px-2'> Manage Subscriptions</span>
                        </NavLink>
                        <NavLink to={"/admin/promo-codes"} className='NavLink subItem d-flex align-items-center' onClick={onNavClick}>
                            <span className="subItem-dot"><LuChevronRight /></span>
                            <span className='px-2'> Promo Codes</span>
                        </NavLink>
                    </div>
                )}

                <div className="navItem" onClick={() => handleMenuClick('Users')}>
                    <div className='d-flex align-items-center'>
                        <span className="navIcon-3d navIcon-3d--purple"><LuUsers /></span>
                        <span className='px-2'>Students Data</span>
                    </div>
                    <FaChevronDown className="dropdownIcon" />
                </div>

                {openMenu === 'Users' && (
                    <div className={`subMenu popup-submenu ${openMenu === 'Users' ? 'show' : ''}`}>
                        <NavLink to={"/admin/manage-students"} className='NavLink subItem d-flex align-items-center' onClick={onNavClick}>
                            <span className="subItem-dot"><LuChevronRight /></span>
                            <span className='px-2'> Manage Students</span>
                        </NavLink>
                        <NavLink to={"/admin/test-results"} className='NavLink subItem d-flex align-items-center' onClick={onNavClick}>
                            <span className="subItem-dot"><LuChevronRight /></span>
                            <span className='px-2'> Test Results</span>
                        </NavLink>
                    </div>
                )}

                <div className="nav-section-label">SETTINGS</div>

                <div className="navItem" onClick={() => handleMenuClick('Settings')}>
                    <div className='d-flex align-items-center'>
                        <span className="navIcon-3d navIcon-3d--amber"><LuSettings /></span>
                        <span className='px-2'>Settings</span>
                    </div>
                    <FaChevronDown className="dropdownIcon" />
                </div>

                {openMenu === 'Settings' && (
                    <div className={`subMenu popup-submenu ${openMenu === 'Settings' ? 'show' : ''}`}>
                        <NavLink to={"/admin/profile-settings"} className='NavLink subItem d-flex align-items-center' onClick={onNavClick}>
                            <span className="subItem-dot"><LuChevronRight /></span>
                            <span className='px-2'> Profile Settings</span>
                        </NavLink>
                        <NavLink to={"/admin/banner-upload"} className='NavLink subItem d-flex align-items-center' onClick={onNavClick}>
                            <span className="subItem-dot"><LuChevronRight /></span>
                            <span className='px-2'> Banner Settings</span>
                        </NavLink>
                        <NavLink to={"/admin/branding"} className='NavLink subItem d-flex align-items-center' onClick={onNavClick}>
                            <span className="subItem-dot"><LuChevronRight /></span>
                            <span className='px-2'> Branding</span>
                        </NavLink>
                        <NavLink to={"/admin/target-goal"} className='NavLink subItem d-flex align-items-center' onClick={onNavClick}>
                            <span className="subItem-dot"><LuChevronRight /></span>
                            <span className='px-2'> Target Goal</span>
                        </NavLink>
                        <NavLink to={"/admin/maintenance"} className='NavLink subItem d-flex align-items-center' onClick={onNavClick}>
                            <span className="subItem-dot"><LuChevronRight /></span>
                            <span className='px-2'> Maintenance Mode</span>
                        </NavLink>
                        <NavLink to={"/admin/social-links"} className='NavLink subItem d-flex align-items-center' onClick={onNavClick}>
                            <span className="subItem-dot"><LuChevronRight /></span>
                            <span className='px-2'> Social Links</span>
                        </NavLink>
                    </div>
                )}


            </nav>

        </div>
    )
}

export default AdminMenu