import Challenge from '../models/Challenge.js';
import Game from '../models/Game.js';
import Attempt from '../models/Attempt.js';
import UserProgress from '../models/UserProgress.js';
import { validateAttempt } from '../services/gameValidator.service.js';
import { calculateReward } from '../services/xpEngine.service.js';
import { successResponse, errorResponse } from '../utils/helpers.js';

/**
 * Fetch challenge layout for play (solutionKey strictly omitted)
 * GET /api/v1/challenges/:gameSlug/level/:level
 */
export const getChallengeForPlay = async (req, res, next) => {
  try {
    const { gameSlug, level } = req.params;
    const requestedDemographic = req.query.demographic || req.user?.demographic || 'adults';

    const game = await Game.findOne({ slug: gameSlug, active: true });
    if (!game) {
      return errorResponse(res, {
        statusCode: 404,
        message: `Game '${gameSlug}' not found.`
      });
    }

    // Try demographic-specific challenge first, then fall back to 'all'
    let challenge = await Challenge.findOne({
      gameId: game._id,
      level: Number(level),
      demographicTarget: requestedDemographic
    }).select('-solutionKey');

    if (!challenge) {
      challenge = await Challenge.findOne({
        gameId: game._id,
        level: Number(level)
      }).select('-solutionKey');
    }

    if (!challenge) {
      return errorResponse(res, {
        statusCode: 404,
        message: `No challenge found for game '${gameSlug}' at level ${level}.`
      });
    }

    return successResponse(res, {
      data: {
        game: {
          id: game._id,
          title: game.title,
          slug: game.slug,
          engine: game.engine,
          category: game.category,
          color: game.color,
          icon: game.icon
        },
        challenge
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Submit challenge attempt for server-side validation and XP calculation
 * POST /api/v1/challenges/:id/attempt
 */
export const submitAttempt = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { submittedAnswer, timeTakenSeconds = 0 } = req.body;
    const userId = req.user._id;
    const demographic = req.user.demographic || 'adults';

    // Retrieve challenge along with its private solutionKey
    const challenge = await Challenge.findById(id).select('+solutionKey');
    if (!challenge) {
      return errorResponse(res, {
        statusCode: 404,
        message: 'Challenge not found.'
      });
    }

    const game = await Game.findById(challenge.gameId);
    if (!game) {
      return errorResponse(res, {
        statusCode: 404,
        message: 'Associated game definition not found.'
      });
    }

    // Server-side validation against secret solution key
    const validationResult = validateAttempt({
      engine: game.engine,
      validationRule: challenge.validationRule,
      submittedAnswer,
      solutionKey: challenge.solutionKey
    });

    let progress = await UserProgress.findOne({ userId });
    if (!progress) {
      progress = await UserProgress.create({
        userId,
        totalXp: 0,
        level: 1,
        currentStreak: 1
      });
    }

    // Compute XP rewards based on accuracy, speed, and streak
    const reward = calculateReward({
      baseXp: challenge.baseXp || 100,
      difficulty: challenge.difficulty || 'easy',
      isCorrect: validationResult.isCorrect,
      accuracyPercentage: validationResult.accuracyPercentage,
      timeTakenSeconds: Number(timeTakenSeconds),
      parTimeSeconds: challenge.parTimeSeconds || 30,
      demographic,
      currentStreak: progress.currentStreak || 1,
      currentTotalXp: progress.totalXp || 0
    });

    // Record the attempt log
    const attempt = await Attempt.create({
      userId,
      challengeId: challenge._id,
      gameId: game._id,
      submittedAnswer,
      isCorrect: validationResult.isCorrect,
      timeTakenSeconds: Number(timeTakenSeconds),
      parTimeSeconds: challenge.parTimeSeconds,
      xpEarned: reward.xpEarned,
      accuracyPercentage: validationResult.accuracyPercentage,
      demographicAtAttempt: demographic,
      feedback: validationResult.feedback
    });

    // Update cumulative player metrics
    progress.totalXp = reward.newTotalXp;
    progress.level = reward.currentLevel;
    progress.gamesCompleted += 1;
    progress.lastActiveDate = new Date();

    const cat = game.category || 'logic';
    if (!progress.categoryStats[cat]) {
      progress.categoryStats[cat] = { xp: 0, gamesPlayed: 0, accuracyAvg: 100 };
    }
    const currentCat = progress.categoryStats[cat];
    currentCat.xp += reward.xpEarned;
    currentCat.gamesPlayed += 1;
    currentCat.accuracyAvg = Math.round(
      (currentCat.accuracyAvg * (currentCat.gamesPlayed - 1) + validationResult.accuracyPercentage) /
      currentCat.gamesPlayed
    );

    if (validationResult.isCorrect) {
      const currentHighest = progress.completedGameLevels?.get(game._id.toString()) || 0;
      if (challenge.level > currentHighest) {
        if (!progress.completedGameLevels) progress.completedGameLevels = new Map();
        progress.completedGameLevels.set(game._id.toString(), challenge.level);
      }
    }

    await progress.save();

    return successResponse(res, {
      message: validationResult.isCorrect ? 'Challenge Solved!' : 'Attempt Recorded',
      data: {
        isCorrect: validationResult.isCorrect,
        accuracyPercentage: validationResult.accuracyPercentage,
        feedback: validationResult.feedback,
        xpEarned: reward.xpEarned,
        rewardBreakdown: reward.breakdown,
        totalXp: progress.totalXp,
        level: progress.level,
        leveledUp: reward.leveledUp,
        levelProgressPercent: reward.levelProgressPercent,
        attemptId: attempt._id
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user attempt history
 * GET /api/v1/challenges/history
 */
export const getAttemptHistory = async (req, res, next) => {
  try {
    const attempts = await Attempt.find({ userId: req.user._id })
      .populate('gameId', 'title slug category icon')
      .populate('challengeId', 'level difficulty')
      .sort({ createdAt: -1 })
      .limit(20);

    return successResponse(res, {
      data: { attempts }
    });
  } catch (error) {
    next(error);
  }
};
