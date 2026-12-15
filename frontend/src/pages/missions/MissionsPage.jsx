import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Target, Flame, Clock, CheckCircle2, Award, 
  Sparkles, Zap, ArrowRight, Play, RefreshCw, Star,
  Rocket, HeartHandshake
} from 'lucide-react';
import { useLiveUserStats, getActiveZone } from '../../utils/userStats.js';
import styles from './MissionsPage.module.css';

export const MissionsPage = () => {
  const location = useLocation();

  // Determine active zone from URL path -> storage -> default
  const activeZone = getActiveZone();

  const {
    displayName,
    totalStars,
    totalXp,
    level,
    streak,
    dailyMissions,
    weeklyQuests,
    zoneMissionsMeta,
    claimMission
  } = useLiveUserStats(activeZone);

  const [toastMessage, setToastMessage] = useState(null);

  const handleClaim = (mission) => {
    claimMission(mission.id, mission.xpReward, mission.starsReward);
    setToastMessage(`🎉 Claimed +${mission.xpReward} XP & ⭐ ${mission.starsReward} Stars!`);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const zoneBadgeText = zoneMissionsMeta?.badgeLabel || (
    activeZone === 'adults'
      ? '⚡ ADULTS NEURO-LAB MISSIONS'
      : activeZone === 'seniors'
      ? '🌿 SENIOR SANCTUARY MISSIONS'
      : '🚀 KIDS UNIVERSE MISSIONS'
  );

  const zoneBadgeColor = zoneMissionsMeta?.badgeColor || (
    activeZone === 'adults' ? '#06B6D4' : activeZone === 'seniors' ? '#10B981' : '#F59E0B'
  );
  const zoneBadgeBg = zoneMissionsMeta?.badgeBg || 'rgba(245, 158, 11, 0.12)';
  const zoneBadgeBorder = zoneMissionsMeta?.badgeBorder || 'rgba(245, 158, 11, 0.35)';

  return (
    <div className={styles.container}>
      {/* Toast Notification */}
      {toastMessage && (
        <div className={styles.toastBanner}>
          <Sparkles size={20} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.pageTitle}>
            <Target size={28} className={styles.targetIcon} style={{ color: zoneBadgeColor }} />
            <span>{zoneMissionsMeta?.zoneTitle || 'Daily Missions & Cognitive Quests'}</span>
          </h1>
          <p className={styles.pageSubtitle}>
            {zoneMissionsMeta?.zoneSubtitle || 'Complete targeted cognitive challenges every 24 hours to earn bonus XP, rank up, and harvest stars.'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          {/* Active Zone Badge Pill */}
          <div
            style={{
              padding: '0.45rem 1.15rem',
              borderRadius: '9999px',
              fontSize: '0.8rem',
              fontWeight: 800,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              color: zoneBadgeColor,
              background: zoneBadgeBg,
              border: `1px solid ${zoneBadgeBorder}`
            }}
          >
            {zoneBadgeText}
          </div>

          <div className={styles.statsConsole}>
            <div className={styles.statPill}>
              <span>⭐ {totalStars} Stars</span>
            </div>
            <div className={styles.statPill}>
              <span>⚡ {totalXp} XP</span>
            </div>
            <div className={styles.statPill}>
              <span>🔥 {streak} Streak</span>
            </div>
          </div>
        </div>
      </div>

      {/* 1. Daily Missions Section */}
      <section className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTitleRow}>
            <Clock size={20} style={{ color: zoneBadgeColor }} />
            <h2 className={styles.sectionTitle}>Daily Cognitive Missions</h2>
            <span className={styles.resetBadge}>Resets Daily at 00:00 UTC</span>
          </div>
        </div>

        <div className={styles.missionsGrid}>
          {dailyMissions && dailyMissions.map((mission) => {
            const isReady = mission.isReady;
            const isClaimed = mission.claimed;

            return (
              <div
                key={mission.id}
                className={`${styles.missionCard} ${isClaimed ? styles.cardClaimed : ''}`}
              >
                <div className={styles.cardTop}>
                  <div className={styles.rewardBadges}>
                    <span className={styles.xpBadge}>+{mission.xpReward} XP</span>
                    <span className={styles.starBadge}>⭐ +{mission.starsReward}</span>
                  </div>

                  <h3 className={styles.missionTitle}>
                    {mission.icon && <span style={{ marginRight: '6px' }}>{mission.icon}</span>}
                    {mission.title}
                  </h3>
                  <p className={styles.missionDesc}>{mission.desc}</p>

                  {/* Objective Live Progress Bar */}
                  <div className={styles.questProgress}>
                    <div className={styles.questLabelRow}>
                      <span>Objective Progress</span>
                      <span style={{ fontWeight: 800, color: isReady ? '#34D399' : '#CBD5E1' }}>
                        {mission.current} / {mission.target}
                      </span>
                    </div>
                    <div className={styles.track}>
                      <div
                        className={styles.fill}
                        style={{
                          width: `${mission.progressPercent}%`,
                          background: isReady ? 'linear-gradient(90deg, #10B981, #34D399)' : undefined
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div className={styles.cardActions}>
                  {mission.playLink && (
                    <Link to={mission.playLink} className={styles.launchLink} title="Launch Lab">
                      <Play size={14} fill="currentColor" />
                      <span>Launch</span>
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => isReady && !isClaimed && handleClaim(mission)}
                    disabled={isClaimed || !isReady}
                    className={`${styles.claimBtn} ${isClaimed ? styles.claimBtnClaimed : ''} ${!isReady ? styles.claimBtnDisabled : ''}`}
                  >
                    {isClaimed ? (
                      <>
                        <CheckCircle2 size={16} />
                        <span>Claimed</span>
                      </>
                    ) : isReady ? (
                      <>
                        <Sparkles size={16} />
                        <span>Claim Reward</span>
                      </>
                    ) : (
                      <span>In Progress ({mission.current}/{mission.target})</span>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Weekly Quests Section */}
      <section className={styles.sectionBlock}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTitleRow}>
            <Award size={20} style={{ color: '#F59E0B' }} />
            <h2 className={styles.sectionTitle}>Weekly Grand Quests</h2>
            <span className={styles.resetBadge}>Resets Every Monday</span>
          </div>
        </div>

        <div className={styles.weeklyGrid}>
          {weeklyQuests && weeklyQuests.map((quest) => {
            const isReady = quest.isReady;
            const isClaimed = quest.claimed;

            return (
              <div
                key={quest.id}
                className={`${styles.weeklyCard} ${isClaimed ? styles.cardClaimed : ''}`}
              >
                <div className={styles.weeklyTop}>
                  <div className={styles.rewardBadges}>
                    <span className={styles.xpBadge}>+{quest.xpReward} XP</span>
                    <span className={styles.starBadge}>⭐ +{quest.starsReward} Stars</span>
                  </div>

                  <h3 className={styles.missionTitle}>
                    {quest.icon && <span style={{ marginRight: '6px' }}>{quest.icon}</span>}
                    {quest.title}
                  </h3>
                  <p className={styles.missionDesc}>{quest.desc}</p>

                  <div className={styles.questProgress}>
                    <div className={styles.questLabelRow}>
                      <span>Objective Progress</span>
                      <span style={{ fontWeight: 800, color: isReady ? '#34D399' : '#CBD5E1' }}>
                        {quest.current} / {quest.target}
                      </span>
                    </div>
                    <div className={styles.track}>
                      <div
                        className={styles.fill}
                        style={{
                          width: `${quest.progressPercent}%`,
                          background: isReady ? 'linear-gradient(90deg, #10B981, #34D399)' : undefined
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div className={styles.cardActions}>
                  <button
                    type="button"
                    onClick={() => isReady && !isClaimed && handleClaim(quest)}
                    disabled={isClaimed || !isReady}
                    className={`${styles.claimBtn} ${isClaimed ? styles.claimBtnClaimed : ''} ${!isReady ? styles.claimBtnDisabled : ''}`}
                  >
                    {isClaimed ? (
                      <>
                        <CheckCircle2 size={16} />
                        <span>Claimed</span>
                      </>
                    ) : isReady ? (
                      <>
                        <Sparkles size={16} />
                        <span>Claim Reward</span>
                      </>
                    ) : (
                      <span>In Progress ({quest.current}/{quest.target})</span>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default MissionsPage;
