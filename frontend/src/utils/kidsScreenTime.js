import { useState, useEffect, useCallback } from 'react';
import {
  getActiveUserEmail,
  getAccountProgress,
  saveAccountProgress,
  getTodayISO
} from './gameProgression.js';

export const SCREEN_TIME_UPDATE_EVENT = 'sparkomind-screentime-updated';
export const PRESET_LIMITS = [30, 60, 90, 120];

/**
 * Format seconds into friendly format: e.g. "45m 20s" or "1h 15m"
 */
export const formatDuration = (totalSeconds) => {
  const sec = Math.max(0, Math.floor(totalSeconds || 0));
  const hours = Math.floor(sec / 3600);
  const minutes = Math.floor((sec % 3600) / 60);
  const seconds = sec % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
};

/**
 * Format seconds into digital MM:SS (e.g. 60:00, 59:59) or HH:MM:SS if over 99 mins
 */
export const formatDigital = (totalSeconds) => {
  const sec = Math.max(0, Math.floor(totalSeconds || 0));
  const totalMinutes = Math.floor(sec / 60);
  const seconds = sec % 60;
  const mm = String(totalMinutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');

  if (totalMinutes > 99) {
    const hours = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${ss}`;
  }
  return `${mm}:${ss}`;
};

/**
 * Ensures kidsScreenTime record is cleanly initialized on user account
 */
const ensureScreenTimeStructure = (account) => {
  if (!account.kidsScreenTime || typeof account.kidsScreenTime !== 'object') {
    account.kidsScreenTime = {
      dailyLimitMinutes: 60,
      customMinutes: 60,
      history: {},
      breakCooldownUntil: null,
      parentPin: '1234'
    };
  }
  if (!account.kidsScreenTime.history || typeof account.kidsScreenTime.history !== 'object') {
    account.kidsScreenTime.history = {};
  }
  const todayISO = getTodayISO();
  if (!account.kidsScreenTime.history[todayISO]) {
    account.kidsScreenTime.history[todayISO] = {
      usedSeconds: 0,
      date: todayISO
    };
  }
  if (!account.kidsScreenTime.parentPin) {
    account.kidsScreenTime.parentPin = '1234';
  }
  return account;
};

/**
 * Reads kids screen time metrics for active user & today's date
 */
export const getKidsScreenTimeData = (emailParam) => {
  const email = (emailParam || getActiveUserEmail() || 'guest').trim().toLowerCase();
  const account = ensureScreenTimeStructure(getAccountProgress(email));
  const todayISO = getTodayISO();

  const screenTime = account.kidsScreenTime;
  const todayRecord = screenTime.history[todayISO] || { usedSeconds: 0 };
  const usedSeconds = Math.max(0, parseInt(todayRecord.usedSeconds, 10) || 0);

  const dailyLimitMinutes = Math.max(5, parseInt(screenTime.dailyLimitMinutes, 10) || 60);
  const totalLimitSeconds = dailyLimitMinutes * 60;
  const remainingSeconds = Math.max(0, totalLimitSeconds - usedSeconds);
  const isTimeExpired = remainingSeconds <= 0;

  let breakCooldownUntil = screenTime.breakCooldownUntil ? parseInt(screenTime.breakCooldownUntil, 10) : null;
  // If playtime is expired and no cooldown was registered yet, initialize default 60-minute cooldown
  if (isTimeExpired && !breakCooldownUntil) {
    breakCooldownUntil = Date.now() + 60 * 60 * 1000;
    account.kidsScreenTime.breakCooldownUntil = breakCooldownUntil;
    saveAccountProgress(account, email);
  }

  const isCooldownActive = Boolean(breakCooldownUntil && Date.now() < breakCooldownUntil);
  const cooldownRemainingSeconds = isCooldownActive
    ? Math.max(0, Math.ceil((breakCooldownUntil - Date.now()) / 1000))
    : 0;

  const isWarning30m = remainingSeconds <= 1800 && remainingSeconds > 0;
  const percentUsed = Math.min(100, Math.round((usedSeconds / Math.max(1, totalLimitSeconds)) * 100));

  return {
    todayISO,
    dailyLimitMinutes,
    customMinutes: screenTime.customMinutes || dailyLimitMinutes,
    totalLimitSeconds,
    usedSeconds,
    remainingSeconds,
    usedFormatted: formatDuration(usedSeconds),
    remainingFormatted: formatDuration(remainingSeconds),
    breakCooldownUntil,
    isCooldownActive,
    cooldownRemainingSeconds,
    cooldownFormatted: formatDigital(cooldownRemainingSeconds),
    isTimeExpired,
    isWarning30m,
    percentUsed,
    parentPin: screenTime.parentPin || '1234'
  };
};

/**
 * Sets daily playtime limit (persisted per user in sparkomind_account_<email>)
 */
export const setKidsDailyLimit = (minutes, emailParam) => {
  const email = (emailParam || getActiveUserEmail() || 'guest').trim().toLowerCase();
  const account = ensureScreenTimeStructure(getAccountProgress(email));
  const cleanMins = Math.max(5, Math.min(480, parseInt(minutes, 10) || 60));

  account.kidsScreenTime.dailyLimitMinutes = cleanMins;
  if (!PRESET_LIMITS.includes(cleanMins)) {
    account.kidsScreenTime.customMinutes = cleanMins;
  }

  // If new limit gives positive remaining time, clear cooldown
  const todayISO = getTodayISO();
  const used = account.kidsScreenTime.history[todayISO]?.usedSeconds || 0;
  if (cleanMins * 60 > used) {
    account.kidsScreenTime.breakCooldownUntil = null;
  }

  saveAccountProgress(account, email);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SCREEN_TIME_UPDATE_EVENT, { detail: getKidsScreenTimeData(email) }));
  }
};

/**
 * Increment active playtime seconds for today
 */
export const addKidsPlayTime = (seconds, emailParam) => {
  if (!seconds || seconds <= 0) return;
  const email = (emailParam || getActiveUserEmail() || 'guest').trim().toLowerCase();
  const account = ensureScreenTimeStructure(getAccountProgress(email));
  const todayISO = getTodayISO();

  const prevUsed = account.kidsScreenTime.history[todayISO]?.usedSeconds || 0;
  const newUsed = prevUsed + Math.floor(seconds);
  account.kidsScreenTime.history[todayISO].usedSeconds = newUsed;

  const totalLimitSec = (account.kidsScreenTime.dailyLimitMinutes || 60) * 60;
  if (newUsed >= totalLimitSec && !account.kidsScreenTime.breakCooldownUntil) {
    // 60-minute gentle cooldown period
    account.kidsScreenTime.breakCooldownUntil = Date.now() + 60 * 60 * 1000;
  }

  saveAccountProgress(account, email);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SCREEN_TIME_UPDATE_EVENT, { detail: getKidsScreenTimeData(email) }));
  }
};

/**
 * Add bonus playtime (e.g. +15m, +30m by parent)
 */
export const addBonusMinutes = (minutes, emailParam) => {
  const email = (emailParam || getActiveUserEmail() || 'guest').trim().toLowerCase();
  const account = ensureScreenTimeStructure(getAccountProgress(email));
  const todayISO = getTodayISO();

  const bonusSec = Math.max(1, parseInt(minutes, 10) || 15) * 60;
  const curUsed = account.kidsScreenTime.history[todayISO]?.usedSeconds || 0;

  // Reduce used seconds by bonus, or extend limit if already near 0
  if (curUsed >= bonusSec) {
    account.kidsScreenTime.history[todayISO].usedSeconds = curUsed - bonusSec;
  } else {
    account.kidsScreenTime.history[todayISO].usedSeconds = 0;
    account.kidsScreenTime.dailyLimitMinutes = (account.kidsScreenTime.dailyLimitMinutes || 60) + Math.ceil(bonusSec / 60);
  }

  account.kidsScreenTime.breakCooldownUntil = null;

  saveAccountProgress(account, email);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SCREEN_TIME_UPDATE_EVENT, { detail: getKidsScreenTimeData(email) }));
  }
};

/**
 * Reset today's screen time counter completely (for testing or parent reset)
 */
export const resetTodayScreenTime = (emailParam) => {
  const email = (emailParam || getActiveUserEmail() || 'guest').trim().toLowerCase();
  const account = ensureScreenTimeStructure(getAccountProgress(email));
  const todayISO = getTodayISO();

  if (account.kidsScreenTime.history[todayISO]) {
    account.kidsScreenTime.history[todayISO].usedSeconds = 0;
  }
  account.kidsScreenTime.breakCooldownUntil = null;

  saveAccountProgress(account, email);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SCREEN_TIME_UPDATE_EVENT, { detail: getKidsScreenTimeData(email) }));
  }
};

/**
 * Set custom break cooldown timestamp (in minutes from now, default 60m)
 */
export const triggerBreakCooldown = (cooldownMinutes = 60, emailParam) => {
  const email = (emailParam || getActiveUserEmail() || 'guest').trim().toLowerCase();
  const account = ensureScreenTimeStructure(getAccountProgress(email));
  account.kidsScreenTime.breakCooldownUntil = Date.now() + Math.max(1, cooldownMinutes) * 60 * 1000;

  saveAccountProgress(account, email);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SCREEN_TIME_UPDATE_EVENT, { detail: getKidsScreenTimeData(email) }));
  }
};

/**
 * Clear any active break cooldown
 */
export const clearBreakCooldown = (emailParam) => {
  const email = (emailParam || getActiveUserEmail() || 'guest').trim().toLowerCase();
  const account = ensureScreenTimeStructure(getAccountProgress(email));
  account.kidsScreenTime.breakCooldownUntil = null;

  saveAccountProgress(account, email);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SCREEN_TIME_UPDATE_EVENT, { detail: getKidsScreenTimeData(email) }));
  }
};

/**
 * Verify Parent PIN (default '1234')
 */
export const verifyParentPin = (enteredPin, emailParam) => {
  const email = (emailParam || getActiveUserEmail() || 'guest').trim().toLowerCase();
  const account = ensureScreenTimeStructure(getAccountProgress(email));
  const validPin = account.kidsScreenTime.parentPin || '1234';
  return String(enteredPin || '').trim() === String(validPin).trim();
};

/**
 * Custom React Hook providing live, real-time screen time state and controls
 */
export const useKidsScreenTime = () => {
  const [data, setData] = useState(() => getKidsScreenTimeData());

  useEffect(() => {
    const handleUpdate = () => {
      setData(getKidsScreenTimeData());
    };

    window.addEventListener(SCREEN_TIME_UPDATE_EVENT, handleUpdate);
    window.addEventListener('storage', handleUpdate);

    // 1-second live countdown ticker for remaining seconds & active cooldown
    const interval = setInterval(() => {
      setData(getKidsScreenTimeData());
    }, 1000);

    return () => {
      window.removeEventListener(SCREEN_TIME_UPDATE_EVENT, handleUpdate);
      window.removeEventListener('storage', handleUpdate);
      clearInterval(interval);
    };
  }, []);

  const setDailyLimit = useCallback((minutes) => {
    setKidsDailyLimit(minutes);
  }, []);

  const addPlayTime = useCallback((seconds) => {
    addKidsPlayTime(seconds);
  }, []);

  const addBonusTime = useCallback((minutes) => {
    addBonusMinutes(minutes);
  }, []);

  const resetToday = useCallback(() => {
    resetTodayScreenTime();
  }, []);

  const verifyPin = useCallback((pin) => {
    return verifyParentPin(pin);
  }, []);

  return {
    ...data,
    setDailyLimit,
    addPlayTime,
    addBonusTime,
    resetToday,
    verifyPin
  };
};

export default {
  SCREEN_TIME_UPDATE_EVENT,
  PRESET_LIMITS,
  formatDuration,
  formatDigital,
  getKidsScreenTimeData,
  setKidsDailyLimit,
  addKidsPlayTime,
  addBonusMinutes,
  resetTodayScreenTime,
  triggerBreakCooldown,
  clearBreakCooldown,
  verifyParentPin,
  useKidsScreenTime
};
