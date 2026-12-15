import {
  getActiveUserEmail,
  getAccountProgress,
  saveAccountProgress
} from './gameProgression.js';

export const QUESTS_UPDATE_EVENT = 'sparkomind-quests-updated';

/**
 * Separate, zone-tailored Daily Missions and Weekly Quests for each of the 3 zones
 */
export const ZONE_MISSIONS = {
  kids: {
    zoneKey: 'kids',
    zoneTitle: 'Kids Universe Cognitive Quests',
    zoneSubtitle: 'Daily STEM missions and weekly grand quests nurturing working memory, algorithmic coding, and physics intuition.',
    badgeLabel: '🚀 KIDS UNIVERSE MISSIONS',
    badgeColor: '#F59E0B',
    badgeBg: 'rgba(245, 158, 11, 0.12)',
    badgeBorder: 'rgba(245, 158, 11, 0.35)',
    daily: [
      {
        id: 'kids-daily-bot',
        title: 'BotScript Algorithm Ignition',
        desc: 'Clear at least 1 programming level in BotScript.',
        gameId: 'bot-script',
        playLink: '/dashboard/kids/play/bot-script',
        type: 'game-cleared',
        targetCount: 1,
        xpReward: 75,
        starsReward: 1,
        icon: '🤖',
        color: '#38BDF8'
      },
      {
        id: 'kids-daily-circuit',
        title: 'Circuit Conduit Link',
        desc: 'Power up and complete a logic conduit loop in Circuit Connect.',
        gameId: 'circuit-connect',
        playLink: '/dashboard/kids/play/circuit-connect',
        type: 'game-cleared',
        targetCount: 1,
        xpReward: 75,
        starsReward: 1,
        icon: '⚡',
        color: '#F59E0B'
      },
      {
        id: 'kids-daily-gravity',
        title: 'Gravitational Orbital Sling',
        desc: 'Plot a gravitational orbit trajectory in Gravity Sling.',
        gameId: 'gravity-sling',
        playLink: '/dashboard/kids/play/gravity-sling',
        type: 'game-cleared',
        targetCount: 1,
        xpReward: 100,
        starsReward: 2,
        icon: '🪐',
        color: '#A855F7'
      },
      {
        id: 'kids-daily-color',
        title: 'Photon Wave Light Synthesis',
        desc: 'Synthesize radiant light pigments in Color Lab.',
        gameId: 'color-lab',
        playLink: '/dashboard/kids/play/color-lab',
        type: 'game-cleared',
        targetCount: 1,
        xpReward: 80,
        starsReward: 1,
        icon: '🧪',
        color: '#10B981'
      },
      {
        id: 'kids-daily-stars',
        title: 'Wonder Starlight Spark',
        desc: 'Accumulate at least 3 Wonder Stars across Kids STEM Labs.',
        gameId: 'all',
        playLink: '/dashboard/kids',
        type: 'stars-earned',
        targetCount: 3,
        xpReward: 150,
        starsReward: 3,
        icon: '⭐',
        color: '#EC4899'
      }
    ],
    weekly: [
      {
        id: 'kids-weekly-multilab',
        title: 'Galactic STEM Quad-Explorer',
        desc: 'Clear levels across at least 2 different Kids STEM labs.',
        type: 'labs-played',
        targetCount: 2,
        xpReward: 300,
        starsReward: 4,
        icon: '🚀',
        color: '#38BDF8'
      },
      {
        id: 'kids-weekly-streak',
        title: 'Cosmic Rocket Streak',
        desc: 'Maintain a 3-day continuous STEM exploration streak.',
        type: 'streak',
        targetCount: 3,
        xpReward: 350,
        starsReward: 5,
        icon: '🔥',
        color: '#F59E0B'
      },
      {
        id: 'kids-weekly-master',
        title: 'Space Pioneer Level 3',
        desc: 'Unlock Level 3 or higher in BotScript or any Kids STEM Lab.',
        type: 'level-unlocked',
        targetCount: 3,
        xpReward: 450,
        starsReward: 6,
        icon: '👑',
        color: '#A855F7'
      }
    ]
  },
  adults: {
    zoneKey: 'adults',
    zoneTitle: 'Adults Neuro-Lab Synaptic Missions',
    zoneSubtitle: 'Daily cognitive challenges and weekly grand quests targeting working memory, synaptic velocity, and executive focus.',
    badgeLabel: '⚡ ADULTS NEURO-LAB MISSIONS',
    badgeColor: '#06B6D4',
    badgeBg: 'rgba(6, 182, 212, 0.12)',
    badgeBorder: 'rgba(6, 182, 212, 0.35)',
    daily: [
      {
        id: 'adults-daily-matrix',
        title: 'NeuroMatrix Memory Recall',
        desc: 'Clear at least 1 working memory matrix in NeuroMatrix.',
        gameId: 'neuro-matrix',
        playLink: '/dashboard/adults/play/neuro-matrix',
        type: 'game-cleared',
        targetCount: 1,
        xpReward: 80,
        starsReward: 1,
        icon: '🧠',
        color: '#06B6D4'
      },
      {
        id: 'adults-daily-chrono',
        title: 'ChronoReflex Synaptic Velocity',
        desc: 'Complete a reflex velocity test in ChronoReflex.',
        gameId: 'chrono-reflex',
        playLink: '/dashboard/adults/play/chrono-reflex',
        type: 'game-cleared',
        targetCount: 1,
        xpReward: 85,
        starsReward: 1,
        icon: '⚡',
        color: '#3B82F6'
      },
      {
        id: 'adults-daily-sudoku',
        title: 'Neon Sudoku Deductive Logic',
        desc: 'Solve a deductive logic board in Neon Sudoku.',
        gameId: 'neon-sudoku',
        playLink: '/dashboard/adults/play/neon-sudoku',
        type: 'game-cleared',
        targetCount: 1,
        xpReward: 100,
        starsReward: 2,
        icon: '🔢',
        color: '#8B5CF6'
      },
      {
        id: 'adults-daily-crown',
        title: 'CrownGrid Spatial Strategy',
        desc: 'Execute spatial maneuvers in CrownGrid.',
        gameId: 'crown-grid',
        playLink: '/dashboard/adults/play/crown-grid',
        type: 'game-cleared',
        targetCount: 1,
        xpReward: 90,
        starsReward: 1,
        icon: '👑',
        color: '#EC4899'
      },
      {
        id: 'adults-daily-stars',
        title: 'Neuro-Focus Milestone',
        desc: 'Harvest at least 3 Cognitive Stars across Neuro-Lab modules.',
        gameId: 'all',
        playLink: '/dashboard/adults',
        type: 'stars-earned',
        targetCount: 3,
        xpReward: 150,
        starsReward: 3,
        icon: '⭐',
        color: '#10B981'
      }
    ],
    weekly: [
      {
        id: 'adults-weekly-quad',
        title: 'Full Neuro-Circuit Calibration',
        desc: 'Clear levels across at least 2 different Adult Neuro-Lab cognitive engines.',
        type: 'labs-played',
        targetCount: 2,
        xpReward: 350,
        starsReward: 5,
        icon: '⚡',
        color: '#06B6D4'
      },
      {
        id: 'adults-weekly-streak',
        title: 'Executive Neuro-Discipline',
        desc: 'Maintain a 3-day consecutive focus streak in Adults Arena.',
        type: 'streak',
        targetCount: 3,
        xpReward: 400,
        starsReward: 5,
        icon: '🔥',
        color: '#F59E0B'
      },
      {
        id: 'adults-weekly-tier',
        title: 'Synaptic Mastery Level 3',
        desc: 'Unlock Level 3 in NeuroMatrix or Neon Sudoku.',
        type: 'level-unlocked',
        targetCount: 3,
        xpReward: 500,
        starsReward: 6,
        icon: '🧠',
        color: '#8B5CF6'
      }
    ]
  },
  seniors: {
    zoneKey: 'seniors',
    zoneTitle: 'Senior Sanctuary Vitality Quests',
    zoneSubtitle: 'Daily cognitive exercises and weekly grand quests celebrating cultural memory, fine motor focus, and peaceful vitality.',
    badgeLabel: '🌿 SENIOR SANCTUARY MISSIONS',
    badgeColor: '#10B981',
    badgeBg: 'rgba(16, 185, 129, 0.12)',
    badgeBorder: 'rgba(16, 185, 129, 0.35)',
    daily: [
      {
        id: 'seniors-daily-heritage',
        title: 'Heritage Match Cultural Recall',
        desc: 'Match cultural heritage artifacts in Heritage Match.',
        gameId: 'heritage-match',
        playLink: '/dashboard/seniors/play/heritage-match',
        type: 'game-cleared',
        targetCount: 1,
        xpReward: 80,
        starsReward: 1,
        icon: '🪔',
        color: '#10B981'
      },
      {
        id: 'seniors-daily-zip',
        title: 'GoldenZip Mindful Focus',
        desc: 'Complete a calming path puzzle in GoldenZip.',
        gameId: 'golden-zip',
        playLink: '/dashboard/seniors/play/golden-zip',
        type: 'game-cleared',
        targetCount: 1,
        xpReward: 80,
        starsReward: 1,
        icon: '🌾',
        color: '#F59E0B'
      },
      {
        id: 'seniors-daily-quilt',
        title: 'QuiltPatches Spatial Harmony',
        desc: 'Fit spatial pattern patches in QuiltPatches.',
        gameId: 'quilt-patches',
        playLink: '/dashboard/seniors/play/quilt-patches',
        type: 'game-cleared',
        targetCount: 1,
        xpReward: 90,
        starsReward: 2,
        icon: '🧵',
        color: '#06B6D4'
      },
      {
        id: 'seniors-daily-unbolt',
        title: 'TimberUnbolt Dexterity Calibration',
        desc: 'Unbolt wooden puzzle joints in TimberUnbolt.',
        gameId: 'timber-unbolt',
        playLink: '/dashboard/seniors/play/timber-unbolt',
        type: 'game-cleared',
        targetCount: 1,
        xpReward: 85,
        starsReward: 1,
        icon: '🔩',
        color: '#A855F7'
      },
      {
        id: 'seniors-daily-stars',
        title: 'Daily Vitality Spark',
        desc: 'Gather at least 3 Vitality Stars across Senior Sanctuary activities.',
        gameId: 'all',
        playLink: '/dashboard/seniors',
        type: 'stars-earned',
        targetCount: 3,
        xpReward: 150,
        starsReward: 3,
        icon: '⭐',
        color: '#34D399'
      }
    ],
    weekly: [
      {
        id: 'seniors-weekly-harmony',
        title: 'Four-Fold Mindful Sanctuary',
        desc: 'Clear activities across at least 2 different Sanctuary engines.',
        type: 'labs-played',
        targetCount: 2,
        xpReward: 350,
        starsReward: 5,
        icon: '🌿',
        color: '#10B981'
      },
      {
        id: 'seniors-weekly-streak',
        title: 'Mindful Continuity Streak',
        desc: 'Maintain a peaceful 3-day vitality streak.',
        type: 'streak',
        targetCount: 3,
        xpReward: 400,
        starsReward: 5,
        icon: '🔥',
        color: '#F59E0B'
      },
      {
        id: 'seniors-weekly-artisan',
        title: 'Master Artisan Level 3',
        desc: 'Attain Level 3 in QuiltPatches or Heritage Match.',
        type: 'level-unlocked',
        targetCount: 3,
        xpReward: 500,
        starsReward: 6,
        icon: '🪔',
        color: '#34D399'
      }
    ]
  }
};

/**
 * Computes live, real-time progress for a single mission item
 */
export const evaluateMissionProgress = (mission, zoneData, streak = 1) => {
  const completedLevels = zoneData.completedLevels || {};
  const unlockedLevels = zoneData.unlockedLevels || {};
  const stars = zoneData.stars || 0;
  const claimedList = Array.isArray(zoneData.claimedMissions) ? zoneData.claimedMissions : [];
  const claimed = claimedList.includes(mission.id);

  let current = 0;
  let target = mission.targetCount || 1;

  switch (mission.type) {
    case 'game-cleared': {
      const list = completedLevels[mission.gameId] || [];
      current = Math.min(target, Array.isArray(list) ? list.length : 0);
      break;
    }
    case 'stars-earned': {
      current = Math.min(target, stars);
      break;
    }
    case 'labs-played': {
      const activeLabs = Object.keys(completedLevels).filter(
        (k) => Array.isArray(completedLevels[k]) && completedLevels[k].length > 0
      );
      current = Math.min(target, activeLabs.length);
      break;
    }
    case 'streak': {
      current = Math.min(target, streak);
      break;
    }
    case 'level-unlocked': {
      const maxUnlocked = Math.max(1, ...Object.values(unlockedLevels).map((v) => parseInt(v, 10) || 1));
      current = Math.min(target, maxUnlocked);
      break;
    }
    default:
      current = 0;
  }

  const isReady = current >= target;
  const progressPercent = Math.min(100, Math.round((current / Math.max(1, target)) * 100));

  return {
    ...mission,
    current,
    target,
    isReady,
    claimed,
    progressPercent
  };
};

/**
 * Returns distinct, zone-scoped daily missions & weekly quests evaluated with live progress
 */
export const getZoneMissionsWithProgress = (zoneParam, accountParam, streak = 1) => {
  const zone = ['kids', 'adults', 'seniors'].includes(zoneParam) ? zoneParam : 'kids';
  const config = ZONE_MISSIONS[zone] || ZONE_MISSIONS.kids;
  const account = accountParam || getAccountProgress();
  const zoneData = (account.zones && account.zones[zone]) || {
    unlockedLevels: {},
    completedLevels: {},
    stars: 0,
    xp: 0,
    claimedMissions: []
  };

  const daily = config.daily.map((m) => evaluateMissionProgress(m, zoneData, streak));
  const weekly = config.weekly.map((m) => evaluateMissionProgress(m, zoneData, streak));

  return {
    zoneKey: config.zoneKey,
    zoneTitle: config.zoneTitle,
    zoneSubtitle: config.zoneSubtitle,
    badgeLabel: config.badgeLabel,
    badgeColor: config.badgeColor,
    badgeBg: config.badgeBg,
    badgeBorder: config.badgeBorder,
    daily,
    weekly
  };
};

/**
 * Claims a mission reward for the specified zone
 */
export const claimZoneMission = (missionId, xpReward = 50, starsReward = 1, zoneParam) => {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const email = getActiveUserEmail();
    const account = getAccountProgress(email);
    const targetZone = ['kids', 'adults', 'seniors'].includes(zoneParam) ? zoneParam : 'kids';

    if (!account.zones[targetZone]) {
      account.zones[targetZone] = {
        unlockedLevels: {},
        completedLevels: {},
        stars: 0,
        xp: 0,
        claimedMissions: []
      };
    }

    const zoneData = account.zones[targetZone];
    if (!Array.isArray(zoneData.claimedMissions)) {
      zoneData.claimedMissions = [];
    }

    // Already claimed check
    if (zoneData.claimedMissions.includes(missionId)) return;

    zoneData.claimedMissions.push(missionId);
    zoneData.xp = (zoneData.xp || 0) + (parseInt(xpReward, 10) || 50);
    zoneData.stars = (zoneData.stars || 0) + (parseInt(starsReward, 10) || 1);

    saveAccountProgress(account, email);

    window.dispatchEvent(
      new CustomEvent(QUESTS_UPDATE_EVENT, {
        detail: { missionId, targetZone, zoneData }
      })
    );
  } catch (e) {
    console.warn('Failed claiming zone mission:', e);
  }
};

export default {
  ZONE_MISSIONS,
  evaluateMissionProgress,
  getZoneMissionsWithProgress,
  claimZoneMission
};
