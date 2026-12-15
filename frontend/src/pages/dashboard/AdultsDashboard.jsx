import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Cpu, Zap, Play, CheckCircle2, Flame, Award, BarChart3, ShieldCheck, Activity } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { ADULTS_GAMES } from '../../data/adultsGamesData.js';
import { useZoneProgression } from '../../utils/gameProgression.js';
import { useLiveUserStats } from '../../utils/userStats.js';
import { getClockGreeting } from '../../utils/clockGreeting.js';
import styles from './AdultsDashboard.module.css';

const ADULT_GAME_IDS = ['neuro-matrix', 'chrono-reflex', 'neon-sudoku', 'crown-grid'];

export const AdultsDashboard = () => {
  const { user } = useAuth();
  const { progressMap, isUnlocked } = useZoneProgression(ADULT_GAME_IDS);
  const { displayName: liveName, streak: liveStreak, totalXp, activeDates, completedLevels, totalStars } = useLiveUserStats('adults');

  // Real-time laptop clock greeting (updates every 60 seconds)
  const [clockGreeting, setClockGreeting] = useState(getClockGreeting);

  useEffect(() => {
    const timer = setInterval(() => {
      setClockGreeting(getClockGreeting());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Active level selection state per game (default to Level 1)
  const [selectedLevels, setSelectedLevels] = useState({
    'neuro-matrix': 1,
    'chrono-reflex': 1,
    'neon-sudoku': 1,
    'crown-grid': 1
  });

  const displayName = liveName || user?.name || 'Adult Pioneer';
  const neuroXp = typeof totalXp === 'number' ? totalXp : 0;
  const streak = liveStreak;
  const level = 1 + Math.floor(neuroXp / 600);
  const xpInCurrentLevel = neuroXp % 600;
  const progressPct = Math.min(100, Math.max(0, Math.round((xpInCurrentLevel / 600) * 100)));
  const cognitiveTier = `Tier ${level}: Executive Tactician`;

  // Dynamic Genuine Synaptic Bandwidth & Executive Efficiency
  // Computed dynamically from completed levels across all 4 Adults games, total XP, and focus streak
  const { bandwidthPercent, bandwidthStatus } = useMemo(() => {
    const totalCleared = ADULT_GAME_IDS.reduce((acc, id) => {
      const list = completedLevels?.[id];
      const fromCompleted = Array.isArray(list) ? list.length : 0;
      const fromUnlocked = Math.max(0, (progressMap?.[id] || 1) - 1);
      return acc + Math.max(fromCompleted, fromUnlocked);
    }, 0);

    // Initial fresh account calibration baseline (starts low when 0 XP & 0 cleared levels)
    if (totalCleared === 0 && (!neuroXp || neuroXp === 0)) {
      const baseVal = Math.min(18, Math.max(10, Math.round((Math.max(1, streak) / 7) * 12)));
      return {
        bandwidthPercent: baseVal,
        bandwidthStatus: 'Initial Calibration'
      };
    }

    // Weighting: 65% from completed levels (20 max), 25% from XP (target 2500 XP), 10% from streak (target 7 days)
    const levelWeight = (Math.min(20, totalCleared) / 20) * 65;
    const xpWeight = Math.min(25, (neuroXp / 2500) * 25);
    const streakWeight = Math.min(10, (Math.max(1, streak) / 7) * 10);

    const rawPercent = Math.min(100, Math.max(10, Math.round(levelWeight + xpWeight + streakWeight)));

    let status = 'Initial Calibration';
    if (rawPercent >= 90) {
      status = 'Optimal Calibration';
    } else if (rawPercent >= 70) {
      status = 'High Efficiency';
    } else if (rawPercent >= 35) {
      status = 'Active Calibration';
    }

    return {
      bandwidthPercent: rawPercent,
      bandwidthStatus: status
    };
  }, [completedLevels, progressMap, neuroXp, streak]);

  // Dynamic 7-day cognitive performance pulse calculated from actual activeDates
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

  const handleLevelSelect = (gameId, lvl) => {
    if (!isUnlocked(gameId, lvl)) return;
    setSelectedLevels((prev) => ({
      ...prev,
      [gameId]: lvl
    }));
  };

  return (
    <div className={styles.container}>
      {/* Hero performance console */}
      <section className={styles.heroBanner}>
        <div className={styles.heroContent}>
          <div className={styles.heroText}>
            <div className={styles.badgePill}>
              <span className={styles.pulseDot} />
              <span>Adults Neuro-Lab • Level {level}: Executive Tactician</span>
            </div>

            <h1 className={styles.heroTitle}>
              <span>{clockGreeting}, <span className={styles.heroTitleHighlight}>{displayName}!</span></span>
              <span className={styles.wavingHand} aria-hidden="true" title="Welcome to Neuro-Lab">👋</span>
            </h1>

            <p className={styles.heroSubtitle}>
              All 4 Advanced Neuro-Lab cognitive drills are online. High-velocity executive conditioning, working memory retention, and systems logic active.
            </p>
          </div>

          {/* Metrics Pills: Neuro Stars, Focus Streak (Balanced 2-Card Row) */}
          <div className={styles.heroRightCol}>
            <div className={styles.heroStats}>
              <div className={styles.statTag}>
                <div className={`${styles.statValue} ${styles.statValueCyan}`}>
                  ⭐ {totalStars}
                </div>
                <div className={styles.statLabel}>Neuro Stars</div>
              </div>

              <div className={styles.statTag}>
                <div className={styles.statValue}>
                  {streak} Days <Flame size={18} fill="#F59E0B" color="#F59E0B" />
                </div>
                <div className={styles.statLabel}>Focus Streak</div>
              </div>
            </div>
          </div>
        </div>

        {/* Milestone Console: Level Progress + 7-Day Performance Pulse */}
        <div className={styles.milestoneConsole}>
          {/* Executive Readiness & Level Progress */}
          <div className={styles.progressBlock}>
            <div className={styles.progressLabelRow}>
              <span>Level {level} Cognitive Progress</span>
              <span className={styles.progressValue}>
                {xpInCurrentLevel} / 600 XP ({progressPct}%)
              </span>
            </div>
            <div className={styles.progressTrack}>
              <div className={styles.progressFill} style={{ width: `${progressPct}%` }} />
            </div>
          </div>

          {/* 7-Day Performance Pulse */}
          <div className={styles.streakConsole}>
            <div className={styles.streakHeader}>
              <span>7-Day Cognitive Pulse Tracker</span>
              <span style={{ color: '#06B6D4' }}>{streak} Days Active 🔥</span>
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

      {/* Active cognitive conditioning engines */}
      <section className={styles.questsSection}>
        <div className={styles.sectionHeader}>
          <div>
            <h2 className={styles.sectionTitle}>
              <Cpu size={24} style={{ color: '#06B6D4' }} />
              <span>Active Drills (4 Advanced Cognitive Conditioning Engines)</span>
            </h2>
            <p className={styles.sectionSubtitle}>
              Hands-on mental simulations targeting working memory, executive focus, systems logic, and deductive reasoning.
            </p>
          </div>
        </div>

        {/* 4 Mission Cards Grid */}
        <div className={styles.questsGrid}>
          {ADULTS_GAMES.map((game) => {
            const currentSelectedLvl = selectedLevels[game.id] || 1;
            const currentLevelMeta =
              game.levels.find((l) => l.level === currentSelectedLvl) || game.levels[0];

            return (
              <div key={game.id} className={styles.questCard}>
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
                        <CheckCircle2 size={12} />
                        <span>{skill}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Level Selector Block */}
                <div className={styles.levelSelectorBlock}>
                  <div className={styles.levelHeader}>
                    <span>Conditioning Tier:</span>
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

                {/* Primary CTA: Launch Drill */}
                <Link
                  to={`/dashboard/adults/play/${game.id}?level=${Math.min(currentSelectedLvl, progressMap[game.id] || 1)}`}
                  className={styles.launchBtn}
                >
                  <Play size={16} fill="currentColor" />
                  <span>Launch Drill</span>
                </Link>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export const AdultDashboard = AdultsDashboard;
export default AdultsDashboard;
