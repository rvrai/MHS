import mongoose from 'mongoose';
import { config } from './env';

/**
 * MongoDB connection manager.
 * Establishes a single shared connection used across all 4 panel apps.
 * Uses Mongoose connection pooling for efficient resource usage.
 */
export async function connectDatabase(): Promise<void> {
  try {
    await mongoose.connect(config.mongodb.uri, config.mongodb.options);

    mongoose.connection.on('connected', () => {
      console.log('[DB] MongoDB connected successfully');
    });

    mongoose.connection.on('error', (err) => {
      console.error('[DB] MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('[DB] MongoDB disconnected');
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('[DB] MongoDB connection closed (app termination)');
      process.exit(0);
    });

    console.log(`[DB] Connected to: ${config.mongodb.uri}`);
  } catch (error) {
    console.error('[DB] Failed to connect to MongoDB:', error);
    throw error;
  }
}

/**
 * Health check for database connectivity.
 */
export function isDatabaseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}
