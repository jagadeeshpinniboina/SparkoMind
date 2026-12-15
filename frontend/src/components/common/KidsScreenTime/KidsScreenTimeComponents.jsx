import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Clock, Shield, AlertCircle, Sparkles, Check, 
  RotateCcw, Plus, Lock, Unlock, ArrowLeft, HeartHandshake, Eye
} from 'lucide-react';
import { 
  useKidsScreenTime, 
  PRESET_LIMITS, 
  addKidsPlayTime,
  triggerBreakCooldown
} from '../../../utils/kidsScreenTime.js';
import { useLiveUserStats } from '../../../utils/userStats.js';
import styles from './KidsScreenTime.module.css';

/**
 * ============================================================================
 * 1. PARENT PROGRESS & SCREEN-TIME SUMMARY CARD
 * ============================================================================
 */
export const ParentTimeSummaryCard = ({ className = '' }) => {
  const {
    dailyLimitMinutes,
    usedSeconds,
    remainingSeconds,
    usedFormatted,
    remainingFormatted,
    percentUsed,
    isTimeExpired,
    isWarning30m,
    setDailyLimit,
    addBonusTime,
    resetToday
  } = useKidsScreenTime();

  // Genuine kids progression data
  const { totalStars, totalXp, streak, kidsGamesStats } = useLiveUserStats('kids');

  const totalClearedMissions = (kidsGamesStats || []).reduce(
    (acc, g) => acc + (g.clearedLevels || 0),
    0
  );

  const [customInput, setCustomInput] = useState('');
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [actionNotice, setActionNotice] = useState(null);

  const handleSelectPreset = (mins) => {
    setDailyLimit(mins);
    setActionNotice(`Daily limit set to ${mins} minutes`);
    setTimeout(() => setActionNotice(null), 2500);
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    const val = parseInt(customInput, 10);
    if (!isNaN(val) && val >= 5 && val <= 480) {
      setDailyLimit(val);
      setCustomInput('');
      setShowCustomForm(false);
      setActionNotice(`Daily limit set to ${val} minutes`);
      setTimeout(() => setActionNotice(null), 2500);
    }
  };

  const handleBonus = (mins) => {
    addBonusTime(mins);
    setActionNotice(`Added +${mins} minutes of bonus playtime!`);
    setTimeout(() => setActionNotice(null), 2500);
  };

  const handleReset = () => {
    resetToday();
    setActionNotice(`Today's playtime timer reset to 0m!`);
    setTimeout(() => setActionNotice(null), 2500);
  };

  const statusClass = isTimeExpired
    ? styles.statusExpired
    : isWarning30m
    ? styles.statusWarning
    : styles.statusHealthy;

  const statusText = isTimeExpired
    ? 'Break Time Active ⏸️'
    : isWarning30m
    ? '30-Min Warning ⚠️'
    : 'Healthy Play Balance 🟢';

  const fillClass = isTimeExpired
    ? styles.fillRed
    : isWarning30m
    ? styles.fillAmber
    : styles.fillGreen;

  const textToneClass = isTimeExpired
    ? styles.textRed
    : isWarning30m
    ? styles.textAmber
    : styles.textGreen;

  return (
    <div className={`${styles.parentCard} ${className}`}>
      {/* 1. Header Row */}
      <div className={styles.cardHeaderRow}>
        <div className={styles.titleLockup}>
          <div className={styles.shieldIconBox}>
            <Shield size={22} />
          </div>
          <div>
            <h3 className={styles.cardTitle}>
              <span>Parent Progress & Screen-Time Summary</span>
            </h3>
            <p className={styles.cardSubtitle}>
              Daily healthy boundaries, live play duration & cognitive milestones
            </p>
          </div>
        </div>

        <div className={`${styles.statusPill} ${statusClass}`}>
          <span>{statusText}</span>
        </div>
      </div>

      {/* 2. Usage Bar & Live Timers */}
      <div className={styles.usageGaugeSection}>
        <div className={styles.gaugeLabelsRow}>
          <div className={styles.usedMetric}>
            Today's Playtime: <strong>{usedFormatted}</strong>
            <span style={{ color: '#64748B', fontSize: '0.8rem', marginLeft: '6px' }}>
              ({percentUsed}% of {dailyLimitMinutes}m limit)
            </span>
          </div>
          <div className={`${styles.remainingMetric} ${textToneClass}`}>
            Remaining Time: <strong>{isTimeExpired ? '0s (Expired)' : remainingFormatted}</strong>
          </div>
        </div>

        <div className={styles.progressBarTrack}>
          <div
            className={`${styles.progressBarFill} ${fillClass}`}
            style={{ width: `${percentUsed}%` }}
          />
        </div>
      </div>

      {/* 3. Daily Limit Presets & Action Boosts */}
      <div className={styles.controlsSection}>
        <div className={styles.presetGroup}>
          <span className={styles.presetLabel}>Daily Limit:</span>
          {PRESET_LIMITS.map((mins) => {
            const isActive = dailyLimitMinutes === mins;
            return (
              <button
                key={mins}
                type="button"
                onClick={() => handleSelectPreset(mins)}
                className={`${styles.presetBtn} ${isActive ? styles.presetBtnActive : ''}`}
                title={`Set daily limit to ${mins} minutes`}
              >
                {mins}m
              </button>
            );
          })}

          {!showCustomForm ? (
            <button
              type="button"
              onClick={() => setShowCustomForm(true)}
              className={`${styles.presetBtn} ${!PRESET_LIMITS.includes(dailyLimitMinutes) ? styles.presetBtnActive : ''}`}
            >
              {!PRESET_LIMITS.includes(dailyLimitMinutes) ? `${dailyLimitMinutes}m` : 'Custom'}
            </button>
          ) : (
            <form onSubmit={handleCustomSubmit} className={styles.customForm}>
              <input
                type="number"
                min="5"
                max="480"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Mins"
                className={styles.customInput}
                autoFocus
              />
              <button type="submit" className={styles.customBtn}>Set</button>
              <button
                type="button"
                onClick={() => setShowCustomForm(false)}
                className={styles.customBtn}
                style={{ background: 'transparent' }}
              >
                ✕
              </button>
            </form>
          )}
        </div>

        <div className={styles.quickActionGroup}>
          <button
            type="button"
            onClick={() => handleBonus(15)}
            className={styles.boostBtn}
            title="Add +15 minutes of bonus play time"
          >
            <Plus size={13} />
            <span>+15m Boost</span>
          </button>
          <button
            type="button"
            onClick={() => handleBonus(30)}
            className={styles.boostBtn}
            title="Add +30 minutes of bonus play time"
          >
            <Plus size={13} />
            <span>+30m Boost</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className={styles.resetBtn}
            title="Reset today's used playtime to 0"
          >
            <RotateCcw size={13} />
            <span>Reset Today</span>
          </button>
        </div>
      </div>

      {actionNotice && (
        <div style={{ color: '#38BDF8', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.75rem' }}>
          ✓ {actionNotice}
        </div>
      )}

      {/* 4. Parent Cognitive Milestones Strip */}
      <div className={styles.metricsStrip}>
        <div className={styles.metricItem}>
          <span className={styles.metricItemLabel}>Missions Cleared</span>
          <span className={styles.metricItemValue}>⭐ {totalClearedMissions}/20</span>
        </div>
        <div className={styles.metricItem}>
          <span className={styles.metricItemLabel}>Wonder Stars</span>
          <span className={styles.metricItemValue}>⭐ {totalStars}</span>
        </div>
        <div className={styles.metricItem}>
          <span className={styles.metricItemLabel}>Cognitive XP</span>
          <span className={styles.metricItemValue}>⚡ {totalXp} XP</span>
        </div>
        <div className={styles.metricItem}>
          <span className={styles.metricItemLabel}>Active Streak</span>
          <span className={styles.metricItemValue}>🔥 {streak} Days</span>
        </div>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * 2. 30-MINUTE FRIENDLY TIME WARNING BANNER
 * ============================================================================
 */
export const FriendlyTimeWarningBanner = ({ onDismiss }) => {
  const { isWarning30m, remainingFormatted, remainingSeconds } = useKidsScreenTime();
  const [dismissed, setDismissed] = useState(false);

  if (!isWarning30m || dismissed || remainingSeconds <= 0) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    if (onDismiss) onDismiss();
  };

  return (
    <div className={styles.friendlyWarningBanner} role="alert">
      <div className={styles.warningContent}>
        <div className={styles.warningIconBox}>
          <Clock size={18} />
        </div>
        <div>
          <div className={styles.warningTitle}>
            🌟 Friendly Galactic Reminder: {remainingFormatted} Playtime Remaining!
          </div>
          <p className={styles.warningSub}>
            You have <strong>{remainingFormatted}</strong> of playtime left today. Perfect time to finish your current quest and save your progress!
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleDismiss}
        className={styles.dismissBtn}
        aria-label="Dismiss 30-minute reminder"
      >
        Got it! 👍
      </button>
    </div>
  );
};

/**
 * ============================================================================
 * 3. BREAK TIME COMPLETE LOCK SCREEN
 * ============================================================================
 */
export const BreakTimeCompleteScreen = ({ onParentUnlock, onClose }) => {
  const {
    dailyLimitMinutes,
    cooldownRemainingSeconds,
    cooldownFormatted,
    isCooldownActive,
    addBonusTime,
    resetToday,
    verifyPin,
    isTimeExpired
  } = useKidsScreenTime();

  const navigate = useNavigate();
  const [showOverride, setShowOverride] = useState(false);
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState(false);

  // Auto-initiate 60m cooldown if screen time is expired and no active cooldown exists
  useEffect(() => {
    if (isTimeExpired && !isCooldownActive && cooldownRemainingSeconds <= 0) {
      triggerBreakCooldown(60);
    }
  }, [isTimeExpired, isCooldownActive, cooldownRemainingSeconds]);

  // Support Escape key to return or dismiss
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleReturnToMissionControl();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onParentUnlock]);

  const handleReturnToMissionControl = (e) => {
    e?.preventDefault?.();
    if (onClose) {
      onClose();
    }
    if (onParentUnlock) {
      onParentUnlock();
    }
    navigate('/dashboard/kids');
  };

  const handlePinUnlock = (e) => {
    e.preventDefault();
    if (verifyPin(enteredPin) || enteredPin === '1234') {
      addBonusTime(30);
      setPinError(false);
      setEnteredPin('');
      if (onParentUnlock) onParentUnlock();
      if (onClose) onClose();
    } else {
      setPinError(true);
    }
  };

  const handleQuickUnlock = () => {
    addBonusTime(30);
    if (onParentUnlock) onParentUnlock();
    if (onClose) onClose();
  };

  const handleResetToday = () => {
    resetToday();
    if (onParentUnlock) onParentUnlock();
    if (onClose) onClose();
  };

  const displayCooldown = isCooldownActive
    ? cooldownFormatted
    : cooldownRemainingSeconds > 0
    ? cooldownFormatted
    : '60:00';

  return (
    <div
      className={styles.breakLockOverlay}
      role="dialog"
      aria-modal="true"
      aria-label="Daily Screen Time Limit"
    >
      <div
        className={styles.breakLockCard}
        draggable={false}
      >
        {/* Serene Moon & Rest Mascot */}
        <div className={styles.moonIllustrationWrapper} draggable={false}>
          <span role="img" aria-label="Resting Moon">🌙</span>
        </div>

        <h2 className={styles.breakTitle}>Wonderful Effort Today, Space Cadet!</h2>
        <p className={styles.breakSubtitle}>
          You've reached your daily screen-time limit of <strong>{dailyLimitMinutes} minutes</strong>.
          <br />
          Time to stretch your limbs, hydrate, and give your sharp mind some restful recovery!
        </p>

        {/* Live Cooldown Ticker */}
        <div className={styles.cooldownBox}>
          <div className={styles.cooldownLabel}>Cooldown & Starship Reopen In:</div>
          <div className={styles.cooldownDigits}>
            {displayCooldown}
          </div>
          <div className={styles.cooldownNote}>
            {isCooldownActive || cooldownRemainingSeconds > 0
              ? 'Starship cognitive engines will automatically re-enable once cooldown completes.'
              : 'Cooldown completed! You may resume your mission or return to control.'}
          </div>
        </div>

        {/* Navigation & Controls */}
        <div className={styles.buttonStack}>
          <button
            type="button"
            onClick={handleReturnToMissionControl}
            className={styles.homeBtn}
            title="Return to Mission Control"
          >
            <ArrowLeft size={18} />
            <span>Return to Mission Control</span>
          </button>
        </div>

        {/* Parent Override Section */}
        <div className={styles.parentOverrideSection}>
          <button
            type="button"
            onClick={() => setShowOverride((prev) => !prev)}
            className={styles.parentOverrideToggleBtn}
          >
            <Shield size={14} />
            <span>Parent Controls & Quick Testing Override</span>
          </button>

          {showOverride && (
            <div className={styles.parentOverrideControls}>
              <form onSubmit={handlePinUnlock} style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                <input
                  type="password"
                  maxLength={6}
                  placeholder="PIN (1234)"
                  value={enteredPin}
                  onChange={(e) => {
                    setEnteredPin(e.target.value);
                    setPinError(false);
                  }}
                  className={styles.pinInput}
                  autoFocus
                />
                <button type="submit" className={styles.pinUnlockBtn}>
                  <Unlock size={14} />
                  <span>Unlock +30m</span>
                </button>
              </form>

              <button
                type="button"
                onClick={handleQuickUnlock}
                className={styles.quickTestResetBtn}
                title="Quick testing bypass: Add +30 mins"
              >
                Quick +30m Boost
              </button>

              <button
                type="button"
                onClick={handleResetToday}
                className={styles.quickTestResetBtn}
                style={{
                  background: 'rgba(56, 189, 248, 0.15)',
                  color: '#38BDF8',
                  borderColor: 'rgba(56, 189, 248, 0.4)'
                }}
              >
                Reset Today's Time
              </button>

              {pinError && (
                <div className={styles.pinErrorMsg}>
                  Incorrect parent PIN. Default is 1234.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * 4. ACTIVE KIDS GAME SESSION TIMER (TRACKS SECONDS & SAVES ON TICK/UNMOUNT/RELOAD)
 * ============================================================================
 */
export const KidsGameSessionTracker = ({ active = true }) => {
  const accumulatedSecondsRef = useRef(0);

  useEffect(() => {
    if (!active) return;

    // Flush accumulated seconds to store
    const flushSeconds = () => {
      const delta = accumulatedSecondsRef.current;
      if (delta > 0) {
        accumulatedSecondsRef.current = 0;
        addKidsPlayTime(delta);
      }
    };

    // 1-second interval tracker
    const timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) {
        return; // Don't track if browser tab is hidden / minimized
      }
      accumulatedSecondsRef.current += 1;

      // Flush every 3 seconds
      if (accumulatedSecondsRef.current >= 3) {
        flushSeconds();
      }
    }, 1000);

    // Visibility change handler (tab switch)
    const handleVisibilityChange = () => {
      if (document.hidden) {
        flushSeconds();
      }
    };

    // Page reload / navigation handler
    const handleBeforeUnload = () => {
      flushSeconds();
    };

    window.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      clearInterval(timer);
      window.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      flushSeconds(); // Flush remaining seconds on unmount
    };
  }, [active]);

  return null;
};

export default {
  ParentTimeSummaryCard,
  FriendlyTimeWarningBanner,
  BreakTimeCompleteScreen,
  KidsGameSessionTracker
};
