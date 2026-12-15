import React, { useState, useEffect, useMemo } from 'react';
import { 
  TrendingUp, Award, Target, Flame, CheckCircle2, 
  Sparkles, Zap, Brain, Layers, BarChart3, ChevronRight,
  Play, Star, Rocket, HeartHandshake
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { 
  KIDS_GAME_META, 
  ADULTS_GAME_META, 
  SENIORS_GAME_META,
  getStoredUserProfile,
  getActiveZone,
  useLiveUserStats
} from '../../utils/userStats.js';
import { 
  getAccountProgress, 
  calculateStreakFromDates, 
  PROGRESS_UPDATE_EVENT 
} from '../../utils/gameProgression.js';
import styles from './ProgressPage.module.css';

const ZONE_METAS = {
  kids: {
    title: 'Kids Universe',
    badgeLabel: '🚀 KIDS UNIVERSE (4 LABS)',
    badgeColor: '#F59E0B',
    badgeBg: 'rgba(245, 158, 11, 0.12)',
    badgeBorder: 'rgba(245, 158, 11, 0.35)',
    games: KIDS_GAME_META
  },
  adults: {
    title: 'Adults Neuro-Lab',
    badgeLabel: '⚡ ADULTS NEURO-LAB (4 ENGINES)',
    badgeColor: '#06B6D4',
    badgeBg: 'rgba(6, 182, 212, 0.12)',
    badgeBorder: 'rgba(6, 182, 212, 0.35)',
    games: ADULTS_GAME_META
  },
  seniors: {
    title: 'Senior Sanctuary',
    badgeLabel: '🌿 SENIOR SANCTUARY (4 ENGINES)',
    badgeColor: '#10B981',
    badgeBg: 'rgba(16, 185, 129, 0.12)',
    badgeBorder: 'rgba(16, 185, 129, 0.35)',
    games: SENIORS_GAME_META
  }
};

export const ProgressPage = () => {
  // Determine active zone strictly
  const activeZone = getActiveZone();
  const zoneMeta = ZONE_METAS[activeZone] || ZONE_METAS.kids;

  const [account, setAccount] = useState(() => getAccountProgress());
  const [profile, setProfile] = useState(() => getStoredUserProfile());

  // Listen to live progression updates
  useEffect(() => {
    const handleUpdate = () => {
      setAccount(getAccountProgress());
      setProfile(getStoredUserProfile());
    };

    window.addEventListener(PROGRESS_UPDATE_EVENT, handleUpdate);
    window.addEventListener('sparkomind-profile-updated', handleUpdate);
    window.addEventListener('sparkomind-quests-updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener(PROGRESS_UPDATE_EVENT, handleUpdate);
      window.removeEventListener('sparkomind-profile-updated', handleUpdate);
      window.removeEventListener('sparkomind-quests-updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  const displayName = profile.name || 'Explorer';
  const avatar = profile.avatar || '🚀';

  const currentMetaList = zoneMeta.games;
  const activeZoneData = account?.zones?.[activeZone] || {
    unlockedLevels: {},
    completedLevels: {},
    stars: 0,
    xp: 0,
    claimedMissions: []
  };

  // Compute per-game stats for this active zone strictly from genuine completions
  const gameStats = useMemo(() => {
    return currentMetaList.map((game) => {
      const completedList = Array.isArray(activeZoneData.completedLevels?.[game.id])
        ? activeZoneData.completedLevels[game.id]
        : [];

      // ZERO FAKE PROGRESS: Cleared levels ONLY count levels genuinely completed
      const clearedLevels = Math.min(5, Math.max(0, completedList.length));

      // Unlocked level: L1 initially; unlocks L2 after L1 cleared, L3 after L2, etc. (clamped 1..5)
      const rawUnlocked = activeZoneData.unlockedLevels?.[game.id];
      const unlockedLevel = Math.min(5, Math.max(1, typeof rawUnlocked === 'number' ? rawUnlocked : (clearedLevels + 1)));

      const percent = Math.round((clearedLevels / 5) * 100);

      return {
        ...game,
        completedList,
        clearedLevels,
        unlockedLevel,
        percent
      };
    });
  }, [currentMetaList, activeZoneData]);

  // Active Zone Summary Metrics (20 total levels across 4 games per zone)
  const zoneClearedLevels = gameStats.reduce((sum, g) => sum + g.clearedLevels, 0);
  const zoneMasteryPercent = Math.round((zoneClearedLevels / 20) * 100);
  const zoneStars = activeZoneData.stars || 0;
  const zoneXp = activeZoneData.xp || 0;
  const zoneRankLevel = Math.floor(zoneXp / 600) + 1;
  const streak = calculateStreakFromDates(account?.activeDates);
  const activeZoneTitle = zoneMeta.title;

  return (
    <div className={styles.container}>
      {/* Header Banner */}
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.pageTitle}>
            <TrendingUp size={28} className={styles.titleIcon} style={{ color: zoneMeta.badgeColor }} />
            <span>My Cognitive Progress & Analytics</span>
          </h1>
          <p className={styles.pageSubtitle}>
            Live synchronization of your level completion gauges, Wonder Stars, and cognitive velocity.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          {/* Locked Active Zone Badge Pill */}
          <div
            style={{
              padding: '0.45rem 1.15rem',
              borderRadius: '9999px',
              fontSize: '0.8rem',
              fontWeight: 800,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              color: zoneMeta.badgeColor,
              background: zoneMeta.badgeBg,
              border: `1px solid ${zoneMeta.badgeBorder}`
            }}
          >
            {zoneMeta.badgeLabel}
          </div>

          <div className={styles.userBadgePill}>
            <span className={styles.userAvatar}>{avatar}</span>
            <div>
              <div className={styles.userName}>{displayName}</div>
              <div className={styles.userRank}>Level {zoneRankLevel} Explorer</div>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Metric Cards */}
      <div className={styles.summaryGrid}>
        {/* Active Zone Circular Progress Gauge */}
        <div className={styles.metricCard}>
          <div className={styles.gaugeWrapper}>
            <svg width="130" height="130" viewBox="0 0 130 130">
              <circle
                cx="65"
                cy="65"
                r="52"
                fill="none"
                stroke="rgba(255, 255, 255, 0.08)"
                strokeWidth="12"
              />
              <circle
                cx="65"
                cy="65"
                r="52"
                fill="none"
                stroke="url(#progressGaugeGradient)"
                strokeWidth="12"
                strokeDasharray="326.72"
                strokeDashoffset={326.72 - (326.72 * zoneMasteryPercent) / 100}
                strokeLinecap="round"
                transform="rotate(-90 65 65)"
                style={{ transition: 'stroke-dashoffset 0.8s ease' }}
              />
              <defs>
                <linearGradient id="progressGaugeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#38BDF8" />
                  <stop offset="50%" stopColor="#818CF8" />
                  <stop offset="100%" stopColor="#F59E0B" />
                </linearGradient>
              </defs>
            </svg>
            <div className={styles.gaugeText}>
              <span className={styles.gaugeNumber}>{zoneMasteryPercent}%</span>
              <span className={styles.gaugeSub}>{activeZone}</span>
            </div>
          </div>
          <div className={styles.gaugeMeta}>
            <div className={styles.gaugeTitle}>{activeZoneTitle} Mastery</div>
            <div className={styles.gaugeDesc}>
              {zoneClearedLevels} of 20 Zone Levels Cleared
            </div>
          </div>
        </div>

        {/* Zone Wonder Stars */}
        <div className={styles.metricCard}>
          <div className={styles.statIconBox} style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#F59E0B' }}>
            <Star size={28} fill="currentColor" />
          </div>
          <div>
            <div className={styles.statValue}>⭐ {zoneStars}</div>
            <div className={styles.statTitle}>Wonder Stars Earned</div>
            <div className={styles.statSub}>Earned in {activeZoneTitle}</div>
          </div>
        </div>

        {/* Zone Experience Points */}
        <div className={styles.metricCard}>
          <div className={styles.statIconBox} style={{ background: 'rgba(56, 189, 248, 0.15)', color: '#38BDF8' }}>
            <Zap size={28} />
          </div>
          <div>
            <div className={styles.statValue}>{zoneXp} XP</div>
            <div className={styles.statTitle}>Cognitive Velocity</div>
            <div className={styles.statSub}>Level {zoneRankLevel} (Next tier in {600 - (zoneXp % 600)} XP)</div>
          </div>
        </div>

        {/* Active Streak */}
        <div className={styles.metricCard}>
          <div className={styles.statIconBox} style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444' }}>
            <Flame size={28} />
          </div>
          <div>
            <div className={styles.statValue}>{streak} Days 🔥</div>
            <div className={styles.statTitle}>Training Streak</div>
            <div className={styles.statSub}>Active consecutive days on SparkoMind</div>
          </div>
        </div>
      </div>

      {/* Per-Game Completion Section */}
      <div className={styles.gamesSection}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>
            <Layers size={22} style={{ color: zoneMeta.badgeColor }} />
            <span>Per-Game Level Completion Bars</span>
          </h2>

          {/* Locked Active Zone Badge Pill */}
          <div
            style={{
              padding: '0.45rem 1.15rem',
              borderRadius: '9999px',
              fontSize: '0.8rem',
              fontWeight: 800,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              color: zoneMeta.badgeColor,
              background: zoneMeta.badgeBg,
              border: `1px solid ${zoneMeta.badgeBorder}`
            }}
          >
            {zoneMeta.badgeLabel}
          </div>
        </div>

        {/* Grid of Per-Game Progress Cards (Strictly Active Zone 4 Games) */}
        <div className={styles.gameCardsGrid}>
          {gameStats.map((game) => {
            const playUrl = `/dashboard/${activeZone}/play/${game.id}?level=${game.unlockedLevel}`;

            // Clean button label based on cleared levels:
            // X === 0 -> Start <Game>
            // 1 <= X < 5 -> Resume <Game>
            // X === 5 -> Replay <Game>
            const actionLabel = game.clearedLevels === 0 
              ? `Start ${game.title}` 
              : game.clearedLevels < 5 
              ? `Resume ${game.title}` 
              : `Replay ${game.title}`;

            return (
              <div key={game.id} className={styles.gameCard}>
                <div className={styles.gameCardTop}>
                  <div className={styles.gameIconBox}>
                    <span className={styles.gameEmoji}>{game.icon}</span>
                  </div>
                  <div className={styles.gameInfo}>
                    <h3 className={styles.gameTitle}>{game.title}</h3>
                    <span className={styles.gameCategory}>{game.category}</span>
                  </div>
                  <div className={styles.gameLevelBadge}>
                    Level {game.unlockedLevel} / 5
                  </div>
                </div>

                {/* Progress bar */}
                <div className={styles.barContainer}>
                  <div className={styles.barLabelRow}>
                    <span>Progress: {game.clearedLevels} / 5 Cleared</span>
                    <span className={styles.barPercent}>{game.percent}%</span>
                  </div>
                  <div className={styles.barTrack}>
                    <div
                      className={styles.barFill}
                      style={{ width: `${game.percent}%` }}
                    />
                  </div>
                </div>

                {/* Star indicators: shows ⭐ only for cleared levels, L{lvl} for unlocked playable, 🔒 for locked */}
                <div className={styles.starsTrackRow}>
                  {[1, 2, 3, 4, 5].map((lvl) => {
                    const isCleared = game.completedList.includes(lvl) || lvl <= game.clearedLevels;
                    const isPlayable = lvl <= game.unlockedLevel;
                    return (
                      <div
                        key={lvl}
                        className={`${styles.starPill} ${isCleared ? styles.starPillCleared : isPlayable ? styles.starPillPlayable : styles.starPillLocked}`}
                      >
                        <span>{isCleared ? '⭐' : isPlayable ? 'L' + lvl : '🔒'}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Launch Link */}
                <Link to={playUrl} className={styles.playLink}>
                  <Play size={14} fill="currentColor" />
                  <span>{actionLabel}</span>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ProgressPage;
