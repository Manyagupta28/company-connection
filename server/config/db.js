import mongoose from 'mongoose';
import { env } from './env.js';

export const connectDB = async () => {
  if (!env.mongoUri) {
    console.warn('[DB] MONGO_URI is not set. Running without active MongoDB connection.');
    return null;
  }

  try {
    const conn = await mongoose.connect(env.mongoUri, {
      dbName: 'company_connection',
    });
    console.log(`[DB] MongoDB connected: ${conn.connection.host} (db: ${conn.connection.name})`);
    return conn;
  } catch (error) {
    console.error(`[DB] MongoDB connection error: ${error.message}`);
    throw error;
  }
};

