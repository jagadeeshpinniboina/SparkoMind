import { useState, useEffect, useCallback } from 'react';
import { formatPersonName } from './avatar.js';
import {
  ALL_GAME_IDS,
  ZONE_GAMES,
  OWNER_EMAIL,
  PROGRESS_UPDATE_EVENT,
  getUnlockedLevel,
  getCanonicalGameId,
  getGameZone,
  resetAllProgress,
  getActiveUserEmail,
  getAccountProgress,
  saveAccountProgress,
  createFreshAccountProgress,
  createOwnerRestoredProgress,
  cleanLegacyStorage,
  calculateStreakFromDates,
  getTodayISO
} from './gameProgression.js';
import {
  ZONE_MISSIONS,
  getZoneMissionsWithProgress,
  claimZoneMission,
  QUESTS_UPDATE_EVENT
} from './zoneMissions.js';

export const USER_PROFILE_UPDATE_EVENT = 'sparkomind-profile-updated';
export { QUESTS_UPDATE_EVENT };
export const SETTINGS_UPDATE_EVENT = 'sparkomind-settings-updated';

export const KIDS_GAME_META = [
  {
    id: 'bot-script',
    title: 'BotScript',
    icon: '🤖',
    category: 'Robotics & AI',
    primaryColor: '#38BDF8',
    secondaryColor: '#6366F1',
    gradient: 'linear-gradient(135deg, rgba(56, 189, 248, 0.25) 0%, rgba(99, 102, 241, 0.2) 100%)',
    borderColor: 'rgba(56, 189, 248, 0.45)',
    glowColor: 'rgba(56, 189, 248, 0.35)',
    actionLabel: 'Launch Mission'
  },
  {
    id: 'circuit-connect',
    title: 'Circuit Connect',
    icon: '⚡',
    category: 'Logic & Engineering',
    primaryColor: '#F59E0B',
    secondaryColor: '#FBBF24',
    gradient: 'linear-gradient(135deg, rgba(245, 158, 11, 0.25) 0%, rgba(251, 191, 36, 0.2) 100%)',
    borderColor: 'rgba(245, 158, 11, 0.45)',
    glowColor: 'rgba(245, 158, 11, 0.35)',
    actionLabel: 'Connect Power'
  },
  {
    id: 'gravity-sling',
    title: 'Gravity Sling',
    icon: '🪐',
    category: 'Space & Physics',
    primaryColor: '#A855F7',
    secondaryColor: '#EC4899',
    gradient: 'linear-gradient(135deg, rgba(168, 85, 247, 0.25) 0%, rgba(236, 72, 153, 0.2) 100%)',
    borderColor: 'rgba(168, 85, 247, 0.45)',
    glowColor: 'rgba(168, 85, 247, 0.35)',
    actionLabel: 'Launch Orbit'
  },
  {
    id: 'color-lab',
    title: 'Color Lab',
    icon: '🧪',
    category: 'Creativity & Science',
    primaryColor: '#10B981',
    secondaryColor: '#06B6D4',
    gradient: 'linear-gradient(135deg, rgba(16, 185, 129, 0.25) 0%, rgba(6, 182, 212, 0.2) 100%)',
    borderColor: 'rgba(16, 185, 129, 0.45)',
    glowColor: 'rgba(16, 185, 129, 0.35)',
    actionLabel: 'Synthesize Light'
  }
];

export const ADULTS_GAME_META = [
  { id: 'neuro-matrix', title: 'NeuroMatrix', icon: '🧠', category: 'Memory & Recall' },
  { id: 'chrono-reflex', title: 'ChronoReflex', icon: '⚡', category: 'Reaction & Velocity' },
  { id: 'neon-sudoku', title: 'Neon Sudoku', icon: '🔢', category: 'Deductive Logic' },
  { id: 'crown-grid', title: 'CrownGrid', icon: '👑', category: 'Spatial Strategy' }
];

export const SENIORS_GAME_META = [
  { id: 'heritage-match', title: 'Heritage Match', icon: '🪔', category: 'Cultural Memory' },
  { id: 'golden-zip', title: 'GoldenZip', icon: '🌾', category: 'Focus & Relaxation' },
  { id: 'quilt-patches', title: 'QuiltPatches', icon: '🧵', category: 'Spatial Pattern' },
  { id: 'timber-unbolt', title: 'TimberUnbolt', icon: '🔩', category: 'Dexterity & Physics' }
];

const DEFAULT_DAILY_MISSIONS = [
  {
    id: 'quest-1',
    title: 'First Launch Protocol',
    desc: 'Launch any STEM Lab and complete at least 1 mission level.',
    xpReward: 50,
    starsReward: 1,
    category: 'daily',
    gameId: 'bot-script'
  },
  {
    id: 'quest-2',
    title: 'Circuit Conduit Link',
    desc: 'Power up a conduit loop in Circuit Connect.',
    xpReward: 75,
    starsReward: 1,
    category: 'daily',
    gameId: 'circuit-connect'
  },
  {
    id: 'quest-3',
    title: 'Gravitational Slingshot',
    desc: 'Plot an orbital trajectory in Gravity Sling.',
    xpReward: 100,
    starsReward: 2,
    category: 'daily',
    gameId: 'gravity-sling'
  },
  {
    id: 'quest-4',
    title: 'Photon Wave Synthesis',
    desc: 'Synthesize a radiant light pigment in Color Lab.',
    xpReward: 60,
    starsReward: 1,
    category: 'daily',
    gameId: 'color-lab'
  },
  {
    id: 'quest-5',
    title: 'Wonder Starlight Spark',
    desc: 'Earn 3 Wonder Stars across any cognitive labs.',
    xpReward: 150,
    starsReward: 3,
    category: 'daily',
    gameId: 'all'
  }
];

export const sanitizeAvatar = (av) => {
  if (!av || typeof av !== 'string') return '🚀';
  const trimmed = av.trim();
  if (trimmed === 'spark-brain-default' || trimmed.startsWith('spark-') || trimmed.includes('default')) {
    return '🚀';
  }
  return trimmed;
};

/**
 * Determine active zone ('kids', 'adults', 'seniors')
 */
export const getActiveZone = (explicitZone) => {
  if (explicitZone && ['kids', 'adults', 'seniors'].includes(explicitZone)) {
    return explicitZone;
  }
  if (typeof window !== 'undefined') {
    const path = window.location.pathname || '';
    if (path.includes('/adults')) return 'adults';
    if (path.includes('/seniors')) return 'seniors';
    if (path.includes('/kids')) return 'kids';
    const stored = localStorage.getItem('sparkomind_active_zone');
    if (stored && ['kids', 'adults', 'seniors'].includes(stored)) return stored;
  }
  return 'kids';
};

export const getStoredUserProfile = () => {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { name: 'Cadet Leo', avatar: '🚀', tagline: 'Cosmic Explorer', role: 'Cosmic Explorer', bio: 'Space Cadet exploring cognitive STEM labs!' };
  }
  try {
    const raw = localStorage.getItem('sparkomind_user');
    const email = getActiveUserEmail();
    let emailScopedProfile = {};
    if (email && email !== 'guest') {
      try {
        const rawScoped = localStorage.getItem(`sparkomind_profile_${email}`);
        if (rawScoped) emailScopedProfile = JSON.parse(rawScoped);
      } catch {}
    }

    if (raw) {
      const parsed = JSON.parse(raw);
      const merged = { ...parsed, ...emailScopedProfile };
      const rawName = merged.name || merged.firstName || (email === OWNER_EMAIL ? 'Pinniboina Jagadeesh' : email !== 'guest' ? email.split('@')[0] : 'Cadet Leo');
      const tag = merged.tagline || merged.role || 'Cosmic Explorer';
      return {
        ...merged,
        name: formatPersonName(rawName),
        avatar: sanitizeAvatar(merged.avatar),
        tagline: tag,
        role: tag,
        bio: merged.bio || 'Space Cadet exploring cognitive STEM labs!'
      };
    }

    if (email && email !== 'guest') {
      const fallbackName = email === OWNER_EMAIL ? 'Pinniboina Jagadeesh' : email.split('@')[0];
      const tag = emailScopedProfile.tagline || emailScopedProfile.role || 'Cosmic Explorer';
      return {
        name: formatPersonName(emailScopedProfile.name || fallbackName),
        avatar: sanitizeAvatar(emailScopedProfile.avatar),
        tagline: tag,
        role: tag,
        bio: emailScopedProfile.bio || 'Space Cadet exploring cognitive STEM labs!'
      };
    }
  } catch (e) {
    console.warn('Failed reading stored user profile:', e);
  }
  return { name: 'Cadet Leo', avatar: '🚀', tagline: 'Cosmic Explorer', role: 'Cosmic Explorer', bio: 'Space Cadet exploring cognitive STEM labs!' };
};

export const saveUserProfile = (updates) => {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const current = getStoredUserProfile();
    const tag = updates.tagline || updates.role || current.tagline || 'Cosmic Explorer';
    const sanitizedUpdates = {
      ...updates,
      name: updates.name ? formatPersonName(updates.name) : current.name,
      avatar: updates.avatar ? sanitizeAvatar(updates.avatar) : current.avatar,
      tagline: tag,
      role: tag
    };
    const merged = { ...current, ...sanitizedUpdates };
    if (merged.name) merged.name = formatPersonName(merged.name);
    localStorage.setItem('sparkomind_user', JSON.stringify(merged));
    localStorage.setItem('user', JSON.stringify(merged));

    const email = getActiveUserEmail();
    if (email && email !== 'guest') {
      localStorage.setItem(`sparkomind_profile_${email}`, JSON.stringify(merged));
      try {
        const account = getAccountProgress(email);
        account.profile = merged;
        saveAccountProgress(account, email);
      } catch {}
    }

    if (merged.avatar) {
      localStorage.setItem('sparkomind_avatar', merged.avatar);
    }
    window.dispatchEvent(new CustomEvent(USER_PROFILE_UPDATE_EVENT, { detail: merged }));
  } catch (e) {
    console.warn('Failed saving user profile:', e);
  }
};

/**
 * Reads bonus stats scoped strictly to active user's zone progress store
 */
export const getStoredBonusStats = (explicitZone) => {
  const zone = getActiveZone(explicitZone);
  const account = getAccountProgress();
  const zoneData = (account.zones && account.zones[zone]) || {};
  return {
    bonusXp: zoneData.xp || 0,
    bonusStars: zoneData.stars || 0,
    claimedMissions: Array.isArray(zoneData.claimedMissions) ? zoneData.claimedMissions : []
  };
};

/**
 * Claim daily or weekly mission reward scoped strictly to active user and appropriate zone
 */
export const claimMissionReward = (missionId, xpReward = 50, starsReward = 1, explicitZone) => {
  const zone = explicitZone || getActiveZone();
  claimZoneMission(missionId, xpReward, starsReward, zone);
};

export const getStoredSettings = () => {
  const defaultSettings = {
    soundEffects: true,
    backgroundAudio: true,
    animations: true,
    highContrast: false
  };
  if (typeof window === 'undefined' || !window.localStorage) {
    return defaultSettings;
  }
  try {
    const email = getActiveUserEmail();
    const account = getAccountProgress(email);
    if (account && account.settings && typeof account.settings === 'object') {
      return { ...defaultSettings, ...account.settings };
    }
    const raw = localStorage.getItem('sparkomind_settings');
    if (raw) return { ...defaultSettings, ...JSON.parse(raw) };
  } catch (e) {
    // fallback
  }
  return defaultSettings;
};

export const saveSettings = (newSettings) => {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const current = getStoredSettings();
    const merged = { ...current, ...newSettings };
    localStorage.setItem('sparkomind_settings', JSON.stringify(merged));

    // Persist per active user account
    const email = getActiveUserEmail();
    const account = getAccountProgress(email);
    account.settings = merged;
    saveAccountProgress(account, email);

    // Dynamic High Contrast Mode application
    if (typeof document !== 'undefined') {
      if (merged.highContrast) {
        document.documentElement.setAttribute('data-contrast', 'high');
      } else {
        document.documentElement.removeAttribute('data-contrast');
      }
    }

    window.dispatchEvent(new CustomEvent(SETTINGS_UPDATE_EVENT, { detail: merged }));
  } catch (e) {
    console.warn('Failed saving settings:', e);
  }
};

/**
 * Calculates live real-time aggregate statistics strictly scoped to active user and active zone
 * Fresh users start strictly from 0 XP, 0 Stars, Level 1, 1 Day Streak, and all 12 games at L1.
 * Owner account (pinniboinajagadeesh76@gmail.com) has 5 Day Streak and Kids Zone restored.
 */
export const calculateLiveStats = (explicitZone) => {
  const email = getActiveUserEmail();
  const account = getAccountProgress(email);
  const profile = getStoredUserProfile();
  const zone = getActiveZone(explicitZone);

  const zoneData = (account.zones && account.zones[zone]) || {
    unlockedLevels: {},
    completedLevels: {},
    stars: 0,
    xp: 0,
    claimedMissions: []
  };

  // Scan unlocked levels across all 12 games
  const allLevels = {};
  ALL_GAME_IDS.forEach((id) => {
    const gZone = getGameZone(id);
    const zObj = account.zones && account.zones[gZone];
    allLevels[id] = (zObj && zObj.unlockedLevels && zObj.unlockedLevels[id]) || 1;
  });

  // Calculate activity streak from active dates
  const zoneDates = Array.isArray(zoneData.activeDates) && zoneData.activeDates.length > 0
    ? zoneData.activeDates
    : [getTodayISO()];
  const streak = calculateStreakFromDates(zoneDates);

  // Compute total stars and XP for the active zone
  const totalStars = typeof zoneData.stars === 'number' ? zoneData.stars : 0;
  const totalXp = typeof zoneData.xp === 'number' ? zoneData.xp : 0;

  // Level computation: 600 XP per level tier. 0 XP = Level 1.
  const level = 1 + Math.floor(totalXp / 600);
  const xpInCurrentLevel = totalXp % 600;
  const xpPercent = Math.min(100, Math.max(0, Math.round((xpInCurrentLevel / 600) * 100)));

  // Per-game stats for the 4 Kids Games
  const kidsZoneObj = (account.zones && account.zones.kids) || {};
  const kidsGamesStats = KIDS_GAME_META.map((meta) => {
    const unlocked = (kidsZoneObj.unlockedLevels && kidsZoneObj.unlockedLevels[meta.id]) || 1;
    const completedList = (kidsZoneObj.completedLevels && kidsZoneObj.completedLevels[meta.id]) || [];
    const cleared = Math.min(5, Array.isArray(completedList) ? completedList.length : 0);
    return {
      ...meta,
      unlockedLevel: unlocked,
      clearedLevels: cleared,
      isMaxed: cleared >= 5
    };
  });

  // Quick Resume: pick first uncompleted level in kids games
  let quickResume = kidsGamesStats.find((g) => g.unlockedLevel < 5) || kidsGamesStats[0];

  const claimedMissions = Array.isArray(zoneData.claimedMissions) ? zoneData.claimedMissions : [];

  const missionsInfo = getZoneMissionsWithProgress(zone, account, streak);

  return {
    zone,
    displayName: formatPersonName(profile.name || (email === OWNER_EMAIL ? 'Pinniboina Jagadeesh' : email !== 'guest' ? email.split('@')[0] : 'Space Cadet')),
    avatar: profile.avatar || '🚀',
    tagline: profile.tagline || profile.role || 'Cosmic Explorer',
    role: profile.role || profile.tagline || 'Cosmic Explorer',
    bio: profile.bio || '',
    streak,
    activeDates: zoneDates,
    accountActiveDates: Array.isArray(account.activeDates) ? account.activeDates : [getTodayISO()],
    totalStars,
    totalXp,
    level,
    xpInCurrentLevel,
    xpPercent,
    completedLevels: zoneData.completedLevels || {},
    allLevels,
    kidsGamesStats,
    quickResume,
    claimedMissions,
    dailyMissions: missionsInfo.daily,
    weeklyQuests: missionsInfo.weekly,
    zoneMissionsMeta: missionsInfo
  };
};

/**
 * Custom React Hook that provides live, reactive user stats across all views
 * @param {string} [requestedZone] - Optional explicit zone ('kids', 'adults', 'seniors')
 */
export const useLiveUserStats = (requestedZone) => {
  const [stats, setStats] = useState(() => calculateLiveStats(requestedZone));

  useEffect(() => {
    const handleUpdate = () => {
      setStats(calculateLiveStats(requestedZone));
    };

    window.addEventListener(PROGRESS_UPDATE_EVENT, handleUpdate);
    window.addEventListener(USER_PROFILE_UPDATE_EVENT, handleUpdate);
    window.addEventListener(QUESTS_UPDATE_EVENT, handleUpdate);
    window.addEventListener(SETTINGS_UPDATE_EVENT, handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener(PROGRESS_UPDATE_EVENT, handleUpdate);
      window.removeEventListener(USER_PROFILE_UPDATE_EVENT, handleUpdate);
      window.removeEventListener(QUESTS_UPDATE_EVENT, handleUpdate);
      window.removeEventListener(SETTINGS_UPDATE_EVENT, handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [requestedZone]);

  const claimMission = useCallback((missionId, xpReward, starsReward) => {
    claimMissionReward(missionId, xpReward, starsReward, requestedZone);
  }, [requestedZone]);

  const updateProfile = useCallback((updates) => {
    saveUserProfile(updates);
  }, []);

  const resetAll = useCallback(() => {
    resetAllProgress();
    window.dispatchEvent(new CustomEvent(PROGRESS_UPDATE_EVENT, { detail: { all: true } }));
    window.dispatchEvent(new CustomEvent(QUESTS_UPDATE_EVENT, { detail: { reset: true } }));
  }, []);

  return {
    ...stats,
    claimMission,
    updateProfile,
    resetAll
  };
};

export default {
  KIDS_GAME_META,
  ADULTS_GAME_META,
  SENIORS_GAME_META,
  getActiveZone,
  getStoredUserProfile,
  saveUserProfile,
  getStoredBonusStats,
  claimMissionReward,
  getStoredSettings,
  saveSettings,
  calculateLiveStats,
  useLiveUserStats
};
