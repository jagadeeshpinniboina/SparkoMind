import React, { useState, useEffect, useMemo } from 'react';
import { 
  User, Mail, Calendar, Shield, Award, Flame, 
  Sparkles, Brain, Cpu, Compass, Layers, CheckCircle2, 
  Edit3, Save, RefreshCw, BarChart2, Star, Check, Zap, Rocket,
  Clock
} from 'lucide-react';
import { useLiveUserStats, getActiveZone } from '../../utils/userStats.js';
import { AVATAR_BADGES, AvatarRenderer, formatPersonName } from '../../utils/avatar.js';
import { getAccountProgress, getActiveUserEmail } from '../../utils/gameProgression.js';
import { ParentTimeSummaryCard } from '../../components/common/KidsScreenTime/KidsScreenTimeComponents.jsx';
import styles from './ProfilePage.module.css';

export const ProfilePage = () => {
  const activeZone = getActiveZone();

  const roleSuggestions = useMemo(() => {
    if (activeZone === 'adults') {
      return [
        'Neural Architect',
        'Executive Tactician',
        'Cognitive Strategist',
        'Systems Logician',
        'Precision Analyst',
        'Reflex Specialist'
      ];
    }
    if (activeZone === 'seniors') {
      return [
        'Mindful Sage',
        'Harmonious Guide',
        'Serenity Master',
        'Heritage Custodian',
        'Wisdom Artisan',
        'Zen Navigator'
      ];
    }
    return [
      'Cosmic Explorer',
      'Space Cadet',
      'Robotics Architect',
      'Circuit Engineer',
      'Astro Physicist',
      'Photon Wizard',
      'STEM Pioneer',
      'Quantum Voyager'
    ];
  }, [activeZone]);

  const defaultTagline = activeZone === 'adults'
    ? 'Executive Tactician'
    : activeZone === 'seniors'
    ? 'Mindful Sage'
    : 'Cosmic Explorer';

  const {
    displayName,
    avatar,
    tagline,
    role,
    bio,
    totalStars,
    totalXp,
    level,
    streak,
    updateProfile
  } = useLiveUserStats(activeZone);

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(displayName);
  const [editAvatar, setEditAvatar] = useState(avatar || '🚀');
  const [editTagline, setEditTagline] = useState(tagline || role || defaultTagline);
  const [editBio, setEditBio] = useState(bio);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Sync initial state when stats update
  useEffect(() => {
    setEditName(displayName);
    setEditAvatar(avatar || '🚀');
    setEditTagline(tagline || role || defaultTagline);
    setEditBio(bio);
  }, [displayName, avatar, tagline, role, bio, defaultTagline]);

  const handleSave = (e) => {
    e.preventDefault();
    const finalAvatar = editAvatar || '🚀';
    const finalName = formatPersonName(editName.trim() || 'Jagadeesh Pinniboina');
    const finalTagline = (editTagline.trim() || defaultTagline);
    const finalBio = editBio || (
      activeZone === 'adults'
        ? 'Executive conditioning and high-velocity systems reasoning across SparkoMind.'
        : activeZone === 'seniors'
        ? 'Mindful vitality and serene memory recall across SparkoMind.'
        : 'Space Cadet exploring cognitive STEM labs across SparkoMind.'
    );

    updateProfile({
      name: finalName,
      avatar: finalAvatar,
      tagline: finalTagline,
      role: finalTagline,
      bio: finalBio
    });

    setIsEditing(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3500);
  };

  const currentBadgeInfo = AVATAR_BADGES.find(
    (b) => b.emoji === (isEditing ? editAvatar : (avatar || '🚀'))
  ) || AVATAR_BADGES[0];

  // ==========================================================================
  // GENUINE COGNITIVE APTITUDE INDEX COMPUTED DYNAMICALLY FROM REAL GAMEPLAY
  // Starts strictly at 0% when no levels are cleared yet and rises genuinely!
  // ==========================================================================
  const cognitiveDimensions = useMemo(() => {
    const email = getActiveUserEmail();
    const account = getAccountProgress(email);
    const zoneData = (account.zones && account.zones[activeZone]) || {};
    const completed = zoneData.completedLevels || {};

    const calcScore = (cleared) => {
      if (cleared === 0) return 0;
      const xpBonus = Math.min(15, Math.round(((zoneData.xp || 0) / 3000) * 15));
      return Math.min(100, Math.round((cleared / 5) * 80 + xpBonus));
    };

    if (activeZone === 'adults') {
      const neuroList = completed['neuro-matrix'] || [];
      const chronoList = completed['chrono-reflex'] || [];
      const sudokuList = completed['neon-sudoku'] || [];
      const crownList = completed['crown-grid'] || [];

      const neuroCleared = Math.min(5, Array.isArray(neuroList) ? neuroList.length : 0);
      const chronoCleared = Math.min(5, Array.isArray(chronoList) ? chronoList.length : 0);
      const sudokuCleared = Math.min(5, Array.isArray(sudokuList) ? sudokuList.length : 0);
      const crownCleared = Math.min(5, Array.isArray(crownList) ? crownList.length : 0);
      const totalCleared = neuroCleared + chronoCleared + sudokuCleared + crownCleared;

      const starsBonus = Math.min(15, Math.round(((zoneData.stars || 0) / 100) * 15));
      const xpBonus = Math.min(15, Math.round(((zoneData.xp || 0) / 3000) * 15));

      const overallScore = totalCleared === 0
        ? 0
        : Math.min(100, Math.round((totalCleared / 20) * 75 + starsBonus + Math.round(xpBonus / 2)));

      return [
        {
          dimension: 'Spatial Working Memory & Rotation',
          lab: 'NeuroMatrix Memory Core',
          clearedText: neuroCleared > 0 ? `⚡ ${neuroCleared}/5 Drills Cleared` : 'Not Started (0/5)',
          score: calcScore(neuroCleared),
          icon: Brain,
          color: '#06B6D4'
        },
        {
          dimension: 'Inhibitory Control & Latency',
          lab: 'ChronoReflex Latency Arena',
          clearedText: chronoCleared > 0 ? `⚡ ${chronoCleared}/5 Speeds Cleared` : 'Not Started (0/5)',
          score: calcScore(chronoCleared),
          icon: Zap,
          color: '#10B981'
        },
        {
          dimension: 'Deductive Systems Logic',
          lab: 'Neon Sudoku Deductive Matrix',
          clearedText: sudokuCleared > 0 ? `⚡ ${sudokuCleared}/5 Matrices Solved` : 'Not Started (0/5)',
          score: calcScore(sudokuCleared),
          icon: Cpu,
          color: '#38BDF8'
        },
        {
          dimension: 'Spatial Constraint Elimination',
          lab: 'Crown Grid Spatial Arena',
          clearedText: crownCleared > 0 ? `⚡ ${crownCleared}/5 Territories Cleared` : 'Not Started (0/5)',
          score: calcScore(crownCleared),
          icon: Award,
          color: '#F59E0B'
        },
        {
          dimension: 'Integrated Executive Acuity Index',
          lab: 'Adults Neuro-Lab Performance Core',
          clearedText: totalCleared > 0 ? `⚡ ${totalCleared}/20 Protocols Mastered` : '0/20 Protocols (Awaiting Calibration)',
          score: overallScore,
          icon: Shield,
          color: '#EC4899'
        }
      ];
    }

    if (activeZone === 'seniors') {
      const heritageList = completed['heritage-match'] || [];
      const zipList = completed['golden-zip'] || [];
      const quiltList = completed['quilt-patches'] || [];
      const timberList = completed['timber-unbolt'] || [];

      const heritageCleared = Math.min(5, Array.isArray(heritageList) ? heritageList.length : 0);
      const zipCleared = Math.min(5, Array.isArray(zipList) ? zipList.length : 0);
      const quiltCleared = Math.min(5, Array.isArray(quiltList) ? quiltList.length : 0);
      const timberCleared = Math.min(5, Array.isArray(timberList) ? timberList.length : 0);
      const totalCleared = heritageCleared + zipCleared + quiltCleared + timberCleared;

      const starsBonus = Math.min(15, Math.round(((zoneData.stars || 0) / 100) * 15));
      const xpBonus = Math.min(15, Math.round(((zoneData.xp || 0) / 3000) * 15));

      const overallScore = totalCleared === 0
        ? 0
        : Math.min(100, Math.round((totalCleared / 20) * 75 + starsBonus + Math.round(xpBonus / 2)));

      return [
        {
          dimension: 'Visual Recall & Nature Motifs',
          lab: 'Heritage Match Memory Garden',
          clearedText: heritageCleared > 0 ? `🌿 ${heritageCleared}/5 Pairs Cleared` : 'Not Started (0/5)',
          score: calcScore(heritageCleared),
          icon: Sparkles,
          color: '#F59E0B'
        },
        {
          dimension: 'Continuous Flow & Sequencing',
          lab: 'Golden Zip Harmonious Pathway',
          clearedText: zipCleared > 0 ? `🌿 ${zipCleared}/5 Walks Cleared` : 'Not Started (0/5)',
          score: calcScore(zipCleared),
          icon: Compass,
          color: '#10B981'
        },
        {
          dimension: 'Spatial Harmony & Tactile Logic',
          lab: 'Quilt Patches Heirloom Studio',
          clearedText: quiltCleared > 0 ? `🌿 ${quiltCleared}/5 Quilts Stitched` : 'Not Started (0/5)',
          score: calcScore(quiltCleared),
          icon: Layers,
          color: '#A855F7'
        },
        {
          dimension: 'Dexterity & Joinery Mechanics',
          lab: 'Timber Unbolt Serene Workshop',
          clearedText: timberCleared > 0 ? `🌿 ${timberCleared}/5 Joinery Cleared` : 'Not Started (0/5)',
          score: calcScore(timberCleared),
          icon: CheckCircle2,
          color: '#38BDF8'
        },
        {
          dimension: 'Holistic Mindful Vitality Index',
          lab: 'Senior Sanctuary Vitality Core',
          clearedText: totalCleared > 0 ? `🌿 ${totalCleared}/20 Activities Cleared` : '0/20 Activities (Awaiting Gentle Start)',
          score: overallScore,
          icon: Award,
          color: '#EC4899'
        }
      ];
    }

    // Default: Kids Zone
    const botList = completed['bot-script'] || [];
    const circuitList = completed['circuit-connect'] || [];
    const gravityList = completed['gravity-sling'] || [];
    const colorList = completed['color-lab'] || [];

    const botCleared = Math.min(5, Array.isArray(botList) ? botList.length : 0);
    const circuitCleared = Math.min(5, Array.isArray(circuitList) ? circuitList.length : 0);
    const gravityCleared = Math.min(5, Array.isArray(gravityList) ? gravityList.length : 0);
    const colorCleared = Math.min(5, Array.isArray(colorList) ? colorList.length : 0);
    const totalCleared = botCleared + circuitCleared + gravityCleared + colorCleared;

    const starsBonus = Math.min(15, Math.round(((zoneData.stars || 0) / 100) * 15));
    const xpBonus = Math.min(15, Math.round(((zoneData.xp || 0) / 3000) * 15));

    const overallScore = totalCleared === 0
      ? 0
      : Math.min(100, Math.round((totalCleared / 20) * 75 + starsBonus + Math.round(xpBonus / 2)));

    return [
      {
        dimension: 'Algorithmic Sequence & Code',
        lab: 'BotScript Robotics & AI Lab',
        clearedText: botCleared > 0 ? `⭐ ${botCleared}/5 Missions Cleared` : 'Not Started (0/5)',
        score: calcScore(botCleared),
        icon: Cpu,
        color: '#38BDF8'
      },
      {
        dimension: 'Working Memory & Logic Conduits',
        lab: 'Circuit Connect Logic Lab',
        clearedText: circuitCleared > 0 ? `⭐ ${circuitCleared}/5 Circuits Cleared` : 'Not Started (0/5)',
        score: calcScore(circuitCleared),
        icon: Brain,
        color: '#F59E0B'
      },
      {
        dimension: 'Spatial Reasoning & Orbital Physics',
        lab: 'Gravity Sling Astrophysics Lab',
        clearedText: gravityCleared > 0 ? `⭐ ${gravityCleared}/5 Orbits Cleared` : 'Not Started (0/5)',
        score: calcScore(gravityCleared),
        icon: Compass,
        color: '#A855F7'
      },
      {
        dimension: 'Photon Wave & Color Synthesis',
        lab: 'Color Lab Quantum Chemistry Lab',
        clearedText: colorCleared > 0 ? `⭐ ${colorCleared}/5 Syntheses Cleared` : 'Not Started (0/5)',
        score: calcScore(colorCleared),
        icon: Sparkles,
        color: '#10B981'
      },
      {
        dimension: 'Integrated STEM Cognitive Aptitude',
        lab: 'Kids Universe Holistic STEM Index',
        clearedText: totalCleared > 0 ? `⭐ ${totalCleared}/20 Overall Quests Cleared` : '0/20 Quests (Awaiting First Launch)',
        score: overallScore,
        icon: Rocket,
        color: '#EC4899'
      }
    ];
  }, [activeZone, totalStars, totalXp]);

  return (
    <div className={styles.container}>
      {/* 1. Header Row */}
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.pageTitle}>
            <User size={28} className={styles.userIcon} />
            <span>My Profile & Cognitive Identity</span>
          </h1>
          <p className={styles.pageSubtitle}>
            Manage your personal learner identity, avatar badge, role tagline, and genuine cognitive index.
          </p>
        </div>

        {saveSuccess && (
          <div className={styles.toastSuccess}>
            <CheckCircle2 size={18} />
            <span>Profile updated & synchronized live across SparkoMind!</span>
          </div>
        )}
      </div>

      {/* 2. Main Profile Card */}
      <div className={styles.profileCard}>
        <div className={styles.profileHeader}>
          {/* Glowing Avatar Display Badge */}
          <div className={styles.avatarContainer}>
            <AvatarRenderer
              avatar={isEditing ? editAvatar : avatar}
              name={isEditing ? editName : displayName}
              size="xl"
              shape="rounded"
            />
          </div>

          {/* User Details & Edit Form */}
          <div className={styles.profileDetails}>
            {!isEditing ? (
              <>
                <div className={styles.nameRow}>
                  <div className={styles.nameLockup}>
                    <h2 className={styles.profileName}>{displayName}</h2>
                    <span className={styles.avatarTag}>
                      {currentBadgeInfo.emoji} {tagline || role || currentBadgeInfo.label}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className={styles.editBtn}
                    title="Edit Display Name, Avatar Badge, Role & Bio"
                  >
                    <Edit3 size={16} />
                    <span>Edit Profile</span>
                  </button>
                </div>

                <div className={styles.badgeRow}>
                  <span className={styles.rankBadge}>Level {level} Space Pioneer</span>
                  <span className={styles.statsPill}>⭐ {totalStars} Wonder Stars</span>
                  <span className={styles.statsPill}>⚡ {totalXp} XP</span>
                  <span className={styles.statsPill}>🔥 {streak} Day Streak</span>
                </div>

                <p className={styles.bioText}>
                  {bio || 'Cadet exploring cognitive STEM labs across SparkoMind.'}
                </p>
              </>
            ) : (
              <form onSubmit={handleSave} className={styles.editForm}>
                {/* Visual Avatar Badge Picker (All 9 Cosmic Badges) */}
                <div className={styles.badgePickerSection}>
                  <label className={styles.pickerLabel}>
                    <Sparkles size={14} style={{ color: '#38BDF8' }} />
                    <span>Choose Your Cognitive Avatar Badge:</span>
                  </label>
                  <div className={styles.badgeGrid}>
                    {AVATAR_BADGES.map((badge) => {
                      const isSelected = editAvatar === badge.emoji;
                      return (
                        <button
                          key={badge.id}
                          type="button"
                          className={`${styles.badgeCard} ${isSelected ? styles.badgeCardActive : ''}`}
                          onClick={() => setEditAvatar(badge.emoji)}
                        >
                          <span className={styles.badgeCardEmoji}>{badge.emoji}</span>
                          <div className={styles.badgeCardContent}>
                            <span className={styles.badgeCardTitle}>{badge.label}</span>
                            <span className={styles.badgeCardSubtitle}>{badge.subtitle}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Display Name */}
                <div className={styles.formGroup}>
                  <label className={styles.fieldLabel}>Learner Display Name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className={styles.textInput}
                    placeholder="Enter your name or cadet codename..."
                    required
                  />
                </div>

                {/* Role / Tagline */}
                <div className={styles.formGroup}>
                  <label className={styles.fieldLabel}>Learner Role / Tagline</label>
                  <input
                    type="text"
                    value={editTagline}
                    onChange={(e) => setEditTagline(e.target.value)}
                    className={styles.textInput}
                    placeholder="e.g. Space Cadet, Cosmic Explorer, Robotics Architect..."
                  />
                  <div className={styles.roleChipRow}>
                    {roleSuggestions.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setEditTagline(tag)}
                        className={`${styles.roleChip} ${editTagline === tag ? styles.roleChipActive : ''}`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Explorer Bio */}
                <div className={styles.formGroup}>
                  <label className={styles.fieldLabel}>Explorer Bio</label>
                  <textarea
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    className={styles.textArea}
                    rows="2"
                    placeholder="Briefly describe your cognitive learning mission..."
                  />
                </div>

                <div className={styles.formActionRow}>
                  <button type="submit" className={styles.saveBtn}>
                    <Save size={16} />
                    <span>Save & Update Everywhere</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditName(displayName);
                      setEditAvatar(avatar || '🚀');
                      setEditTagline(tagline || role || defaultTagline);
                      setEditBio(bio);
                      setIsEditing(false);
                    }}
                    className={styles.cancelBtn}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Live Milestone Numbers Strip */}
        <div className={styles.metricStrip}>
          <div className={styles.stripItem}>
            <span className={styles.stripLabel}>
              {activeZone === 'seniors' ? 'Serenity Stars' : activeZone === 'adults' ? 'Neuro Stars' : 'Wonder Stars'}
            </span>
            <span className={styles.stripValue}>⭐ {totalStars}</span>
          </div>
          <div className={styles.stripItem}>
            <span className={styles.stripLabel}>
              {activeZone === 'seniors' ? 'Vitality Points' : 'Experience Points'}
            </span>
            <span className={styles.stripValue}>⚡ {totalXp} XP</span>
          </div>
          <div className={styles.stripItem}>
            <span className={styles.stripLabel}>Cognitive Level</span>
            <span className={styles.stripValue}>Tier {level}</span>
          </div>
          <div className={styles.stripItem}>
            <span className={styles.stripLabel}>Active Streak</span>
            <span className={styles.stripValue}>🔥 {streak} Days</span>
          </div>
        </div>
      </div>

      {/* 3. Parent Progress & Screen-Time Summary Card — KIDS UNIVERSE EXCLUSIVE */}
      {activeZone === 'kids' && <ParentTimeSummaryCard />}

      {/* 4. Genuine Cognitive Aptitude Index (Multi-dimensional skill diagnostics calculated from active gameplay) */}
      <div className={styles.radarCard}>
        <div className={styles.radarHeader}>
          <h2 className={styles.radarTitle}>
            <BarChart2 size={22} style={{ color: '#38BDF8' }} />
            <span>Cognitive Aptitude Index</span>
          </h2>
          <span className={styles.radarSub}>
            Multi-dimensional skill diagnostics calculated dynamically from your actual completed levels, stars & XP
          </span>
        </div>

        <div className={styles.dimensionsList}>
          {cognitiveDimensions.map((dim) => {
            const Icon = dim.icon;

            return (
              <div key={dim.dimension} className={styles.dimRow}>
                <div className={styles.dimInfo}>
                  <div className={styles.dimIconBox} style={{ background: `${dim.color}22`, color: dim.color }}>
                    <Icon size={18} />
                  </div>
                  <div className={styles.dimNames}>
                    <span className={styles.dimName}>{dim.dimension}</span>
                    <span className={styles.dimSubtitle}>
                      {dim.lab} • <strong style={{ color: dim.score > 0 ? '#CBD5E1' : '#64748B' }}>{dim.clearedText}</strong>
                    </span>
                  </div>
                </div>

                <div className={styles.dimMeter}>
                  <div className={styles.meterTrack}>
                    <div
                      className={styles.meterFill}
                      style={{
                        width: `${dim.score}%`,
                        background: dim.score > 0 ? dim.color : 'rgba(255, 255, 255, 0.1)'
                      }}
                    />
                  </div>
                  <span
                    className={styles.dimScore}
                    style={{ color: dim.score > 0 ? dim.color : '#64748B' }}
                  >
                    {dim.score}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
