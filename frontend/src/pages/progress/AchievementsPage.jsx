import React, { useState, useMemo, useEffect } from 'react';
import { 
  Trophy, Award, Star, Flame, Lock, CheckCircle2, 
  Sparkles, Zap, Brain, Shield, Compass, ChevronRight,
  Rocket, HeartHandshake
} from 'lucide-react';
import { useLiveUserStats, getActiveZone } from '../../utils/userStats.js';
import { getAccountProgress, PROGRESS_UPDATE_EVENT } from '../../utils/gameProgression.js';
import styles from './AchievementsPage.module.css';

const ZONE_TROPHY_CONFIG = {
  kids: {
    title: 'Kids Universe Trophy Room & Badges',
    subtitle: 'Unlock badges dynamically as you conquer STEM lab missions, sustain streaks, and harvest Wonder Stars.',
    badgeLabel: '🚀 KIDS UNIVERSE TROPHIES',
    badgeColor: '#F59E0B',
    badgeBg: 'rgba(245, 158, 11, 0.12)',
    badgeBorder: 'rgba(245, 158, 11, 0.35)',
    icon: Rocket
  },
  adults: {
    title: 'Adults Neuro-Lab Trophy Room & Badges',
    subtitle: 'Unlock badges dynamically as you master synaptic logic engines, sharpen reaction velocity, and sustain focus streaks.',
    badgeLabel: '⚡ ADULTS NEURO-LAB TROPHIES',
    badgeColor: '#06B6D4',
    badgeBg: 'rgba(6, 182, 212, 0.12)',
    badgeBorder: 'rgba(6, 182, 212, 0.35)',
    icon: Zap
  },
  seniors: {
    title: 'Senior Sanctuary Trophy Room & Badges',
    subtitle: 'Unlock badges celebrating cognitive vitality, cultural memory mastery, fine motor calibration, and mindful streaks.',
    badgeLabel: '🌿 SENIOR SANCTUARY TROPHIES',
    badgeColor: '#10B981',
    badgeBg: 'rgba(16, 185, 129, 0.12)',
    badgeBorder: 'rgba(16, 185, 129, 0.35)',
    icon: HeartHandshake
  }
};

export const AchievementsPage = () => {
  // Determine active zone strictly
  const activeZone = getActiveZone();
  const zoneConfig = ZONE_TROPHY_CONFIG[activeZone] || ZONE_TROPHY_CONFIG.kids;

  const {
    displayName,
    avatar,
    totalStars,
    totalXp,
    level,
    streak
  } = useLiveUserStats(activeZone);

  const [activeFilter, setActiveFilter] = useState('All');
  const [account, setAccount] = useState(() => getAccountProgress());

  // Listen to live progression updates
  useEffect(() => {
    const handleUpdate = () => {
      setAccount(getAccountProgress());
    };
    window.addEventListener(PROGRESS_UPDATE_EVENT, handleUpdate);
    window.addEventListener('sparkomind-quests-updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener(PROGRESS_UPDATE_EVENT, handleUpdate);
      window.removeEventListener('sparkomind-quests-updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  const zoneData = (account?.zones && account.zones[activeZone]) || {
    unlockedLevels: {},
    completedLevels: {},
    stars: 0,
    xp: 0
  };

  const completed = zoneData.completedLevels || {};
  const unlocked = zoneData.unlockedLevels || {};
  const stars = zoneData.stars || 0;

  // Build zone-specific achievement definitions with genuine live progress
  const achievementsList = useMemo(() => {
    if (activeZone === 'adults') {
      const matrixCleared = (completed['neuro-matrix'] || []).length;
      const chronoCleared = (completed['chrono-reflex'] || []).length;
      const sudokuCleared = (completed['neon-sudoku'] || []).length;
      const crownCleared = (completed['crown-grid'] || []).length;
      const totalCleared = matrixCleared + chronoCleared + sudokuCleared + crownCleared;
      const allFour = [matrixCleared, chronoCleared, sudokuCleared, crownCleared].filter((c) => c > 0).length;

      return [
        {
          id: 'ach-adults-first',
          title: 'Synaptic Ignition',
          desc: 'Complete your very first cognitive test level in Adults Neuro-Lab.',
          tier: 'Bronze',
          xpReward: 50,
          starsReward: 1,
          icon: '⚡',
          current: Math.min(1, totalCleared),
          target: 1
        },
        {
          id: 'ach-adults-matrix',
          title: 'Working Memory Architect',
          desc: 'Clear at least 1 working memory matrix in NeuroMatrix.',
          tier: 'Silver',
          xpReward: 100,
          starsReward: 2,
          icon: '🧠',
          current: Math.min(1, matrixCleared),
          target: 1
        },
        {
          id: 'ach-adults-chrono',
          title: 'Chrono Synaptic Velocity',
          desc: 'Clear at least 1 reflex velocity test in ChronoReflex.',
          tier: 'Silver',
          xpReward: 100,
          starsReward: 2,
          icon: '⚡',
          current: Math.min(1, chronoCleared),
          target: 1
        },
        {
          id: 'ach-adults-sudoku',
          title: 'Neon Deductive Master',
          desc: 'Clear at least 1 deductive logic board in Neon Sudoku.',
          tier: 'Silver',
          xpReward: 100,
          starsReward: 2,
          icon: '🔢',
          current: Math.min(1, sudokuCleared),
          target: 1
        },
        {
          id: 'ach-adults-crown',
          title: 'CrownGrid Spatial Tactician',
          desc: 'Clear at least 1 spatial maneuver level in CrownGrid.',
          tier: 'Silver',
          xpReward: 100,
          starsReward: 2,
          icon: '👑',
          current: Math.min(1, crownCleared),
          target: 1
        },
        {
          id: 'ach-adults-stars-5',
          title: 'Cognitive Focus Badge',
          desc: 'Accumulate 5 Cognitive Stars in Adults Arena.',
          tier: 'Silver',
          xpReward: 150,
          starsReward: 3,
          icon: '⭐',
          current: Math.min(5, stars),
          target: 5
        },
        {
          id: 'ach-adults-stars-25',
          title: 'Neural Virtuoso',
          desc: 'Accumulate 25 Cognitive Stars in Adults Arena.',
          tier: 'Gold',
          xpReward: 300,
          starsReward: 5,
          icon: '🌟',
          current: Math.min(25, stars),
          target: 25
        },
        {
          id: 'ach-adults-streak-3',
          title: 'Executive Neuro-Discipline',
          desc: 'Maintain a 3-day continuous focus workout streak.',
          tier: 'Silver',
          xpReward: 150,
          starsReward: 3,
          icon: '🔥',
          current: Math.min(3, streak),
          target: 3
        },
        {
          id: 'ach-adults-all-4',
          title: 'Full Neuro-Circuit Calibration',
          desc: 'Clear levels across all 4 Adult Neuro-Lab engines.',
          tier: 'Platinum',
          xpReward: 500,
          starsReward: 8,
          icon: '👑',
          current: Math.min(4, allFour),
          target: 4
        }
      ];
    }

    if (activeZone === 'seniors') {
      const heritageCleared = (completed['heritage-match'] || []).length;
      const zipCleared = (completed['golden-zip'] || []).length;
      const quiltCleared = (completed['quilt-patches'] || []).length;
      const unboltCleared = (completed['timber-unbolt'] || []).length;
      const totalCleared = heritageCleared + zipCleared + quiltCleared + unboltCleared;
      const allFour = [heritageCleared, zipCleared, quiltCleared, unboltCleared].filter((c) => c > 0).length;

      return [
        {
          id: 'ach-seniors-first',
          title: 'Mindful Spark of Vitality',
          desc: 'Complete your very first activity level in Senior Sanctuary.',
          tier: 'Bronze',
          xpReward: 50,
          starsReward: 1,
          icon: '🌿',
          current: Math.min(1, totalCleared),
          target: 1
        },
        {
          id: 'ach-seniors-heritage',
          title: 'Heritage Chronicler',
          desc: 'Clear at least 1 cultural memory level in Heritage Match.',
          tier: 'Silver',
          xpReward: 100,
          starsReward: 2,
          icon: '🪔',
          current: Math.min(1, heritageCleared),
          target: 1
        },
        {
          id: 'ach-seniors-zip',
          title: 'Zen Path Navigator',
          desc: 'Clear at least 1 mindful path puzzle in GoldenZip.',
          tier: 'Silver',
          xpReward: 100,
          starsReward: 2,
          icon: '🌾',
          current: Math.min(1, zipCleared),
          target: 1
        },
        {
          id: 'ach-seniors-quilt',
          title: 'Master Quilt Weaver',
          desc: 'Clear at least 1 spatial harmony patch puzzle in QuiltPatches.',
          tier: 'Silver',
          xpReward: 100,
          starsReward: 2,
          icon: '🧵',
          current: Math.min(1, quiltCleared),
          target: 1
        },
        {
          id: 'ach-seniors-unbolt',
          title: 'Artisan Wood Crafter',
          desc: 'Clear at least 1 dexterity puzzle in TimberUnbolt.',
          tier: 'Silver',
          xpReward: 100,
          starsReward: 2,
          icon: '🔩',
          current: Math.min(1, unboltCleared),
          target: 1
        },
        {
          id: 'ach-seniors-stars-5',
          title: 'Vitality Star Seeker',
          desc: 'Harvest 5 Vitality Stars in Senior Sanctuary.',
          tier: 'Silver',
          xpReward: 150,
          starsReward: 3,
          icon: '⭐',
          current: Math.min(5, stars),
          target: 5
        },
        {
          id: 'ach-seniors-stars-25',
          title: 'Sanctuary Luminary',
          desc: 'Harvest 25 Vitality Stars in Senior Sanctuary.',
          tier: 'Gold',
          xpReward: 300,
          starsReward: 5,
          icon: '🌟',
          current: Math.min(25, stars),
          target: 25
        },
        {
          id: 'ach-seniors-streak-3',
          title: 'Mindful Continuity Streak',
          desc: 'Maintain a 3-day peaceful vitality streak.',
          tier: 'Silver',
          xpReward: 150,
          starsReward: 3,
          icon: '🔥',
          current: Math.min(3, streak),
          target: 3
        },
        {
          id: 'ach-seniors-all-4',
          title: 'Four-Fold Harmony Master',
          desc: 'Clear levels across all 4 Senior Sanctuary engines.',
          tier: 'Platinum',
          xpReward: 500,
          starsReward: 8,
          icon: '👑',
          current: Math.min(4, allFour),
          target: 4
        }
      ];
    }

    // Default: Kids Universe
    const botCleared = (completed['bot-script'] || []).length;
    const circuitCleared = (completed['circuit-connect'] || []).length;
    const gravityCleared = (completed['gravity-sling'] || []).length;
    const colorCleared = (completed['color-lab'] || []).length;
    const totalCleared = botCleared + circuitCleared + gravityCleared + colorCleared;
    const allFour = [botCleared, circuitCleared, gravityCleared, colorCleared].filter((c) => c > 0).length;

    return [
      {
        id: 'ach-kids-first',
        title: 'First Launch Protocol',
        desc: 'Complete your very first mission level in any Kids STEM Lab.',
        tier: 'Bronze',
        xpReward: 50,
        starsReward: 1,
        icon: '🚀',
        current: Math.min(1, totalCleared),
        target: 1
      },
      {
        id: 'ach-kids-bot',
        title: 'BotScript Code Pioneer',
        desc: 'Clear at least 1 programming level in BotScript.',
        tier: 'Silver',
        xpReward: 100,
        starsReward: 2,
        icon: '🤖',
        current: Math.min(1, botCleared),
        target: 1
      },
      {
        id: 'ach-kids-circuit',
        title: 'Circuit Energy Master',
        desc: 'Clear at least 1 conduit puzzle in Circuit Connect.',
        tier: 'Silver',
        xpReward: 100,
        starsReward: 2,
        icon: '⚡',
        current: Math.min(1, circuitCleared),
        target: 1
      },
      {
        id: 'ach-kids-gravity',
        title: 'Orbital Slingshot Ace',
        desc: 'Clear at least 1 orbit trajectory in Gravity Sling.',
        tier: 'Silver',
        xpReward: 100,
        starsReward: 2,
        icon: '🪐',
        current: Math.min(1, gravityCleared),
        target: 1
      },
      {
        id: 'ach-kids-color',
        title: 'Photon Wave Alchemist',
        desc: 'Clear at least 1 light synthesis level in Color Lab.',
        tier: 'Silver',
        xpReward: 100,
        starsReward: 2,
        icon: '🧪',
        current: Math.min(1, colorCleared),
        target: 1
      },
      {
        id: 'ach-kids-stars-5',
        title: 'Starlight Apprentice',
        desc: 'Harvest 5 Wonder Stars across Kids STEM Labs.',
        tier: 'Silver',
        xpReward: 150,
        starsReward: 3,
        icon: '⭐',
        current: Math.min(5, stars),
        target: 5
      },
      {
        id: 'ach-kids-stars-25',
        title: 'Solar System Architect',
        desc: 'Harvest 25 Wonder Stars in Kids Universe.',
        tier: 'Gold',
        xpReward: 300,
        starsReward: 5,
        icon: '🌟',
        current: Math.min(25, stars),
        target: 25
      },
      {
        id: 'ach-kids-streak-3',
        title: 'Cosmic Streak Pioneer',
        desc: 'Maintain a 3-day continuous STEM exploration streak.',
        tier: 'Silver',
        xpReward: 150,
        starsReward: 3,
        icon: '🔥',
        current: Math.min(3, streak),
        target: 3
      },
      {
        id: 'ach-kids-all-4',
        title: 'Quad-Lab Galactic Explorer',
        desc: 'Clear levels across all 4 Kids STEM Labs.',
        tier: 'Platinum',
        xpReward: 500,
        starsReward: 8,
        icon: '👑',
        current: Math.min(4, allFour),
        target: 4
      }
    ];
  }, [activeZone, completed, stars, streak]);

  // Compute live unlocked state
  const enrichedList = achievementsList.map((a) => {
    const isUnlocked = a.current >= a.target;
    const progressPercent = Math.min(100, Math.round((a.current / a.target) * 100));
    return {
      ...a,
      unlocked: isUnlocked,
      progressPercent
    };
  });

  const unlockedCount = enrichedList.filter((a) => a.unlocked).length;
  const totalCount = enrichedList.length;

  // Filter within zone: 'All', 'Unlocked', 'In Progress'
  const filteredAchievements = enrichedList.filter((a) => {
    if (activeFilter === 'Unlocked') return a.unlocked;
    if (activeFilter === 'In Progress') return !a.unlocked;
    return true;
  });

  const HeaderIcon = zoneConfig.icon;

  return (
    <div className={styles.container}>
      {/* 1. Header Row */}
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.pageTitle}>
            <HeaderIcon size={28} className={styles.trophyIcon} style={{ color: zoneConfig.badgeColor }} />
            <span>{zoneConfig.title}</span>
          </h1>
          <p className={styles.pageSubtitle}>
            {zoneConfig.subtitle}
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
              color: zoneConfig.badgeColor,
              background: zoneConfig.badgeBg,
              border: `1px solid ${zoneConfig.badgeBorder}`
            }}
          >
            {zoneConfig.badgeLabel}
          </div>

          {/* Global Trophy Progress Pill */}
          <div className={styles.unlockedCounterPill}>
            <Sparkles size={18} style={{ color: '#F59E0B' }} />
            <span><strong>{unlockedCount}</strong> of {totalCount} Badges Unlocked</span>
          </div>
        </div>
      </div>

      {/* 2. Within-Zone View Filters */}
      <div className={styles.filterRow}>
        {['All', 'Unlocked', 'In Progress'].map((cat) => (
          <button
            key={cat}
            type="button"
            className={`${styles.filterBtn} ${activeFilter === cat ? styles.filterBtnActive : ''}`}
            onClick={() => setActiveFilter(cat)}
          >
            {cat} {cat === 'All' ? `(${totalCount})` : cat === 'Unlocked' ? `(${unlockedCount})` : `(${totalCount - unlockedCount})`}
          </button>
        ))}
      </div>

      {/* 3. Achievements Grid */}
      <div className={styles.achievementsGrid}>
        {filteredAchievements.map((badge) => {
          const isUnlocked = badge.unlocked;

          return (
            <div
              key={badge.id}
              className={`${styles.badgeCard} ${isUnlocked ? styles.badgeCardUnlocked : styles.badgeCardLocked}`}
            >
              <div className={styles.badgeHeader}>
                <div className={`${styles.badgeIconBox} ${isUnlocked ? styles.iconUnlocked : styles.iconLocked}`}>
                  <span className={styles.badgeEmoji}>{badge.icon}</span>
                  {!isUnlocked && (
                    <div className={styles.lockOverlay}>
                      <Lock size={14} />
                    </div>
                  )}
                </div>

                <div className={styles.badgeTierTag}>
                  <span className={styles[`tier_${badge.tier}`] || styles.tier_Bronze}>
                    {badge.tier}
                  </span>
                  <span className={styles.rewardTag}>
                    +{badge.xpReward} XP {badge.starsReward ? `• ⭐ +${badge.starsReward}` : ''}
                  </span>
                </div>
              </div>

              <div className={styles.badgeContent}>
                <h3 className={styles.badgeTitle}>{badge.title}</h3>
                <p className={styles.badgeDesc}>{badge.desc}</p>
              </div>

              {/* Progress Bar & Status Pill */}
              <div className={styles.badgeFooter}>
                <div className={styles.progressContainer}>
                  <div className={styles.progressLabelRow}>
                    <span>Requirement</span>
                    <span style={{ fontWeight: 800, color: isUnlocked ? '#34D399' : '#CBD5E1' }}>
                      {badge.current} / {badge.target}
                    </span>
                  </div>
                  <div className={styles.progressBarTrack}>
                    <div
                      className={styles.progressBarFill}
                      style={{
                        width: `${badge.progressPercent}%`,
                        background: isUnlocked ? 'linear-gradient(90deg, #10B981, #34D399)' : undefined
                      }}
                    />
                  </div>
                </div>

                <div className={styles.statusRow}>
                  {isUnlocked ? (
                    <span className={styles.unlockedStatus}>
                      <CheckCircle2 size={15} />
                      <span>Unlocked & Claimed</span>
                    </span>
                  ) : (
                    <span className={styles.lockedStatus}>
                      <Lock size={14} />
                      <span>In Progress ({badge.current}/{badge.target})</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AchievementsPage;
