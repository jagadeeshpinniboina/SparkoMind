/**
 * Core Games Catalogue
 * Exactly 12 core zone games across Kids, Adults, and Seniors
 */
const games = [
  // ---------------- KIDS ZONE (4 Games) ----------------
  {
    title: 'BotScript',
    slug: 'bot-script',
    description: 'Snap together modular command blocks, sensor loops, and conditional branches to guide disaster rescue bots!',
    tagline: 'Snap together modular command blocks, sensor loops, and conditional branches to guide disaster rescue bots!',
    engine: 'SequenceCodeEngine',
    category: 'sequence',
    demographics: ['kids'],
    icon: 'Binary',
    color: '#8B5CF6',
    difficultyLevels: [
      { level: 1, title: 'Level 1: Linear Command Sequence', parTimeSeconds: 25 },
      { level: 2, title: 'Level 2: Loop Iterations (Repeat N)', parTimeSeconds: 30 },
      { level: 3, title: 'Level 3: Sensor Conditionals (If/Else)', parTimeSeconds: 35 },
      { level: 4, title: 'Level 4: Nested Loops & While Logic', parTimeSeconds: 40 },
      { level: 5, title: 'Level 5: Code Debugging & Optimization', parTimeSeconds: 45 }
    ]
  },
  {
    title: 'Circuit Connect',
    slug: 'circuit-connect',
    description: 'Rotate tiles to connect energy conduits and power up the starship!',
    tagline: 'Rotate tiles to connect energy conduits and power up the starship!',
    engine: 'GridMatrixEngine',
    category: 'spatial',
    demographics: ['kids'],
    icon: 'Grid',
    color: '#00F0FF',
    difficultyLevels: [
      { level: 1, title: 'Level 1: Spark Start', parTimeSeconds: 25 },
      { level: 2, title: 'Level 2: The Bend', parTimeSeconds: 30 },
      { level: 3, title: 'Level 3: Twin Crystals', parTimeSeconds: 35 },
      { level: 4, title: 'Level 4: Grid Surge', parTimeSeconds: 40 },
      { level: 5, title: 'Level 5: Master Reactor', parTimeSeconds: 45 }
    ]
  },
  {
    title: 'Gravity Sling',
    slug: 'gravity-sling',
    description: 'Plot satellite velocity vectors and execute gravitational slingshot assists around celestial bodies to reach the space station!',
    tagline: 'Plot satellite velocity vectors and execute gravitational slingshot assists around celestial bodies to reach the space station!',
    engine: 'SpatialPathEngine',
    category: 'spatial',
    demographics: ['kids'],
    icon: 'Compass',
    color: '#F59E0B',
    difficultyLevels: [
      { level: 1, title: 'Level 1: First Launch', parTimeSeconds: 25 },
      { level: 2, title: 'Level 2: Gravity Assist', parTimeSeconds: 30 },
      { level: 3, title: 'Level 3: Star Collector', parTimeSeconds: 35 },
      { level: 4, title: 'Level 4: Twin Worlds', parTimeSeconds: 40 },
      { level: 5, title: 'Level 5: Cosmic Gauntlet', parTimeSeconds: 45 }
    ]
  },
  {
    title: 'Color Lab',
    slug: 'color-lab',
    description: 'Mix glowing cosmic potions and blend light colors to power alien crystals!',
    tagline: 'Mix glowing cosmic potions and blend light colors to power alien crystals!',
    engine: 'ChoiceLogicEngine',
    category: 'logic',
    demographics: ['kids'],
    icon: 'Brain',
    color: '#EC4899',
    difficultyLevels: [
      { level: 1, title: 'Level 1: Rainbow Basics', parTimeSeconds: 25 },
      { level: 2, title: 'Level 2: Starlight Pastel', parTimeSeconds: 30 },
      { level: 3, title: 'Level 3: Ratio Magic', parTimeSeconds: 35 },
      { level: 4, title: 'Level 4: Cosmic Shades', parTimeSeconds: 40 },
      { level: 5, title: 'Level 5: Master Alchemist', parTimeSeconds: 45 }
    ]
  },

  // ---------------- ADULT ZONE (4 Games) ----------------
  {
    title: 'NeuroMatrix',
    slug: 'neuro-matrix',
    description: 'Memorize and reconstruct spatial patterns across rotating coordinate matrices.',
    tagline: 'Memorize and reconstruct spatial patterns across rotating coordinate matrices.',
    engine: 'GridMatrixEngine',
    category: 'memory',
    demographics: ['adults'],
    icon: 'Grid',
    color: '#06B6D4',
    difficultyLevels: [
      { level: 1, title: 'Level 1: Direct Recall', parTimeSeconds: 20 },
      { level: 2, title: 'Level 2: 90° Clockwise Shift', parTimeSeconds: 25 },
      { level: 3, title: 'Level 3: Counter-Clockwise Shift', parTimeSeconds: 30 },
      { level: 4, title: 'Level 4: Horizontal Mirror Flip', parTimeSeconds: 35 },
      { level: 5, title: 'Level 5: Sequential Chain', parTimeSeconds: 40 }
    ]
  },
  {
    title: 'ChronoReflex',
    slug: 'chrono-reflex',
    description: 'React under millisecond pressure as dynamic color-ink and rule switches test your focus.',
    tagline: 'React under millisecond pressure as dynamic color-ink and rule switches test your focus.',
    engine: 'ChoiceLogicEngine',
    category: 'logic',
    demographics: ['adults'],
    icon: 'Brain',
    color: '#10B981',
    difficultyLevels: [
      { level: 1, title: 'Level 1: Color Calibration', parTimeSeconds: 20 },
      { level: 2, title: 'Level 2: Stroop Conflict', parTimeSeconds: 20 },
      { level: 3, title: 'Level 3: Rule Switcher', parTimeSeconds: 25 },
      { level: 4, title: 'Level 4: Spatial Vector Conflict', parTimeSeconds: 25 },
      { level: 5, title: 'Level 5: Neuro Overdrive', parTimeSeconds: 30 }
    ]
  },
  {
    title: 'Neon Sudoku',
    slug: 'neon-sudoku',
    description: 'Solve high-speed 4×4 and 6×6 number matrices using pure row, column, and box deduction.',
    tagline: 'Solve high-speed 4×4 and 6×6 number matrices using pure row, column, and box deduction.',
    engine: 'GridMatrixEngine',
    category: 'logic',
    demographics: ['adults'],
    icon: 'Grid',
    color: '#06B6D4',
    difficultyLevels: [
      { level: 1, title: 'Level 1: Warmup Matrix', parTimeSeconds: 35 },
      { level: 2, title: 'Level 2: Speed Matrix', parTimeSeconds: 40 },
      { level: 3, title: 'Level 3: Expert Quadrant', parTimeSeconds: 45 },
      { level: 4, title: 'Level 4: Classic Arena', parTimeSeconds: 60 },
      { level: 5, title: 'Level 5: Grandmaster Matrix', parTimeSeconds: 75 }
    ]
  },
  {
    title: 'Crown Grid',
    slug: 'crown-grid',
    description: 'Place one crown per row, column, and color territory without letting any crowns touch.',
    tagline: 'Place one crown per row, column, and color territory without letting any crowns touch.',
    engine: 'GridMatrixEngine',
    category: 'spatial',
    demographics: ['adults'],
    icon: 'Grid',
    color: '#F59E0B',
    difficultyLevels: [
      { level: 1, title: 'Level 1: Starter Regions', parTimeSeconds: 30 },
      { level: 2, title: 'Level 2: Interlocking Zones', parTimeSeconds: 35 },
      { level: 3, title: 'Level 3: Hexa Territories', parTimeSeconds: 40 },
      { level: 4, title: 'Level 4: Diagonal Trap', parTimeSeconds: 45 },
      { level: 5, title: 'Level 5: Sovereign Matrix', parTimeSeconds: 50 }
    ]
  },

  // ---------------- SENIOR ZONE (4 Games) ----------------
  {
    title: 'HeritageMatch',
    slug: 'heritage-match',
    description: 'Delight in mindful visual recall by pairing timeless cultural and nature motifs at your own relaxed pace.',
    tagline: 'Delight in mindful visual recall by pairing timeless cultural and nature motifs at your own relaxed pace.',
    engine: 'CardMemoryEngine',
    category: 'memory',
    demographics: ['seniors'],
    icon: 'Layers',
    color: '#F59E0B',
    difficultyLevels: [
      { level: 1, title: 'Level 1: Gentle Start', parTimeSeconds: 40 },
      { level: 2, title: 'Level 2: Garden Walk', parTimeSeconds: 45 },
      { level: 3, title: 'Level 3: Heritage Courtyard', parTimeSeconds: 50 },
      { level: 4, title: 'Level 4: Golden Pavilion', parTimeSeconds: 55 },
      { level: 5, title: 'Level 5: Grand Gallery', parTimeSeconds: 65 }
    ]
  },
  {
    title: 'Golden Zip',
    slug: 'golden-zip',
    description: 'Connect numbers 1 to N in order while filling every single tile on the board.',
    tagline: 'Connect numbers 1 to N in order while filling every single tile on the board.',
    engine: 'SpatialPathEngine',
    category: 'sequence',
    demographics: ['seniors'],
    icon: 'Compass',
    color: '#F59E0B',
    difficultyLevels: [
      { level: 1, title: 'Level 1: Gentle Meadow', parTimeSeconds: 35 },
      { level: 2, title: 'Level 2: Winding Brook', parTimeSeconds: 40 },
      { level: 3, title: 'Level 3: Garden Walk', parTimeSeconds: 45 },
      { level: 4, title: 'Level 4: Golden Courtyard', parTimeSeconds: 50 },
      { level: 5, title: 'Level 5: Grand Pavilion', parTimeSeconds: 55 }
    ]
  },
  {
    title: 'Quilt Patches',
    slug: 'quilt-patches',
    description: "Divide the board into stitched rectangular patches matching each tile's number.",
    tagline: "Divide the board into stitched rectangular patches matching each tile's number.",
    engine: 'GridMatrixEngine',
    category: 'spatial',
    demographics: ['seniors'],
    icon: 'Grid',
    color: '#10B981',
    difficultyLevels: [
      { level: 1, title: 'Level 1: Starter Quilt', parTimeSeconds: 35 },
      { level: 2, title: 'Level 2: Cozy Blanket', parTimeSeconds: 40 },
      { level: 3, title: 'Level 3: Heritage Tapestry', parTimeSeconds: 45 },
      { level: 4, title: 'Level 4: Golden Loom', parTimeSeconds: 50 },
      { level: 5, title: 'Level 5: Royal Mandala Quilt', parTimeSeconds: 55 }
    ]
  },
  {
    title: 'Timber Unbolt',
    slug: 'timber-unbolt',
    description: 'Move the golden brass screws into open holes so every wooden plank is released and falls clear of the board.',
    tagline: 'Move the golden brass screws into open holes so every wooden plank is released and falls clear of the board.',
    engine: 'SpatialPathEngine',
    category: 'spatial',
    demographics: ['seniors'],
    icon: 'Compass',
    color: '#F59E0B',
    difficultyLevels: [
      { level: 1, title: 'Level 1: Gentle Release', parTimeSeconds: 35 },
      { level: 2, title: 'Level 2: Crossed Beams', parTimeSeconds: 40 },
      { level: 3, title: 'Level 3: Garden Gate', parTimeSeconds: 45 },
      { level: 4, title: 'Level 4: Artisan Joinery', parTimeSeconds: 50 },
      { level: 5, title: 'Level 5: Master Pavilion', parTimeSeconds: 55 }
    ]
  }
];

export { games };
