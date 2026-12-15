import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Search, Play, CheckCircle2, Cpu, Sparkles } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useKidsScreenTime } from '../../utils/kidsScreenTime.js';
import { getUnlockedLevel } from '../../utils/gameProgression.js';
import { getActiveZone } from '../../utils/userStats.js';
import { BreakTimeCompleteScreen } from '../../components/common/KidsScreenTime/KidsScreenTimeComponents.jsx';
import { KIDS_GAMES } from '../../data/kidsGamesData.js';
import { ADULTS_GAMES } from '../../data/adultsGamesData.js';
import { SENIORS_GAMES } from '../../data/seniorsGamesData.js';
import styles from './GamesLibrary.module.css';

export const GamesLibrary = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { demographic } = useTheme();

  // Strict dynamic detection of active zone using getActiveZone() with route fallbacks
  const zoneDetected = getActiveZone();
  const isSeniors =
    location.pathname.includes('/seniors') ||
    searchParams.get('zone') === 'seniors' ||
    zoneDetected === 'seniors';

  const isAdults = 
    !isSeniors && (
      location.pathname.includes('/adults') || 
      searchParams.get('zone') === 'adults' || 
      zoneDetected === 'adults'
    );

  const activeZone = isSeniors ? 'seniors' : isAdults ? 'adults' : 'kids';
  const { isTimeExpired } = useKidsScreenTime();
  const [showBreakLockModal, setShowBreakLockModal] = useState(false);

  // Strict isolated game dataset per demographic zone with array guards
  const rawGames = useMemo(() => {
    if (isSeniors) return Array.isArray(SENIORS_GAMES) ? SENIORS_GAMES : [];
    if (isAdults) return Array.isArray(ADULTS_GAMES) ? ADULTS_GAMES : [];
    return Array.isArray(KIDS_GAMES) ? KIDS_GAMES : [];
  }, [isSeniors, isAdults]);

  // Filter Categories
  const categories = useMemo(() => {
    if (isSeniors) {
      return ['All', 'Visual Memory', 'Focus & Flow', 'Spatial Harmony', 'Tactile Physics'];
    }
    if (isAdults) {
      return ['All', 'Working Memory', 'Executive Focus', 'Systems Logic', 'Deductive Reasoning'];
    }
    return ['All', 'Robotics & AI', 'Logic & Engineering', 'Space & Physics', 'Creativity & Science'];
  }, [isSeniors, isAdults]);

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Reset category and search whenever the zone changes
  useEffect(() => {
    setSelectedCategory('All');
    setSearchQuery('');
  }, [activeZone]);

  // Robust Category Matching Helper
  const matchesCategory = (g, targetCategory) => {
    if (!g) return false;
    if (!targetCategory || targetCategory === 'All') return true;

    const target = String(targetCategory).toLowerCase().trim();
    const gCat = String(g.category || '').toLowerCase().trim();
    const categoriesList = Array.isArray(g.categories) ? g.categories.map((c) => String(c).toLowerCase().trim()) : [];
    const skillsList = Array.isArray(g.skills) ? g.skills.map((s) => String(s).toLowerCase().trim()) : [];

    // Direct match against category or categories array
    if (gCat === target || categoriesList.includes(target)) return true;

    // Check skills
    if (skillsList.some((s) => s === target || s.includes(target) || target.includes(s))) return true;

    // Adults Zone Mappings
    if (target === 'working memory' && (g.id === 'neuro-matrix' || gCat.includes('memory'))) return true;
    if (target === 'executive focus' && (g.id === 'chrono-reflex' || gCat.includes('focus'))) return true;
    if (target === 'systems logic' && (g.id === 'neon-sudoku' || gCat.includes('systems') || gCat.includes('logic'))) return true;
    if (target === 'deductive reasoning' && (g.id === 'crown-grid' || gCat.includes('deductive') || gCat.includes('reasoning') || gCat.includes('deduction'))) return true;

    // Seniors Zone Mappings
    if (target === 'visual memory' && (g.id === 'heritage-match' || gCat.includes('visual') || gCat.includes('memory'))) return true;
    if ((target === 'focus & flow' || target === 'mindful flow' || target === 'verbal fluency') && (g.id === 'golden-zip' || gCat.includes('flow') || gCat.includes('zip'))) return true;
    if ((target === 'spatial harmony' || target === 'auditory memory') && (g.id === 'quilt-patches' || gCat.includes('harmony') || gCat.includes('quilt') || gCat.includes('spatial'))) return true;
    if (target === 'tactile physics' && (g.id === 'timber-unbolt' || gCat.includes('physics') || gCat.includes('timber') || gCat.includes('unbolt'))) return true;

    // Kids Zone Mappings
    if (target === 'robotics & ai' && (g.id === 'bot-script' || gCat.includes('robot'))) return true;
    if (target === 'logic & engineering' && (g.id === 'circuit-connect' || gCat.includes('engineering') || gCat.includes('circuit'))) return true;
    if (target === 'space & physics' && (g.id === 'gravity-sling' || gCat.includes('space') || gCat.includes('physics') || gCat.includes('gravity'))) return true;
    if (target === 'creativity & science' && (g.id === 'color-lab' || gCat.includes('creativity') || gCat.includes('science') || gCat.includes('color'))) return true;

    return false;
  };

  // Filter games based on Category & Search Query with complete safety guards
  const filteredGames = useMemo(() => {
    if (!Array.isArray(rawGames)) return [];
    return rawGames.filter((g) => {
      if (!g) return false;

      // Category filter
      if (!matchesCategory(g, selectedCategory)) {
        return false;
      }

      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const title = String(g.title || '').toLowerCase();
        const tagline = String(g.tagline || '').toLowerCase();
        const skillsStr = (Array.isArray(g.skills) ? g.skills : []).join(' ').toLowerCase();
        if (!title.includes(q) && !tagline.includes(q) && !skillsStr.includes(q)) {
          return false;
        }
      }

      return true;
    });
  }, [rawGames, selectedCategory, searchQuery]);

  // Unified game launcher identical to Dashboard launch mechanics
  const handleLaunchGame = (gameId) => {
    if (!gameId) return;
    if (activeZone === 'kids' && isTimeExpired) {
      setShowBreakLockModal(true);
      return;
    }
    const targetLvl = getUnlockedLevel(gameId) || 1;
    const targetUrl = isSeniors
      ? `/dashboard/seniors/play/${gameId}?level=${targetLvl}`
      : isAdults
      ? `/dashboard/adults/play/${gameId}?level=${targetLvl}`
      : `/dashboard/kids/play/${gameId}?level=${targetLvl}`;
    navigate(targetUrl);
  };

  const accentColor = isSeniors ? '#10B981' : isAdults ? '#06B6D4' : '#F59E0B';

  return (
    <div className={styles.container}>
      {/* Top Banner */}
      <div className={styles.topBanner}>
        <div className={styles.headerText}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
            {isSeniors ? (
              <Sparkles size={22} style={{ color: '#10B981' }} />
            ) : isAdults ? (
              <Cpu size={22} style={{ color: '#06B6D4' }} />
            ) : (
              <Sparkles size={22} style={{ color: '#F59E0B' }} />
            )}
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                padding: '0.25rem 0.75rem',
                borderRadius: '8px',
                background: isSeniors ? 'rgba(16, 185, 129, 0.12)' : isAdults ? 'rgba(6, 182, 212, 0.12)' : 'rgba(245, 158, 11, 0.12)',
                color: accentColor,
                border: `1px solid ${isSeniors ? 'rgba(16, 185, 129, 0.35)' : isAdults ? 'rgba(6, 182, 212, 0.35)' : 'rgba(245, 158, 11, 0.35)'}`
              }}
            >
              {isSeniors
                ? 'Seniors Sanctuary • Mindful Vitality Core'
                : isAdults
                ? 'Adults Neuro-Lab • Cognitive Conditioning'
                : 'Kids Universe • STEM & AI Workspace'}
            </span>
          </div>

          <h1 className={styles.title}>
            {isSeniors
              ? 'Seniors Mindful Vitality Activities'
              : isAdults
              ? 'Adults Cognitive Conditioning Engines'
              : 'Kids Cognitive Research Labs'}
          </h1>
          <p className={styles.subtitle}>
            {isSeniors
              ? 'Tranquil cognitive exercises designed for relaxed memory recall, verbal sharpness, and sensory harmony with zero stress.'
              : isAdults
              ? 'High-velocity mental conditioning drills targeting working memory, executive focus, systems logic, and deductive reasoning.'
              : 'Explore the 4 Next-Gen STEM, AI, and systems reasoning labs with 5 progressive mission levels each.'}
          </p>
        </div>

        {/* Glassmorphic Search Bar */}
        <div className={styles.searchWrapper}>
          <Search size={18} className={styles.searchIcon} />
          <input
            type="text"
            placeholder={
              isSeniors
                ? 'Search mindful activities, memory, verbal...'
                : isAdults
                ? 'Search drills, skills, domains...'
                : 'Search labs, algorithms, skills...'
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={styles.searchInput}
            style={isSeniors ? { borderColor: 'rgba(16, 185, 129, 0.3)' } : isAdults ? { borderColor: 'rgba(6, 182, 212, 0.25)' } : {}}
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className={styles.filterPills}>
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`${styles.filterPill} ${isSelected ? styles.filterPillActive : ''}`}
              style={
                isSelected
                  ? isSeniors
                    ? {
                        background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.25) 0%, rgba(16, 185, 129, 0.2) 100%)',
                        color: '#FDE68A',
                        borderColor: '#F59E0B',
                        boxShadow: '0 0 16px rgba(245, 158, 11, 0.3)'
                      }
                    : isAdults
                    ? {
                        background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.25) 0%, rgba(16, 185, 129, 0.2) 100%)',
                        color: '#06B6D4',
                        borderColor: 'rgba(6, 182, 212, 0.7)',
                        boxShadow: '0 0 16px rgba(6, 182, 212, 0.3)'
                      }
                    : {}
                  : {}
              }
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Games Grid: Obsidian Dark Glass Cards */}
      {filteredGames.length === 0 ? (
        <div className={styles.emptyState}>
          <p>No cognitive engines found matching your criteria.</p>
          <button
            type="button"
            onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
            style={{
              marginTop: '0.85rem',
              padding: '0.45rem 1.15rem',
              borderRadius: '8px',
              border: `1px solid ${accentColor}`,
              background: 'transparent',
              color: accentColor,
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className={styles.gamesGrid}>
          {filteredGames.map((game) => (
            <div
              key={game.id}
              className={styles.gameCard}
              style={
                isSeniors
                  ? {
                      borderColor: 'rgba(16, 185, 129, 0.25)',
                      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)'
                    }
                  : isAdults
                  ? {
                      borderColor: 'rgba(6, 182, 212, 0.22)',
                      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)'
                    }
                  : {}
              }
            >
              <div>
                <div className={styles.cardHeader}>
                  <span
                    className={styles.emojiIcon}
                    role="img"
                    aria-label={game.title}
                    style={
                      isSeniors
                        ? {
                            background: 'radial-gradient(circle, rgba(16, 185, 129, 0.2) 0%, rgba(19, 32, 28, 0.8) 75%)',
                            border: '1px solid rgba(16, 185, 129, 0.4)',
                            borderRadius: '14px',
                            padding: '6px',
                            boxShadow: '0 0 16px rgba(16, 185, 129, 0.2)'
                          }
                        : isAdults
                        ? {
                            background: 'radial-gradient(circle, rgba(6, 182, 212, 0.2) 0%, rgba(15, 23, 42, 0.8) 75%)',
                            border: '1px solid rgba(6, 182, 212, 0.35)',
                            borderRadius: '14px',
                            padding: '6px',
                            boxShadow: '0 0 16px rgba(6, 182, 212, 0.2)'
                          }
                        : {}
                    }
                  >
                    {game.icon}
                  </span>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                    <span
                      className={styles.zoneBadge}
                      style={
                        isSeniors
                          ? {
                              background: 'rgba(16, 185, 129, 0.15)',
                              color: '#10B981',
                              border: '1px solid rgba(16, 185, 129, 0.35)'
                            }
                          : isAdults
                          ? {
                              background: 'rgba(6, 182, 212, 0.12)',
                              color: '#06B6D4',
                              border: '1px solid rgba(6, 182, 212, 0.35)'
                            }
                          : {}
                      }
                    >
                      {game.category}
                    </span>
                    <span style={{ fontSize: '0.68rem', color: '#94A3B8', fontWeight: 700 }}>
                      {game.targetAge}
                    </span>
                  </div>
                </div>

                <h3
                  className={styles.gameTitle}
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleLaunchGame(game.id)}
                >
                  {game.title}
                </h3>
                <p className={styles.gameDesc}>{game.tagline}</p>

                {/* Skills Row */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '0.75rem' }}>
                  {(Array.isArray(game.skills) ? game.skills : []).map((skill, sIdx) => {
                    const chipClass = isSeniors
                      ? styles.skillChipSeniors
                      : isAdults
                      ? styles.skillChipAdults
                      : styles.skillChipKids;
                    return (
                      <span key={sIdx} className={`${styles.skillChip} ${chipClass}`}>
                        <CheckCircle2 size={11} />
                        <span>{skill}</span>
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className={styles.cardFooter}>
                <span className={styles.levelsTag}>
                  ⭐ 5 Progressive Levels
                </span>

                <button
                  type="button"
                  onClick={() => handleLaunchGame(game.id)}
                  className={styles.playBtn}
                  style={
                    isSeniors
                      ? {
                          background: 'linear-gradient(135deg, #F59E0B 0%, #10B981 100%)',
                          color: '#0B1210',
                          boxShadow: '0 0 16px rgba(245, 158, 11, 0.35)'
                        }
                      : isAdults
                      ? {
                          background: 'linear-gradient(135deg, #06B6D4 0%, #0891B2 100%)',
                          color: '#04141E',
                          boxShadow: '0 0 16px rgba(6, 182, 212, 0.4)'
                        }
                      : {}
                  }
                >
                  <Play size={14} fill="currentColor" />
                  <span>{isSeniors ? 'Start Activity' : 'Launch'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showBreakLockModal && (
        <BreakTimeCompleteScreen
          onParentUnlock={() => setShowBreakLockModal(false)}
          onClose={() => setShowBreakLockModal(false)}
        />
      )}
    </div>
  );
};

export default GamesLibrary;
