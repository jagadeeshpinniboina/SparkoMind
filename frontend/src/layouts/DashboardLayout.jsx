import React, { useState, useEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigate, Link } from 'react-router-dom';
import { Rocket, Zap, HeartHandshake, User, Settings, LogOut, Sun, Moon, Menu, X } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { useTheme } from '../context/ThemeContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getInitials, renderUserAvatar } from '../utils/avatar.js';
import { useLiveUserStats, getActiveZone } from '../utils/userStats.js';
import styles from './DashboardLayout.module.css';

export const DashboardLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { demographic, setDemographic, theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();

  const isPlayRoute = location.pathname.includes('/play');
  const currentZone = getActiveZone();
  const { displayName, avatar, level, tagline, role } = useLiveUserStats(currentZone);

  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close mobile sidebar drawer on navigation
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileDropdownOpen(false);
      }
    };
    if (profileDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [profileDropdownOpen]);

  const handleLogout = async () => {
    setProfileDropdownOpen(false);
    await logout();
    navigate('/');
  };

  // Synchronize route with active zone and demographic theme state
  useEffect(() => {
    if (['kids', 'adults', 'seniors'].includes(currentZone)) {
      localStorage.setItem('sparkomind_active_zone', currentZone);
      if (demographic !== currentZone) {
        setDemographic(currentZone);
      }
    }
  }, [currentZone, demographic, setDemographic]);

  const zoneMeta = {
    kids: {
      badgeText: '🚀 Kids Universe Workspace (Ages 6–12)',
      color: '#F59E0B',
      bgColor: 'rgba(245, 158, 11, 0.12)',
      borderColor: 'rgba(245, 158, 11, 0.3)',
      icon: Rocket
    },
    adults: {
      badgeText: '⚡ Adults Neuro-Lab (Ages 18–55)',
      color: '#06B6D4',
      bgColor: 'rgba(6, 182, 212, 0.12)',
      borderColor: 'rgba(6, 182, 212, 0.35)',
      icon: Zap
    },
    seniors: {
      badgeText: '🌿 Senior Sanctuary Workspace (Ages 60+)',
      color: '#34D399',
      bgColor: 'rgba(52, 211, 153, 0.12)',
      borderColor: 'rgba(52, 211, 153, 0.3)',
      icon: HeartHandshake
    }
  };

  const currentZoneMeta = zoneMeta[demographic] || zoneMeta.kids;
  const userInitials = getInitials(user) || 'JP';

  return (
    <div className={`${styles.dashboardShell} ${isPlayRoute ? styles.dashboardShellPlay : ''}`}>
      {/* Mobile/Tablet drawer backdrop */}
      {!isPlayRoute && sidebarOpen && (
        <div
          className={styles.drawerBackdrop}
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Navigation Sidebar (hidden during gameplay) */}
      {!isPlayRoute && (
        <aside className={`${styles.sidebarWrapper} ${sidebarOpen ? styles.sidebarWrapperOpen : ''}`}>
          <Sidebar onCloseMobile={() => setSidebarOpen(false)} />
        </aside>
      )}

      {/* Main Viewport Canvas */}
      <main className={`${styles.mainCanvas} ${isPlayRoute ? styles.mainCanvasPlay : ''}`}>
        {/* Top Workspace Header */}
        {!isPlayRoute && (
          <header className={styles.topWorkspaceBar}>
            <div className={styles.topWorkspaceLeft}>
              {/* Drawer Toggle */}
              <button
                type="button"
                className={styles.hamburgerBtn}
                onClick={() => setSidebarOpen((prev) => !prev)}
                aria-label={sidebarOpen ? 'Close navigation drawer' : 'Open navigation drawer'}
                aria-expanded={sidebarOpen}
                title={sidebarOpen ? 'Close menu' : 'Open menu'}
              >
                {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
              </button>

              <div
                className={styles.workspacePill}
                style={{
                  color: currentZoneMeta.color,
                  background: currentZoneMeta.bgColor,
                  borderColor: currentZoneMeta.borderColor
                }}
              >
                <span>{currentZoneMeta.badgeText}</span>
              </div>
            </div>

            <div className={styles.workspaceActions}>
              {/* Theme Mode Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                className={`${styles.themeToggleBtn} ${theme === 'dark' ? styles.themeDark : styles.themeLight}`}
                title={theme === 'dark' ? 'Switch to Light Mode ☀️' : 'Switch to Dark Mode 🌙'}
                aria-label="Toggle Light/Dark Theme"
              >
                <span className={styles.themeIconWrapper}>
                  {theme === 'dark' ? (
                    <Moon size={15} className={styles.themeIcon} />
                  ) : (
                    <Sun size={15} className={styles.themeIcon} />
                  )}
                </span>
                <span className={styles.themeText}>{theme === 'dark' ? '🌙 Dark' : '☀️ Light'}</span>
              </button>

              {/* User Profile Popover */}
              <div className={styles.profilePopoverWrapper} ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setProfileDropdownOpen((prev) => !prev)}
                  className={`${styles.userAvatarBtn} ${profileDropdownOpen ? styles.userAvatarBtnActive : ''}`}
                  title={`Account Menu: ${displayName || user?.name || 'Pinniboina Jagadeesh'}`}
                  aria-expanded={profileDropdownOpen}
                >
                  <span className={styles.userInitialsText}>{userInitials}</span>
                  <span className={styles.avatarGlowRing} />
                </button>

                {profileDropdownOpen && (
                  <div className={styles.profileDropdownCard}>
                    <div className={styles.dropdownHeader}>
                      <div className={styles.dropdownAvatarLarge}>
                        {renderUserAvatar(avatar, displayName, { size: 'md' })}
                      </div>
                      <div className={styles.dropdownUserDetails}>
                        <div className={styles.dropdownFullName}>
                          {displayName || user?.name || 'Pinniboina Jagadeesh'}
                        </div>
                        <div className={styles.dropdownEmail}>
                          {user?.email || 'pinniboinajagadeesh76@gmail.com'}
                        </div>
                        <div className={styles.dropdownZoneBadge}>
                          {demographic === 'kids'
                            ? `Kids Universe • ${tagline || role || 'Space Cadet'} • Level ${level}`
                            : demographic === 'seniors'
                            ? `Senior Sanctuary • Vitality Level ${level}`
                            : `Adults Arena • Neuro-Lab Level ${level}`}
                        </div>
                      </div>
                    </div>

                    <div className={styles.dropdownDivider} />

                    <div className={styles.dropdownLinks}>
                      <Link
                        to="/profile"
                        className={styles.dropdownItem}
                        onClick={() => setProfileDropdownOpen(false)}
                      >
                        <User size={16} />
                        <span>My Profile</span>
                      </Link>

                      <Link
                        to="/settings"
                        className={styles.dropdownItem}
                        onClick={() => setProfileDropdownOpen(false)}
                      >
                        <Settings size={16} />
                        <span>Settings</span>
                      </Link>

                      <button
                        type="button"
                        className={`${styles.dropdownItem} ${styles.dropdownLogoutBtn}`}
                        onClick={handleLogout}
                      >
                        <LogOut size={16} />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>
        )}

        {/* Content Viewport */}
        <div className={`${styles.contentViewport} ${isPlayRoute ? styles.contentViewportPlay : ''}`}>
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
