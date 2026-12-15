import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Game from '../models/Game.js';
import Challenge from '../models/Challenge.js';
import { games } from './gamesList.js';
import { getChallenges } from './generateChallenges.js';

dotenv.config();

const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/sparkomind';

export const seedDatabase = async () => {
  try {
    console.log('Connecting to database for seeding...');
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 15000 });
    console.log('Database connected.');

    // Clear previous games and challenges
    await Game.deleteMany({});
    await Challenge.deleteMany({});
    console.log('Cleared existing games and challenges.');

    // Seed games catalogue
    const insertedGames = await Game.insertMany(games);
    console.log(`Seeded ${insertedGames.length} games.`);

    const gameMap = {};
    insertedGames.forEach((g) => {
      gameMap[g.slug] = g._id;
    });

    // Seed game challenges
    const challengesData = getChallenges(gameMap);
    const insertedChallenges = await Challenge.insertMany(challengesData);
    console.log(`Seeded ${insertedChallenges.length} challenges across levels 1–5.`);

    console.log(`Database seeding completed: ${insertedGames.length} games, ${insertedChallenges.length} challenges.`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

if (process.argv[1] && process.argv[1].endsWith('seedGames.js')) {
  seedDatabase();
}

export default seedDatabase;
