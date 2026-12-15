import React, { useEffect } from 'react';
import { Star, ArrowRight, RotateCcw, Trophy, Sparkles, CheckCircle2 } from 'lucide-react';
import styles from './LevelVictoryModal.module.css';

/**
 * Returns zone-tailored copy and badges based on the active zone and star rating (1★, 2★, 3★).
 */
export const getZoneVictoryData = (zone = 'kids', level = 1, stars = 3, maxLevels = 5, gameTitle = '') => {
  const isFinalLevel = level >= maxLevels;
  const cleanGameTitle = gameTitle ? gameTitle.split(':')[0].trim() : '';

  // Kids Universe: warm, encouraging, friendly mentor voice
  if (zone === 'kids') {
    const gameName = cleanGameTitle || 'the game';
    if (stars >= 3) {
      return {
        badgeIcon: '🌟',
        badgeText: 'Terrific Job! (3/3 Stars)',
        badgeColor: '#F59E0B',
        badgeBg: 'rgba(245, 158, 11, 0.18)',
        badgeBorder: 'rgba(245, 158, 11, 0.45)',
        title: isFinalLevel ? 'You Did It! All Levels Complete!' : 'Brilliant Job!',
        subtitle: isFinalLevel 
          ? `You finished every single level of ${gameName}! You should be so proud of your hard work and great thinking.`
          : `You sailed through Level ${level} with all 3 stars! That was super sharp thinking.`,
        bannerEmoji: '🌟',
        nextButtonText: isFinalLevel ? 'Finish' : `Continue to Level ${level + 1}`,
        replayButtonText: 'Play Again'
      };
    } else if (stars === 2) {
      return {
        badgeIcon: '⭐',
        badgeText: 'Great Effort! (2/3 Stars)',
        badgeColor: '#38BDF8',
        badgeBg: 'rgba(56, 189, 248, 0.18)',
        badgeBorder: 'rgba(56, 189, 248, 0.45)',
        title: isFinalLevel ? 'Quest Complete! Well Done!' : 'Nicely Done!',
        subtitle: isFinalLevel
          ? `You finished all ${maxLevels} levels of ${gameName}! That's wonderful effort all the way through.`
          : `You worked through Level ${level} really well! You're just a little step away from all 3 stars if you want to try once more.`,
        bannerEmoji: '⭐',
        nextButtonText: isFinalLevel ? 'Finish' : `Continue to Level ${level + 1}`,
        replayButtonText: 'Try for 3 Stars'
      };
    } else {
      return {
        badgeIcon: '✨',
        badgeText: 'Level Cleared! (1/3 Stars)',
        badgeColor: '#A855F7',
        badgeBg: 'rgba(168, 85, 247, 0.18)',
        badgeBorder: 'rgba(168, 85, 247, 0.45)',
        title: isFinalLevel ? 'You Made It to the Finish!' : 'Good Job!',
        subtitle: isFinalLevel
          ? `You made it all the way through the final level! Keep playing to see if you can pick up even more stars.`
          : `You made it through Level ${level}! Keep practicing—your brain learns something new every time you play.`,
        bannerEmoji: '✨',
        nextButtonText: isFinalLevel ? 'Finish' : `Continue to Level ${level + 1}`,
        replayButtonText: 'Try Again'
      };
    }
  }

  // Adults Neuro-Lab: calm, clear, focused feedback on steady improvement
  if (zone === 'adults') {
    const drillName = cleanGameTitle || 'this challenge';
    if (stars >= 3) {
      return {
        badgeIcon: '⚡',
        badgeText: 'Clean Focus (3/3 Stars)',
        badgeColor: '#06B6D4',
        badgeBg: 'rgba(6, 182, 212, 0.18)',
        badgeBorder: 'rgba(6, 182, 212, 0.45)',
        title: isFinalLevel ? 'All Levels Completed' : 'Sharp Work',
        subtitle: isFinalLevel
          ? `You completed all ${maxLevels} levels of ${drillName} with high accuracy and steady focus. Excellent consistency throughout.`
          : `Clean execution and great rhythm on Level ${level}. Everything clicked into place smoothly.`,
        bannerEmoji: '⚡',
        nextButtonText: isFinalLevel ? 'Finish' : `Continue to Level ${level + 1}`,
        replayButtonText: 'Replay Level'
      };
    } else if (stars === 2) {
      return {
        badgeIcon: '🎯',
        badgeText: 'Solid Run (2/3 Stars)',
        badgeColor: '#6366F1',
        badgeBg: 'rgba(99, 102, 241, 0.18)',
        badgeBorder: 'rgba(99, 102, 241, 0.45)',
        title: isFinalLevel ? 'Drill Completed' : 'Well Handled',
        subtitle: isFinalLevel
          ? `You reached the end of ${drillName} with solid consistency. A quick replay can turn those remaining rounds into 3 stars.`
          : `Good consistency across Level ${level}. With a slightly quicker pace or tighter moves, you can turn this into a 3-star run.`,
        bannerEmoji: '🎯',
        nextButtonText: isFinalLevel ? 'Finish' : `Continue to Level ${level + 1}`,
        replayButtonText: 'Replay for 3 Stars'
      };
    } else {
      return {
        badgeIcon: '🔷',
        badgeText: 'Level Complete (1/3 Stars)',
        badgeColor: '#3B82F6',
        badgeBg: 'rgba(59, 130, 246, 0.18)',
        badgeBorder: 'rgba(59, 130, 246, 0.45)',
        title: isFinalLevel ? 'Final Level Cleared' : 'Level Cleared',
        subtitle: isFinalLevel
          ? `You pushed through to complete the final level. A fresh run with a steady tempo will help lift your score.`
          : `You worked through a tricky setup on Level ${level}. A quick replay with fresh eyes will help tighten your pacing.`,
        bannerEmoji: '🔷',
        nextButtonText: isFinalLevel ? 'Finish' : `Continue to Level ${level + 1}`,
        replayButtonText: 'Replay Level'
      };
    }
  }

  // Senior Sanctuary: warm, respectful, unhurried, comfortable tone
  const activityName = cleanGameTitle || 'this activity';
  if (stars >= 3) {
    return {
      badgeIcon: '🌸',
      badgeText: 'Wonderful Focus (3/3 Stars)',
      badgeColor: '#10B981',
      badgeBg: 'rgba(16, 185, 129, 0.18)',
      badgeBorder: 'rgba(16, 185, 129, 0.45)',
      title: isFinalLevel ? 'Congratulations, All Levels Complete' : 'Beautifully Done',
      subtitle: isFinalLevel
        ? `A real pleasure from start to finish. You completed every level of ${activityName} with steady patience and clear thinking.`
        : `You solved Level ${level} with calm, steady focus. A very enjoyable and satisfying round.`,
      bannerEmoji: '🌸',
      nextButtonText: isFinalLevel ? 'Finish' : `Continue to Level ${level + 1}`,
      replayButtonText: 'Play Again'
    };
  } else if (stars === 2) {
    return {
      badgeIcon: '🍃',
      badgeText: 'Lovely Effort (2/3 Stars)',
      badgeColor: '#F59E0B',
      badgeBg: 'rgba(245, 158, 11, 0.18)',
      badgeBorder: 'rgba(245, 158, 11, 0.45)',
      title: isFinalLevel ? 'Wonderful Journey Completed' : 'Very Nicely Done',
      subtitle: isFinalLevel
        ? `You completed the full journey with grace and care. You can always revisit any level whenever you wish.`
        : `You took your time and found a comfortable rhythm through Level ${level}. Keep this gentle momentum going.`,
      bannerEmoji: '🍃',
      nextButtonText: isFinalLevel ? 'Finish' : `Continue to Level ${level + 1}`,
      replayButtonText: 'Play Again'
    };
  } else {
    return {
      badgeIcon: '🌼',
      badgeText: 'Level Complete (1/3 Stars)',
      badgeColor: '#14B8A6',
      badgeBg: 'rgba(20, 184, 166, 0.18)',
      badgeBorder: 'rgba(20, 184, 166, 0.45)',
      title: isFinalLevel ? 'A Relaxing Journey Completed' : 'Steady Progress',
      subtitle: isFinalLevel
        ? `You saw the journey through to the end at your own comfortable pace. That patient persistence is wonderful.`
        : `You saw it through to the end at your own comfortable pace. Taking your time keeps the mind relaxed and sharp.`,
      bannerEmoji: '🌼',
      nextButtonText: isFinalLevel ? 'Finish' : `Continue to Level ${level + 1}`,
      replayButtonText: 'Try Again'
    };
  }
};

/**
 * Universal Star-Based Zone-Tailored Level Complete Modal
 * Automatically customizes voice, badge, stars, and actions across Kids, Adults, and Seniors
 */
export const LevelVictoryModal = ({
  isOpen = false,
  zone = 'kids',
  gameTitle = '',
  level = 1,
  maxLevels = 5,
  stars = 3,
  stats = [],
  onNextLevel,
  onReplay,
  onExit
}) => {
  // Normalize safe star count (1 to 3)
  const safeStars = Math.max(1, Math.min(3, typeof stars === 'number' ? stars : 3));

  // Determine active zone: normalize string
  const activeZone = ['kids', 'adults', 'seniors'].includes(zone) ? zone : 'kids';

  // Retrieve tailored copy, badges and button text
  const victoryData = getZoneVictoryData(activeZone, level, safeStars, maxLevels, gameTitle);

  // Keyboard navigation support: Enter/Space advances, R or Escape replays
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        onNextLevel?.();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        onReplay?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onNextLevel, onReplay]);

  if (!isOpen) return null;

  const zoneClass = styles[`zone_${activeZone}`] || styles.zone_kids;

  return (
    <div className={styles.modalBackdrop} role="dialog" aria-modal="true" aria-label="Level Complete">
      <div className={`${styles.victoryModal} ${zoneClass}`} draggable={false}>
        {/* Ambient Radial Aura */}
        <div className={styles.ambientGlow} />

        {/* Trophy Badge */}
        <div className={styles.trophyCircle} draggable={false}>
          <span>{victoryData.bannerEmoji}</span>
        </div>

        {/* Badge Pill */}
        <div
          className={styles.voiceBadge}
          style={{
            color: victoryData.badgeColor,
            background: victoryData.badgeBg,
            border: `1px solid ${victoryData.badgeBorder}`
          }}
        >
          <span>{victoryData.badgeIcon}</span>
          <span>{victoryData.badgeText}</span>
        </div>

        {/* Star Rating Display */}
        <div className={styles.starRatingRow} aria-label={`${safeStars} of 3 Stars Earned`}>
          {[1, 2, 3].map((starIdx) => {
            const isFilled = starIdx <= safeStars;
            return (
              <span
                key={starIdx}
                className={`${styles.starItem} ${isFilled ? styles.starFilled : styles.starEmpty}`}
              >
                ★
              </span>
            );
          })}
        </div>

        {/* Zone-Tailored Title and Description */}
        <div className={styles.titleLockup}>
          <h2 className={styles.victoryTitle}>{victoryData.title}</h2>
          <p className={styles.victorySubtitle}>{victoryData.subtitle}</p>
        </div>

        {/* Stats Grid */}
        {stats && stats.length > 0 && (
          <div className={styles.statsGrid}>
            {stats.map((item, idx) => (
              <div key={idx} className={styles.statCard}>
                <span className={styles.statVal}>{item.value}</span>
                <span className={styles.statLbl}>{item.label}</span>
              </div>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <div className={styles.modalActions}>
          <button
            type="button"
            onClick={onReplay}
            className={styles.replayBtn}
            title={`Replay Level ${level}`}
          >
            <RotateCcw size={16} />
            <span>{victoryData.replayButtonText}</span>
          </button>

          <button
            type="button"
            onClick={onNextLevel}
            className={styles.continueBtn}
            autoFocus
            title={victoryData.nextButtonText}
          >
            <span>{victoryData.nextButtonText}</span>
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default LevelVictoryModal;
