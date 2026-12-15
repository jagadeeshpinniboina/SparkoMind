import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLiveUserStats } from '../../utils/userStats.js';
import { getInitials, formatPersonName } from '../../utils/avatar.js';
import styles from './UserProfileMenu.module.css';

export const UserProfileMenu = ({ className = '', themeVariant = 'cosmic' }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  // Read stored fallback user ONLY if session is valid and auth context has not yet initialized
  const effectiveUser = user || (() => {
    try {
      if (typeof window === 'undefined') return null;
      const tabActive = sessionStorage.getItem('sparkomind_active_session') === 'true' ||
                        sessionStorage.getItem('sparkomind_session_active') === 'true';
      const rememberMe = localStorage.getItem('sparkomind_remember_me') === 'true' ||
                         localStorage.getItem('sparkomind_remember_session') === 'true';
      if (!tabActive && !rememberMe) return null;
      const raw = localStorage.getItem('sparkomind_user') || localStorage.getItem('user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  // If no user is logged in, do not render profile menu
  if (!effectiveUser) {
    return null;
  }

  // Live user statistics (title-cased name)
  const { displayName } = useLiveUserStats();

  const fullName = formatPersonName(
    effectiveUser?.name ||
    `${effectiveUser?.firstName || ''} ${effectiveUser?.lastName || ''}`.trim() ||
    displayName ||
    effectiveUser?.email?.split('@')[0] ||
    'Learner'
  );

  const email = effectiveUser?.email || '';
  const initials = getInitials(effectiveUser || fullName);

  const isObsidian = themeVariant === 'obsidian';

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  const handleLogout = async () => {
    setOpen(false);
    if (logout) await logout();
    navigate('/');
  };

  return (
    <div className={`${styles.menuContainer} ${className}`} ref={containerRef}>
      {/* 44px Interactive Circular Avatar Badge */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`${styles.avatarBtn} ${isObsidian ? styles.avatarBtnObsidian : ''} ${open ? styles.avatarBtnActive : ''}`}
        aria-expanded={open}
        aria-label="User Profile Menu"
        title={fullName}
      >
        <span className={styles.initialsText}>{initials}</span>
        <span className={styles.glowRing} />
      </button>

      {/* Streamlined Profile Popover Dropdown Card (Full Name, Email & Sign Out Only) */}
      {open && (
        <div className={styles.profilePopover}>
          {/* 1. Header: Avatar, Full Name & Email */}
          <div className={styles.popoverHeader}>
            <div className={`${styles.popoverAvatar} ${isObsidian ? styles.popoverAvatarObsidian : ''}`}>
              {initials}
            </div>
            <div className={styles.popoverUserMeta}>
              <div className={styles.popoverFullName} title={fullName}>
                {fullName}
              </div>
              <div className={styles.popoverEmail} title={email}>
                {email}
              </div>
            </div>
          </div>

          {/* 2. Clean Horizontal Divider */}
          <div className={styles.divider} />

          {/* 3. Single Clean Sign Out Action */}
          <button
            type="button"
            onClick={handleLogout}
            className={styles.logoutBtn}
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default UserProfileMenu;
