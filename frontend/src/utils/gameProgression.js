import { useState, useEffect, useCallback } from 'react';

export const PROGRESS_UPDATE_EVENT = 'sparkomind-progress-updated';
export const OWNER_EMAIL = 'pinniboinajagadeesh76@gmail.com';

export const ZONE_GAMES = {
  kids: ['bot-script', 'circuit-connect', 'gravity-sling', 'color-lab'],
  adults: ['neuro-matrix', 'chrono-reflex', 'neon-sudoku', 'crown-grid'],
  seniors: ['heritage-match', 'golden-zip', 'quilt-patches', 'timber-unbolt']
};

export const ALL_GAME_IDS = [
  ...ZONE_GAMES.kids,
  ...ZONE_GAMES.adults,
  ...ZONE_GAMES.seniors
];

/**
 * Map aliases to canonical game IDs
 */
export const getCanonicalGameId = (rawId) => {
  if (!rawId) return 'bot-script';
  const id = String(rawId).toLowerCase().trim();

  switch (id) {
    case 'botscript':
    case 'bot-script':
      return 'bot-script';
    case 'circuitconnect':
    case 'circuit-connect':
      return 'circuit-connect';
    case 'gravitysling':
    case 'gravity-sling':
      return 'gravity-sling';
    case 'colorlab':
    case 'color-lab':
      return 'color-lab';
    case 'neuromatrix':
    case 'neuro-matrix':
      return 'neuro-matrix';
    case 'chronoreflex':
    case 'chrono-reflex':
      return 'chrono-reflex';
    case 'neonsudoku':
    case 'neon-sudoku':
      return 'neon-sudoku';
    case 'crowngrid':
    case 'crown-grid':
      return 'crown-grid';
    case 'heritagematch':
    case 'heritage-match':
    case 'memory-garden':
    case 'memorygarden':
      return 'heritage-match';
    case 'goldenzip':
    case 'golden-zip':
    case 'zip':
      return 'golden-zip';
    case 'quiltpatches':
    case 'quilt-patches':
    case 'patches':
      return 'quilt-patches';
    case 'timberunbolt':
    case 'timber-unbolt':
    case 'unbolt':
    case 'wood-nuts':
    case 'screw-puzzle':
      return 'timber-unbolt';
    default:
      return id;
  }
};

/**
 * Determine which zone a game belongs to ('kids', 'adults', 'seniors')
 */
export const getGameZone = (gameId) => {
  const canonical = getCanonicalGameId(gameId);
  for (const [zone, games] of Object.entries(ZONE_GAMES)) {
    if (games.includes(canonical)) return zone;
  }
  return 'kids';
};

/**
 * Retrieve the active authenticated user's normalized lowercase email.
 * Defaults to 'guest' if no user session is present.
 */
export const getActiveUserEmail = () => {
  if (typeof window === 'undefined' || !window.localStorage) return 'guest';
  try {
    const raw = localStorage.getItem('sparkomind_user') || localStorage.getItem('user');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.email) {
        return parsed.email.trim().toLowerCase();
      }
    }
  } catch (e) {
    // Ignore JSON errors
  }
  return 'guest';
};

/**
 * Current date in YYYY-MM-DD format
 */
export const getTodayISO = () => new Date().toISOString().split('T')[0];

/**
 * Generates an array of the last N consecutive ISO dates ending at today
 */
export const generateLastNDays = (n = 5, todayISO = getTodayISO()) => {
  const dates = [];
  const base = new Date(todayISO + 'T00:00:00');
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(base.getTime() - i * 24 * 60 * 60 * 1000);
    dates.push(d.toISOString().split('T')[0]);
  }
  return dates;
};

/**
 * Isolated schema per zone
 */
export const createEmptyZoneStats = (games, todayISO = getTodayISO()) => ({
  unlockedLevels: Object.fromEntries(games.map((g) => [g, 1])),
  completedLevels: {}, // { [gameId]: [1, 2, ...] }
  stars: 0,
  xp: 0,
  claimedMissions: [],
  activeDates: [todayISO]
});

/**
 * Default Fresh State for Every Newly Signed-Up User:
 * Starts strictly from zero across all 3 zones with 1 Day Streak (today only)
 */
export const createFreshAccountProgress = (todayISO = getTodayISO()) => ({
  activeDates: [todayISO], // Real YYYY-MM-DD login dates for streak
  zones: {
    kids: createEmptyZoneStats(ZONE_GAMES.kids, todayISO),
    adults: createEmptyZoneStats(ZONE_GAMES.adults, todayISO),
    seniors: createEmptyZoneStats(ZONE_GAMES.seniors, todayISO)
  }
});

/**
 * Owner Account Restored Progress:
 * Preserves Jagadeesh's 5 days of work (BotScript up to L4, ColorLab up to L2, 125 Stars, 4285 XP, 5 Day Streak)
 */
export const createOwnerRestoredProgress = (todayISO = getTodayISO()) => {
  const account = createFreshAccountProgress(todayISO);
  account.activeDates = generateLastNDays(5, todayISO);

  // Restore Kids Universe progress (5 days of genuine STEM work in Kids)
  account.zones.kids.unlockedLevels = {
    'bot-script': 4,
    'circuit-connect': 1,
    'gravity-sling': 1,
    'color-lab': 2
  };
  account.zones.kids.completedLevels = {
    'bot-script': [1, 2, 3],
    'color-lab': [1]
  };
  account.zones.kids.stars = 125;
  account.zones.kids.xp = 4285;
  account.zones.kids.claimedMissions = [];
  account.zones.kids.activeDates = generateLastNDays(5, todayISO);

  // Adults and Seniors zones remain 100% clean and isolated until played
  account.zones.adults.stars = 0;
  account.zones.adults.xp = 0;
  account.zones.adults.activeDates = [todayISO];
  account.zones.adults.completedLevels = {};
  account.zones.adults.unlockedLevels = Object.fromEntries(ZONE_GAMES.adults.map((g) => [g, 1]));

  account.zones.seniors.stars = 0;
  account.zones.seniors.xp = 0;
  account.zones.seniors.activeDates = [todayISO];
  account.zones.seniors.completedLevels = {};
  account.zones.seniors.unlockedLevels = Object.fromEntries(ZONE_GAMES.seniors.map((g) => [g, 1]));

  return account;
};

/**
 * Migration helper: Purge legacy global keys (sparkomind_unlocked_* without email,
 * sparkomind_streak, sparkomind_bonus_*, etc.) so one user's data never bleeds into another user's account.
 */
export const cleanLegacyStorage = () => {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      // Purge old global un-scoped keys
      if (
        k.startsWith('sparkomind_unlocked_') ||
        k === 'sparkomind_streak' ||
        k === 'sparkomind_bonus_xp' ||
        k === 'sparkomind_bonus_stars' ||
        k === 'sparkomind_claimed_missions' ||
        k === 'sparkomind_progress_guest' ||
        k === 'sparkomind_progress_default' ||
        k.includes('botscript_unlocked') ||
        k.includes('circuit_unlocked')
      ) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  } catch (e) {
    console.warn('Failed cleaning legacy game progression storage:', e);
  }
};

// Run legacy cleanup immediately
cleanLegacyStorage();

/**
 * Get or initialize user-scoped account progression record: sparkomind_account_<email>
 */
export const getAccountProgress = (emailParam) => {
  const email = (emailParam || getActiveUserEmail() || 'guest').trim().toLowerCase();
  const key = `sparkomind_account_${email}`;
  const todayISO = getTodayISO();

  if (typeof window === 'undefined' || !window.localStorage) {
    return email === OWNER_EMAIL ? createOwnerRestoredProgress(todayISO) : createFreshAccountProgress(todayISO);
  }

  try {
    const raw = localStorage.getItem(key);

    // If owner account and no data, or if owner's kids xp is 0, restore Jagadeesh's 5 days of work!
    if (email === OWNER_EMAIL) {
      if (!raw) {
        const ownerData = createOwnerRestoredProgress(todayISO);
        localStorage.setItem(key, JSON.stringify(ownerData));
        return ownerData;
      }
      try {
        const parsed = JSON.parse(raw);
        if (!parsed.zones || !parsed.zones.kids || parsed.zones.kids.xp === 0) {
          const ownerData = createOwnerRestoredProgress(todayISO);
          localStorage.setItem(key, JSON.stringify(ownerData));
          return ownerData;
        }
      } catch {}
    }

    if (!raw) {
      // Check if previous sparkomind_progress_<email> exists to migrate
      const legacyRaw = localStorage.getItem(`sparkomind_progress_${email}`);
      if (legacyRaw && email !== 'guest') {
        try {
          const oldData = JSON.parse(legacyRaw);
          const migrated = createFreshAccountProgress(todayISO);
          if (Array.isArray(oldData.activeDates)) migrated.activeDates = oldData.activeDates;
          if (oldData.unlockedLevels) {
            Object.entries(oldData.unlockedLevels).forEach(([gId, lvl]) => {
              const z = getGameZone(gId);
              migrated.zones[z].unlockedLevels[gId] = lvl;
            });
          }
          if (oldData.completedLevels) {
            Object.entries(oldData.completedLevels).forEach(([gId, lvls]) => {
              const z = getGameZone(gId);
              migrated.zones[z].completedLevels[gId] = lvls;
            });
          }
          migrated.zones.kids.stars = oldData.wonderStars || 0;
          migrated.zones.kids.xp = oldData.xp || 0;
          migrated.zones.kids.claimedMissions = oldData.claimedMissions || [];
          localStorage.setItem(key, JSON.stringify(migrated));
          return migrated;
        } catch {}
      }

      const fresh = createFreshAccountProgress(todayISO);
      localStorage.setItem(key, JSON.stringify(fresh));
      return fresh;
    }

    const data = JSON.parse(raw);
    let modified = false;

    // Ensure activeDates array exists and contains today
    if (!Array.isArray(data.activeDates)) {
      data.activeDates = [todayISO];
      modified = true;
    } else if (!data.activeDates.includes(todayISO)) {
      data.activeDates.push(todayISO);
      modified = true;
    }

    // Ensure all 3 zones exist
    if (!data.zones || typeof data.zones !== 'object') {
      data.zones = createFreshAccountProgress(todayISO).zones;
      modified = true;
    }

    ['kids', 'adults', 'seniors'].forEach((z) => {
      if (!data.zones[z] || typeof data.zones[z] !== 'object') {
        data.zones[z] = createEmptyZoneStats(ZONE_GAMES[z]);
        modified = true;
      }
      const zoneObj = data.zones[z];
      if (!zoneObj.unlockedLevels || typeof zoneObj.unlockedLevels !== 'object') {
        zoneObj.unlockedLevels = {};
        modified = true;
      }
      ZONE_GAMES[z].forEach((gId) => {
        const lvl = parseInt(zoneObj.unlockedLevels[gId], 10);
        if (isNaN(lvl) || lvl < 1) {
          zoneObj.unlockedLevels[gId] = 1;
          modified = true;
        }
      });
      if (!zoneObj.completedLevels || typeof zoneObj.completedLevels !== 'object') {
        zoneObj.completedLevels = {};
        modified = true;
      }
      if (typeof zoneObj.stars !== 'number' || isNaN(zoneObj.stars) || zoneObj.stars < 0) {
        zoneObj.stars = 0;
        modified = true;
      }
      if (typeof zoneObj.xp !== 'number' || isNaN(zoneObj.xp) || zoneObj.xp < 0) {
        zoneObj.xp = 0;
        modified = true;
      }
      if (!Array.isArray(zoneObj.claimedMissions)) {
        zoneObj.claimedMissions = [];
        modified = true;
      } else {
        const cleaned = zoneObj.claimedMissions.filter((id) => !String(id).startsWith('quest-'));
        if (cleaned.length !== zoneObj.claimedMissions.length) {
          zoneObj.claimedMissions = cleaned;
          modified = true;
        }
      }
      if (!Array.isArray(zoneObj.activeDates)) {
        zoneObj.activeDates = [todayISO];
        modified = true;
      }
    });

    if (modified) {
      localStorage.setItem(key, JSON.stringify(data));
    }
    return data;
  } catch (e) {
    console.warn(`Failed reading account progression for ${email}:`, e);
    return email === OWNER_EMAIL ? createOwnerRestoredProgress(todayISO) : createFreshAccountProgress(todayISO);
  }
};

/**
 * Save user-scoped account progression record
 */
export const saveAccountProgress = (accountData, emailParam) => {
  if (typeof window === 'undefined' || !window.localStorage) return;
  const email = (emailParam || getActiveUserEmail() || 'guest').trim().toLowerCase();
  const key = `sparkomind_account_${email}`;
  try {
    localStorage.setItem(key, JSON.stringify(accountData));
    window.dispatchEvent(
      new CustomEvent(PROGRESS_UPDATE_EVENT, {
        detail: { email, progress: accountData }
      })
    );
  } catch (e) {
    console.warn(`Failed saving account progress for ${email}:`, e);
  }
};

// Aliases for backwards compatibility with previous imports
export const getUserProgress = getAccountProgress;
export const saveUserProgress = saveAccountProgress;
export const createFreshUserProgress = createFreshAccountProgress;

/**
 * Read highest unlocked level for a game (1-5) scoped to active user and that game's zone. Defaults to 1.
 */
export const getUnlockedLevel = (gameId, emailParam) => {
  const canonical = getCanonicalGameId(gameId);
  const zone = getGameZone(canonical);
  const account = getAccountProgress(emailParam);
  const zoneData = account.zones && account.zones[zone];
  const lvl = zoneData && zoneData.unlockedLevels ? zoneData.unlockedLevels[canonical] : 1;
  const parsed = parseInt(lvl, 10);
  if (isNaN(parsed) || parsed < 1) return 1;
  return Math.min(5, Math.max(1, parsed));
};

/**
 * Unlock a specific level for a game if higher than current unlocked level in that game's zone.
 */
export const unlockLevel = (gameId, levelToUnlock, emailParam) => {
  const email = (emailParam || getActiveUserEmail() || 'guest').trim().toLowerCase();
  const canonical = getCanonicalGameId(gameId);
  const zone = getGameZone(canonical);
  const account = getAccountProgress(email);
  const zoneData = account.zones[zone];
  const current = (zoneData.unlockedLevels && zoneData.unlockedLevels[canonical]) || 1;
  const target = Math.min(5, Math.max(1, parseInt(levelToUnlock, 10) || 1));
  const nextUnlocked = Math.max(current, target);

  zoneData.unlockedLevels[canonical] = nextUnlocked;
  saveAccountProgress(account, email);
  return nextUnlocked;
};

/**
 * When the player completes Level N, unlock Level N + 1, record completion, and award rewards
 * strictly to that game's specific zone (Kids, Adults, or Seniors).
 */
export const completeLevel = (gameId, completedLevel, emailParam) => {
  const email = (emailParam || getActiveUserEmail() || 'guest').trim().toLowerCase();
  const canonical = getCanonicalGameId(gameId);
  const zone = getGameZone(canonical);
  const account = getAccountProgress(email);
  const zoneData = account.zones[zone];
  const lvl = parseInt(completedLevel, 10) || 1;
  const nextUnlockedTarget = Math.min(5, lvl + 1);

  // Update unlocked level for this zone
  const currentUnlocked = (zoneData.unlockedLevels && zoneData.unlockedLevels[canonical]) || 1;
  const nextUnlocked = Math.max(currentUnlocked, nextUnlockedTarget);
  zoneData.unlockedLevels[canonical] = nextUnlocked;

  // Record completion and award rewards if newly cleared
  if (!zoneData.completedLevels) zoneData.completedLevels = {};
  const completedList = Array.isArray(zoneData.completedLevels[canonical])
    ? zoneData.completedLevels[canonical]
    : [];

  if (!completedList.includes(lvl)) {
    zoneData.completedLevels[canonical] = [...completedList, lvl];
    zoneData.stars = (zoneData.stars || 0) + 3;
    zoneData.xp = (zoneData.xp || 0) + 100;
  }

  // Update active dates for streak calculation
  const todayISO = getTodayISO();
  if (!Array.isArray(zoneData.activeDates)) {
    zoneData.activeDates = [todayISO];
  } else if (!zoneData.activeDates.includes(todayISO)) {
    zoneData.activeDates.push(todayISO);
  }

  if (!Array.isArray(account.activeDates)) {
    account.activeDates = [todayISO];
  } else if (!account.activeDates.includes(todayISO)) {
    account.activeDates.push(todayISO);
  }

  saveAccountProgress(account, email);
  return nextUnlocked;
};

export const unlockNextLevel = completeLevel;

/**
 * Record daily activity date strictly inside the active zone
 */
export const recordZoneActivity = (zoneParam, emailParam) => {
  if (typeof window === 'undefined' || !window.localStorage) return;
  const email = (emailParam || getActiveUserEmail() || 'guest').trim().toLowerCase();
  const zone = zoneParam || 'kids';
  const account = getAccountProgress(email);
  if (!account.zones || !account.zones[zone]) return;
  const todayISO = getTodayISO();
  const zoneData = account.zones[zone];
  let modified = false;

  if (!Array.isArray(zoneData.activeDates)) {
    zoneData.activeDates = [todayISO];
    modified = true;
  } else if (!zoneData.activeDates.includes(todayISO)) {
    zoneData.activeDates.push(todayISO);
    modified = true;
  }

  if (modified) {
    saveAccountProgress(account, email);
  }
};

/**
 * Check if a specific level is currently unlocked for a game.
 */
export const isLevelUnlocked = (gameId, level, emailParam) => {
  const unlocked = getUnlockedLevel(gameId, emailParam);
  return (parseInt(level, 10) || 1) <= unlocked;
};

/**
 * Reset all progression across all games back to Level 1 for the user.
 */
export const resetAllProgress = (emailParam) => {
  const email = (emailParam || getActiveUserEmail() || 'guest').trim().toLowerCase();
  cleanLegacyStorage();
  const fresh = email === OWNER_EMAIL ? createOwnerRestoredProgress() : createFreshAccountProgress();
  saveAccountProgress(fresh, email);
};

export const resetGameProgression = (gameId, emailParam) => {
  const email = (emailParam || getActiveUserEmail() || 'guest').trim().toLowerCase();
  const canonical = getCanonicalGameId(gameId);
  const zone = getGameZone(canonical);
  const account = getAccountProgress(email);
  const zoneData = account.zones[zone];
  if (!zoneData.unlockedLevels) zoneData.unlockedLevels = {};
  zoneData.unlockedLevels[canonical] = 1;
  if (zoneData.completedLevels && zoneData.completedLevels[canonical]) {
    delete zoneData.completedLevels[canonical];
  }
  saveAccountProgress(account, email);
};

/**
 * Calculate genuine day streak from an array of ISO date strings (YYYY-MM-DD).
 */
export const calculateStreakFromDates = (activeDates = []) => {
  if (!Array.isArray(activeDates) || activeDates.length === 0) return 1;

  const uniqueSorted = Array.from(new Set(activeDates))
    .sort()
    .reverse(); // Most recent first

  const todayStr = getTodayISO();
  const today = new Date(todayStr + 'T00:00:00');

  const mostRecent = uniqueSorted[0];
  const mostRecentDate = new Date(mostRecent + 'T00:00:00');
  const diffDaysFromToday = Math.round((today - mostRecentDate) / (1000 * 60 * 60 * 24));

  // If last active date was more than 1 day ago, streak is 1 (active today)
  if (diffDaysFromToday > 1) {
    return 1;
  }

  let streak = 0;
  let expectedDate = mostRecentDate;

  for (const dateStr of uniqueSorted) {
    const curDate = new Date(dateStr + 'T00:00:00');
    const diff = Math.round((expectedDate - curDate) / (1000 * 60 * 60 * 24));
    if (diff === 0) {
      streak++;
      expectedDate = new Date(expectedDate.getTime() - 24 * 60 * 60 * 1000);
    } else {
      break;
    }
  }

  return Math.max(1, streak);
};

/**
 * Reactive React hook for reading and updating game progression for a game.
 */
export const useGameProgression = (gameId) => {
  const canonical = getCanonicalGameId(gameId);
  const [unlockedLevel, setUnlockedLevel] = useState(() => getUnlockedLevel(canonical));

  useEffect(() => {
    setUnlockedLevel(getUnlockedLevel(canonical));

    const handleUpdate = () => {
      setUnlockedLevel(getUnlockedLevel(canonical));
    };

    window.addEventListener(PROGRESS_UPDATE_EVENT, handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener(PROGRESS_UPDATE_EVENT, handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [canonical]);

  const handleComplete = useCallback(
    (levelNum) => {
      return completeLevel(canonical, levelNum);
    },
    [canonical]
  );

  const handleUnlock = useCallback(
    (targetLvl) => {
      return unlockLevel(canonical, targetLvl);
    },
    [canonical]
  );

  const checkUnlocked = useCallback(
    (lvl) => {
      return (parseInt(lvl, 10) || 1) <= unlockedLevel;
    },
    [unlockedLevel]
  );

  return {
    unlockedLevel,
    completeLevel: handleComplete,
    unlockLevel: handleUnlock,
    unlockNextLevel: handleComplete,
    isLevelUnlocked: checkUnlocked
  };
};

/**
 * Reactive React hook for observing progression across an entire zone of games.
 */
export const useZoneProgression = (gameIds = ALL_GAME_IDS) => {
  const ids = Array.isArray(gameIds) && gameIds.length > 0 ? gameIds : ALL_GAME_IDS;

  const getMap = useCallback(() => {
    const map = {};
    ids.forEach((id) => {
      const canonical = getCanonicalGameId(id);
      const lvl = getUnlockedLevel(canonical);
      map[canonical] = lvl;
      map[id] = lvl;
    });
    return map;
  }, [ids]);

  const [progressMap, setProgressMap] = useState(getMap);

  useEffect(() => {
    setProgressMap(getMap());

    const handleUpdate = () => {
      setProgressMap(getMap());
    };

    window.addEventListener(PROGRESS_UPDATE_EVENT, handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener(PROGRESS_UPDATE_EVENT, handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [getMap]);

  const isUnlocked = useCallback(
    (gameId, level) => {
      const canonical = getCanonicalGameId(gameId);
      const unlocked = progressMap[canonical] || 1;
      return (parseInt(level, 10) || 1) <= unlocked;
    },
    [progressMap]
  );

  return {
    progressMap,
    isUnlocked
  };
};

// Automatically seed Jagadeesh's account if active or on demand
try {
  const activeEmail = getActiveUserEmail();
  if (activeEmail === OWNER_EMAIL) {
    getAccountProgress(OWNER_EMAIL);
  }
} catch {}

export default {
  ALL_GAME_IDS,
  ZONE_GAMES,
  OWNER_EMAIL,
  PROGRESS_UPDATE_EVENT,
  getCanonicalGameId,
  getGameZone,
  getActiveUserEmail,
  getTodayISO,
  generateLastNDays,
  createEmptyZoneStats,
  createFreshAccountProgress,
  createOwnerRestoredProgress,
  cleanLegacyStorage,
  getAccountProgress,
  saveAccountProgress,
  getUserProgress,
  saveUserProgress,
  createFreshUserProgress,
  getUnlockedLevel,
  unlockLevel,
  completeLevel,
  unlockNextLevel,
  isLevelUnlocked,
  resetAllProgress,
  resetGameProgression,
  calculateStreakFromDates,
  useGameProgression,
  useZoneProgression
};
