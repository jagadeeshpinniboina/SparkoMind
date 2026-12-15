import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Sun, Play, Smile, CheckCircle2, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { SENIORS_GAMES } from '../../data/seniorsGamesData.js';
import { useZoneProgression } from '../../utils/gameProgression.js';
import { useLiveUserStats } from '../../utils/userStats.js';
import { getClockGreeting } from '../../utils/clockGreeting.js';
import styles from './SeniorDashboard.module.css';

const SENIOR_GAME_IDS = ['heritage-match', 'golden-zip', 'quilt-patches', 'timber-unbolt'];

export const SeniorDashboard = () => {
  const { user } = useAuth();
  const { progressMap, isUnlocked } = useZoneProgression(SENIOR_GAME_IDS);
  const { displayName: liveName, streak: liveStreak, totalXp, totalStars, activeDates } = useLiveUserStats('seniors');

  // Real-time laptop clock greeting (updates every 60 seconds)
  const [clockGreeting, setClockGreeting] = useState(getClockGreeting);

  useEffect(() => {
    const timer = setInterval(() => {
      setClockGreeting(getClockGreeting());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Dynamic 7-day mindful vitality pulse calculated from actual activeDates
  const daysOfWeek = useMemo(() => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const distanceToMon = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(now);
    monday.setDate(now.getDate() + distanceToMon);

    const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const todayISO = now.toISOString().split('T')[0];

    return dayLabels.map((label, idx) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + idx);
      const isoStr = d.toISOString().split('T')[0];
      const isToday = isoStr === todayISO;
      const completed = Array.isArray(activeDates) && activeDates.includes(isoStr);

      return {
        day: label,
        date: isoStr,
        isToday,
        completed
      };
    });
  }, [activeDates]);

  // Active level selection per game (default to Level 1)
  const [selectedLevels, setSelectedLevels] = useState({
    'heritage-match': 1,
    'golden-zip': 1,
    'quilt-patches': 1,
    'timber-unbolt': 1
  });

  const streak = liveStreak;
  const zoneXp = typeof totalXp === 'number' ? totalXp : 0;
  const level = 1 + Math.floor(zoneXp / 600);
  const xpInCurrentLevel = zoneXp % 600;
  const progressPct = Math.min(100, Math.max(0, Math.round((xpInCurrentLevel / 600) * 100)));
  const displayName = liveName || user?.name || 'Friend';

  const handleLevelSelect = (gameId, lvl) => {
    if (!isUnlocked(gameId, lvl)) return;
    setSelectedLevels(prev => ({
      ...prev,
      [gameId]: lvl
    }));
  };

  return (
    <div className={styles.container}>
      {/* Hero mindful greeting banner */}
      <section className={styles.heroBanner}>
        <div className={styles.heroContent}>
          <div className={styles.heroText}>
            <div className={styles.badgePill}>
              <span className={styles.pulseDot} />
              <span>Seniors Sanctuary • Level {level}: Mindful Vitality</span>
            </div>

            <h1 className={styles.heroTitle}>
              <span>{clockGreeting}, <span className={styles.heroTitleHighlight}>{displayName}!</span></span>
              <span className={styles.wavingHand} aria-hidden="true" title="Welcome to Mindful Sanctuary">👋</span>
            </h1>

            <p className={styles.heroSubtitle}>
              Welcome back to your peaceful brain sanctuary. Engage in relaxed memory recall, verbal associations, and harmonious sensory exercises at your own serene pace.
            </p>
          </div>

          {/* Vitality Metrics: 2-Card Balanced Stat Row */}
          <div className={styles.heroRightCol}>
            <div className={styles.heroStats}>
              <div className={styles.statTag}>
                <div className={`${styles.statValue} ${styles.statValueGold}`}>
                  ⭐ {totalStars}
                </div>
                <div className={styles.statLabel}>Vitality Stars</div>
              </div>

              <div className={styles.statTag}>
                <div className={styles.statValue}>
                  {streak} Days <Heart size={18} fill="#EF4444" color="#EF4444" />
                </div>
                <div className={styles.statLabel}>Mindful Streak</div>
              </div>
            </div>
          </div>
        </div>

        {/* Milestone Console: Level Progress + 7-Day Mindful Vitality Streak */}
        <div className={styles.milestoneConsole}>
          {/* Mindful Progress */}
          <div className={styles.progressBlock}>
            <div className={styles.progressLabelRow}>
              <span>Level {level} Mindful Progress</span>
              <span className={styles.progressValue}>
                {xpInCurrentLevel} / 600 XP ({progressPct}%)
              </span>
            </div>
            <div className={styles.progressTrack}>
              <div className={styles.progressFill} style={{ width: `${progressPct}%` }} />
            </div>
          </div>

          {/* 7-Day Mindful Vitality Tracker */}
          <div className={styles.streakConsole}>
            <div className={styles.streakHeader}>
              <span>7-Day Mindful Vitality Tracker</span>
              <span style={{ color: '#10B981' }}>{streak} Days Active 💖</span>
            </div>
            <div className={styles.punchCardRow}>
              {daysOfWeek.map((d, idx) => (
                <div key={idx} className={styles.punchDot}>
                  <div
                    className={`${styles.dotCircle} ${d.completed ? styles.dotActive : ''} ${
                      d.isToday ? styles.dotToday : ''
                    }`}
                  >
                    {d.completed ? '✓' : ''}
                  </div>
                  <span className={styles.dotLabel}>{d.day}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Mindful activities */}
      <section className={styles.activitiesSection}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>
            <Sparkles size={26} style={{ color: '#F59E0B' }} />
            <span>Mindful Activities (4 Dedicated Harmonious Drills)</span>
          </h2>
          <p className={styles.sectionSubtitle}>
            Soothing sensory exercises with zero stress, no countdown timers, and progressive levels designed for relaxed mental sharpness.
          </p>
        </div>

        {/* 4 Activity Cards Grid */}
        <div className={styles.activitiesGrid}>
          {SENIORS_GAMES.map((game) => {
            const currentSelectedLvl = selectedLevels[game.id] || 1;
            const currentLevelMeta =
              game.levels.find((l) => l.level === currentSelectedLvl) || game.levels[0];

            return (
              <div key={game.id} className={styles.activityCard}>
                <div className={styles.cardTop}>
                  <div className={styles.cardHeaderRow}>
                    <span className={styles.emojiBadge} role="img" aria-label={game.title}>
                      {game.icon}
                    </span>
                    <div className={styles.badgeStack}>
                      <span className={styles.categoryBadge}>{game.category}</span>
                      <span className={styles.ageBadge}>{game.targetAge}</span>
                    </div>
                  </div>

                  <h3 className={styles.cardTitle}>{game.title}</h3>
                  <p className={styles.tagline}>{game.tagline}</p>

                  {/* Skills Tags */}
                  <div className={styles.skillsRow}>
                    {game.skills.map((skill, sIdx) => (
                      <span key={sIdx} className={styles.skillPill}>
                        <CheckCircle2 size={13} style={{ color: '#10B981' }} />
                        <span>{skill}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Level Selector Block */}
                <div className={styles.levelSelectorBlock}>
                  <div className={styles.levelHeader}>
                    <span>Select Journey Level:</span>
                    <span className={styles.activeLevelTitle}>
                      L{currentSelectedLvl}: {currentLevelMeta.title}
                    </span>
                  </div>

                  <div className={styles.levelPillsRow}>
                    {game.levels.map((lvlItem) => {
                      const maxUnlocked = progressMap[game.id] || 1;
                      const isLocked = lvlItem.level > maxUnlocked;
                      const isLvlActive = currentSelectedLvl === lvlItem.level;
                      return (
                        <button
                          key={lvlItem.level}
                          type="button"
                          onClick={() => handleLevelSelect(game.id, lvlItem.level)}
                          disabled={isLocked}
                          style={{ pointerEvents: isLocked ? 'none' : 'auto' }}
                          className={`${styles.levelBtn} ${isLvlActive ? styles.levelBtnActive : ''} ${isLocked ? styles.levelBtnLocked : ''}`}
                          title={isLocked ? `Complete Level ${lvlItem.level - 1} to unlock` : `Level ${lvlItem.level}: ${lvlItem.title} - ${lvlItem.description}`}
                        >
                          <span>L{lvlItem.level}</span>
                          {isLocked && <span className={styles.lockIcon}>🔒</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Primary CTA: Launch Activity */}
                <Link
                  to={`/dashboard/seniors/play/${game.id}?level=${Math.min(currentSelectedLvl, progressMap[game.id] || 1)}`}
                  className={styles.launchBtn}
                >
                  <Play size={18} fill="currentColor" />
                  <span>Start Activity</span>
                </Link>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default SeniorDashboard;
