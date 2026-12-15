/**
 * Generates the complete array of 60 challenges (5 progressive levels for each of the 12 core zone games)
 */
export function getChallenges(gameMap) {
  const challenges = [];

  // =========================================================================
  // 1. KIDS UNIVERSE (4 Games)
  // =========================================================================

  // 1.1 BotScript (SequenceCodeEngine)
  const botScriptCommands = [
    ['MOVE_FORWARD', 'MOVE_FORWARD', 'MOVE_FORWARD'],
    ['TURN_RIGHT', 'MOVE_FORWARD', 'MOVE_FORWARD', 'TURN_LEFT', 'MOVE_FORWARD', 'MOVE_FORWARD'],
    ['REPEAT_3', 'MOVE_FORWARD', 'IF_SENSOR', 'SPRAY_FOAM'],
    ['REPEAT_4', 'MOVE_FORWARD', 'TURN_RIGHT', 'MOVE_FORWARD'],
    ['MOVE_FORWARD', 'TURN_LEFT', 'REPEAT_3', 'MOVE_FORWARD', 'ACTIVATE_BEACON']
  ];

  for (let lvl = 1; lvl <= 5; lvl++) {
    const seq = botScriptCommands[lvl - 1];
    challenges.push({
      gameId: gameMap['bot-script'],
      level: lvl,
      difficulty: lvl <= 2 ? 'easy' : lvl <= 4 ? 'medium' : 'hard',
      demographicTarget: 'kids',
      prompt: `Program the rescue robot command sequence to reach the orbital switch in Level ${lvl}!`,
      layout: {
        sequenceLength: seq.length,
        allowedTokens: ['MOVE_FORWARD', 'TURN_LEFT', 'TURN_RIGHT', 'REPEAT_3', 'REPEAT_4', 'IF_SENSOR', 'SPRAY_FOAM', 'ACTIVATE_BEACON']
      },
      parTimeSeconds: 20 + lvl * 5,
      baseXp: 90 + lvl * 20,
      solutionKey: { sequence: seq },
      validationRule: 'EXACT_ARRAY',
      hints: ['Use repetition loops and sensor checks to minimize redundant code lines.']
    });
  }

  // 1.2 Circuit Connect (GridMatrixEngine)
  const circuitConnectConfigs = [
    { size: 3, tiles: [0, 1, 4, 7], hint: 'Connect the power cell to the cabin lamp!' },
    { size: 3, tiles: [0, 3, 4, 5, 8], hint: 'Bend the conduit around the asteroid.' },
    { size: 4, tiles: [0, 1, 5, 6, 10, 14], hint: 'Split power evenly between dual engine cores.' },
    { size: 4, tiles: [0, 4, 8, 9, 10, 11, 15], hint: 'Recharge shields through the energy grid.' },
    { size: 5, tiles: [0, 5, 10, 11, 12, 17, 22, 23, 24], hint: 'Synchronize dual independent reactors to ignite the warp drive.' }
  ];

  for (let lvl = 1; lvl <= 5; lvl++) {
    const cfg = circuitConnectConfigs[lvl - 1];
    challenges.push({
      gameId: gameMap['circuit-connect'],
      level: lvl,
      difficulty: lvl <= 2 ? 'easy' : lvl <= 4 ? 'medium' : 'hard',
      demographicTarget: 'kids',
      prompt: `Rotate tiles to establish a closed conduit across the ${cfg.size}x${cfg.size} grid!`,
      layout: { gridSize: cfg.size, previewTiles: cfg.tiles },
      parTimeSeconds: 25 + lvl * 5,
      baseXp: 90 + lvl * 20,
      solutionKey: { targetTiles: cfg.tiles },
      validationRule: 'SET_EQUAL',
      hints: [cfg.hint]
    });
  }

  // 1.3 Gravity Sling (SpatialPathEngine)
  const gravitySlingPaths = [
    [{ row: 4, col: 2 }, { row: 3, col: 2 }, { row: 2, col: 2 }, { row: 1, col: 2 }],
    [{ row: 4, col: 0 }, { row: 3, col: 1 }, { row: 2, col: 2 }, { row: 1, col: 3 }],
    [{ row: 4, col: 0 }, { row: 2, col: 1 }, { row: 1, col: 2 }, { row: 0, col: 3 }],
    [{ row: 4, col: 1 }, { row: 3, col: 0 }, { row: 2, col: 2 }, { row: 1, col: 3 }, { row: 0, col: 2 }],
    [{ row: 4, col: 0 }, { row: 3, col: 2 }, { row: 2, col: 1 }, { row: 1, col: 3 }, { row: 0, col: 4 }]
  ];

  for (let lvl = 1; lvl <= 5; lvl++) {
    const path = gravitySlingPaths[lvl - 1];
    challenges.push({
      gameId: gameMap['gravity-sling'],
      level: lvl,
      difficulty: lvl <= 2 ? 'easy' : lvl <= 4 ? 'medium' : 'hard',
      demographicTarget: 'kids',
      prompt: `Plot satellite velocity vectors and execute gravitational slingshot assists in Level ${lvl}!`,
      layout: { start: path[0], destination: path[path.length - 1], pathLength: path.length },
      parTimeSeconds: 25 + lvl * 5,
      baseXp: 90 + lvl * 20,
      solutionKey: { path },
      validationRule: 'PATH_SEQUENCE',
      hints: ['Slingshot around planetary gravity wells to accelerate into the docking station.']
    });
  }

  // 1.4 Color Lab (ChoiceLogicEngine)
  const colorLabFormulas = [
    { mix: ['red', 'blue'], result: 'purple', prompt: 'Combine primary fluids to synthesize a purple secondary crystal!' },
    { mix: ['yellow', 'blue'], result: 'green', prompt: 'Synthesize radiant green light by mixing cosmic elements!' },
    { mix: ['red', 'yellow'], result: 'orange', prompt: 'Blend radiant amber elixirs to synthesize an orange crystal!' },
    { mix: ['red', 'blue', 'white'], result: 'lavender', prompt: 'Add starlight to soften deep purple into celestial lavender!' },
    { mix: ['blue', 'yellow', 'white'], result: 'mint', prompt: 'Create ethereal mint crystal essence with a balanced 3-part blend!' }
  ];

  for (let lvl = 1; lvl <= 5; lvl++) {
    const formula = colorLabFormulas[lvl - 1];
    challenges.push({
      gameId: gameMap['color-lab'],
      level: lvl,
      difficulty: lvl <= 2 ? 'easy' : lvl <= 4 ? 'medium' : 'hard',
      demographicTarget: 'kids',
      prompt: formula.prompt,
      layout: { requiredColor: formula.result, ingredients: formula.mix },
      parTimeSeconds: 20 + lvl * 5,
      baseXp: 90 + lvl * 20,
      solutionKey: { sequence: formula.mix },
      validationRule: 'EXACT_ARRAY',
      hints: ['Remember primary fluid combinations: Red + Blue = Purple, Blue + Yellow = Green.']
    });
  }

  // =========================================================================
  // 2. ADULTS NEURO-LAB (4 Games)
  // =========================================================================

  // 2.1 NeuroMatrix (GridMatrixEngine)
  const neuroMatrixConfigs = [
    { size: 4, tiles: [1, 7, 8, 14], transform: 'NONE', hint: 'Reconstruct the exact pattern.' },
    { size: 4, tiles: [2, 4, 11, 13], transform: 'ROTATE_90_CW', hint: 'Mentally rotate coordinates 90° clockwise.' },
    { size: 5, tiles: [1, 9, 12, 17, 23], transform: 'ROTATE_90_CCW', hint: 'Mentally rotate coordinates 90° counter-clockwise.' },
    { size: 5, tiles: [0, 4, 11, 18, 22], transform: 'MIRROR_H', hint: 'Reflect the pattern across the vertical axis.' },
    { size: 5, tiles: [4, 6, 13, 15, 22], transform: 'SEQUENCE', hint: 'Recall 5 numbered neural nodes in ascending order.' }
  ];

  for (let lvl = 1; lvl <= 5; lvl++) {
    const cfg = neuroMatrixConfigs[lvl - 1];
    challenges.push({
      gameId: gameMap['neuro-matrix'],
      level: lvl,
      difficulty: lvl <= 2 ? 'easy' : lvl <= 4 ? 'medium' : 'hard',
      demographicTarget: 'adults',
      prompt: `Memorize the ${cfg.tiles.length} highlighted tiles and reconstruct after transformation!`,
      layout: { gridSize: cfg.size, previewTiles: cfg.tiles, transform: cfg.transform },
      parTimeSeconds: 20 + lvl * 5,
      baseXp: 100 + lvl * 25,
      solutionKey: { targetTiles: cfg.tiles },
      validationRule: 'SET_EQUAL',
      hints: [cfg.hint]
    });
  }

  // 2.2 ChronoReflex (ChoiceLogicEngine)
  const chronoReflexTargets = [
    { rule: 'WORD_MEANING', answer: 'blue', prompt: 'Tap the matching word meaning!' },
    { rule: 'FONT_COLOR', answer: 'green', prompt: 'Cognitive interference: react strictly to font ink!' },
    { rule: 'RULE_SWITCH', answer: 'yellow', prompt: 'Task switching active: react to dynamic rule badges!' },
    { rule: 'VECTOR_CONFLICT', answer: 'right', prompt: 'Simon effect: resolve conflicts between arrow and position!' },
    { rule: 'OVERDRIVE', answer: 'red', prompt: 'Sub-second cognitive overdrive: maintain accuracy under pressure!' }
  ];

  for (let lvl = 1; lvl <= 5; lvl++) {
    const target = chronoReflexTargets[lvl - 1];
    challenges.push({
      gameId: gameMap['chrono-reflex'],
      level: lvl,
      difficulty: lvl <= 2 ? 'easy' : lvl <= 4 ? 'medium' : 'hard',
      demographicTarget: 'adults',
      prompt: target.prompt,
      layout: { rule: target.rule, options: ['blue', 'green', 'yellow', 'red'] },
      parTimeSeconds: 15 + lvl * 5,
      baseXp: 100 + lvl * 25,
      solutionKey: { answer: target.answer },
      validationRule: 'SINGLE_VALUE',
      hints: ['Keep hands centered on response pads for minimal motor latency.']
    });
  }

  // 2.3 Neon Sudoku (GridMatrixEngine)
  const sudokuLevels = [
    { size: 4, clues: 10, empty: 6, hint: 'Fill 1–4 across rows, columns, and 2x2 boxes.' },
    { size: 4, clues: 8, empty: 8, hint: 'Speed deduction sprint across 4x4 quadrants.' },
    { size: 4, clues: 6, empty: 10, hint: 'Precision elimination with minimal starting clues.' },
    { size: 9, clues: 46, empty: 35, hint: 'Classic 9x9 Sudoku across 3x3 sub-boxes.' },
    { size: 9, clues: 36, empty: 45, hint: 'Grandmaster matrix demanding deep constraint logic.' }
  ];

  for (let lvl = 1; lvl <= 5; lvl++) {
    const sLvl = sudokuLevels[lvl - 1];
    challenges.push({
      gameId: gameMap['neon-sudoku'],
      level: lvl,
      difficulty: lvl <= 2 ? 'easy' : lvl <= 4 ? 'medium' : 'hard',
      demographicTarget: 'adults',
      prompt: `Solve the ${sLvl.size}x${sLvl.size} Neon Sudoku puzzle by filling empty cells!`,
      layout: { size: sLvl.size, cluesCount: sLvl.clues, emptyCount: sLvl.empty },
      parTimeSeconds: 30 + lvl * 15,
      baseXp: 100 + lvl * 25,
      solutionKey: { totalEmpty: sLvl.empty },
      validationRule: 'KEY_VALUE_PAIR',
      hints: [sLvl.hint]
    });
  }

  // 2.4 Crown Grid (GridMatrixEngine)
  const crownGridLevels = [
    { size: 5, crowns: 5, hint: '1 crown per row, column, and territory. Crowns cannot touch.' },
    { size: 5, crowns: 5, hint: 'Use elimination markers on cells adjacent to placed crowns.' },
    { size: 6, crowns: 6, hint: 'Corner territories require diagonal elimination.' },
    { size: 6, crowns: 6, hint: 'Winding irregular territories demand sequenced elimination.' },
    { size: 7, crowns: 7, hint: 'Sovereign 7x7 grandmaster spatial deduction.' }
  ];

  for (let lvl = 1; lvl <= 5; lvl++) {
    const cLvl = crownGridLevels[lvl - 1];
    challenges.push({
      gameId: gameMap['crown-grid'],
      level: lvl,
      difficulty: lvl <= 2 ? 'easy' : lvl <= 4 ? 'medium' : 'hard',
      demographicTarget: 'adults',
      prompt: `Place exactly ${cLvl.crowns} crowns on the ${cLvl.size}x${cLvl.size} board!`,
      layout: { size: cLvl.size, crownsCount: cLvl.crowns },
      parTimeSeconds: 30 + lvl * 10,
      baseXp: 100 + lvl * 25,
      solutionKey: { crownsCount: cLvl.crowns },
      validationRule: 'SET_EQUAL',
      hints: [cLvl.hint]
    });
  }

  // =========================================================================
  // 3. SENIOR SANCTUARY (4 Games)
  // =========================================================================

  // 3.1 HeritageMatch (CardMemoryEngine)
  const heritageMatchPairs = [3, 4, 6, 8, 10];

  for (let lvl = 1; lvl <= 5; lvl++) {
    const pairs = heritageMatchPairs[lvl - 1];
    challenges.push({
      gameId: gameMap['heritage-match'],
      level: lvl,
      difficulty: lvl <= 2 ? 'easy' : lvl <= 4 ? 'medium' : 'hard',
      demographicTarget: 'seniors',
      prompt: `Harmonize all ${pairs} pairs of cultural and nature motifs at a peaceful pace!`,
      layout: { pairsCount: pairs, totalCards: pairs * 2 },
      parTimeSeconds: 35 + lvl * 10,
      baseXp: 90 + lvl * 20,
      solutionKey: { totalPairs: pairs },
      validationRule: 'KEY_VALUE_PAIR',
      hints: ['Take your time and enjoy the calming motifs.']
    });
  }

  // 3.2 Golden Zip (SpatialPathEngine)
  const goldenZipCheckpoints = [4, 5, 5, 6, 7];

  for (let lvl = 1; lvl <= 5; lvl++) {
    const cps = goldenZipCheckpoints[lvl - 1];
    challenges.push({
      gameId: gameMap['golden-zip'],
      level: lvl,
      difficulty: lvl <= 2 ? 'easy' : lvl <= 4 ? 'medium' : 'hard',
      demographicTarget: 'seniors',
      prompt: `Guide the golden ribbon through all ${cps} checkpoints and fill every tile!`,
      layout: { checkpointsCount: cps },
      parTimeSeconds: 35 + lvl * 5,
      baseXp: 90 + lvl * 20,
      solutionKey: { checkpointsCount: cps },
      validationRule: 'PATH_SEQUENCE',
      hints: ['Visit numbered checkpoints in ascending order (1 → 2 → 3...).']
    });
  }

  // 3.3 Quilt Patches (GridMatrixEngine)
  const quiltPatchesCount = [4, 5, 6, 7, 8];

  for (let lvl = 1; lvl <= 5; lvl++) {
    const patches = quiltPatchesCount[lvl - 1];
    challenges.push({
      gameId: gameMap['quilt-patches'],
      level: lvl,
      difficulty: lvl <= 2 ? 'easy' : lvl <= 4 ? 'medium' : 'hard',
      demographicTarget: 'seniors',
      prompt: `Stitch ${patches} rectangular quilt patches to partition the heirloom blanket!`,
      layout: { patchesCount: patches },
      parTimeSeconds: 35 + lvl * 5,
      baseXp: 90 + lvl * 20,
      solutionKey: { patchesCount: patches },
      validationRule: 'SET_EQUAL',
      hints: ['Each numbered tile belongs to a rectangular patch of that exact cell size.']
    });
  }

  // 3.4 Timber Unbolt (SpatialPathEngine)
  const timberUnboltPlanks = [2, 3, 4, 4, 5];

  for (let lvl = 1; lvl <= 5; lvl++) {
    const planks = timberUnboltPlanks[lvl - 1];
    challenges.push({
      gameId: gameMap['timber-unbolt'],
      level: lvl,
      difficulty: lvl <= 2 ? 'easy' : lvl <= 4 ? 'medium' : 'hard',
      demographicTarget: 'seniors',
      prompt: `Unscrew the brass bolts and release all ${planks} hardwood planks!`,
      layout: { planksCount: planks },
      parTimeSeconds: 35 + lvl * 5,
      baseXp: 90 + lvl * 20,
      solutionKey: { planksCount: planks },
      validationRule: 'PATH_SEQUENCE',
      hints: ['Transfer screws into uncovered holes to let free planks fall away.']
    });
  }

  return challenges;
}
