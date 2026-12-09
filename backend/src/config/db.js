import dns from 'node:dns';
import mongoose from 'mongoose';
import { env } from './env.js';

const configureDnsForSrv = (uri) => {
  if (!uri.startsWith('mongodb+srv://')) return;

  const customServers = process.env.DNS_SERVERS
    ? process.env.DNS_SERVERS.split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : ['8.8.8.8', '1.1.1.1'];

  if (customServers.length === 0) return;

  try {
    dns.setServers(customServers);
  } catch (err) {
    console.warn(`Unable to apply custom DNS servers (${customServers.join(', ')}): ${err.message}`);
  }
};

const sanitizeMongoError = (message = '') =>
  String(message).replace(/mongodb(\+srv)?:\/\/[^@]+@/gi, 'mongodb$1://***@');

export const connectDB = async () => {
  if (!env.mongodbUri) {
    throw new Error('MONGODB_URI is not configured in backend/.env');
  }

  // Apply DNS servers before Mongoose resolves mongodb+srv:// SRV records
  configureDnsForSrv(env.mongodbUri);

  mongoose.connection.on('error', (err) => {
    console.error('MongoDB runtime connection error:', sanitizeMongoError(err.message));
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected.');
  });

  try {
    const conn = await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`MongoDB Atlas connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    const safeMessage = sanitizeMongoError(error?.message);
    console.error('MongoDB connection error details:', {
      name: error?.name,
      code: error?.code,
      message: safeMessage,
    });
    throw new Error(`Database connection failed: ${safeMessage}`);
  }
};

/**
 * Executes `work(session)` inside a MongoDB multi-document transaction when
 * connected to a replica set (such as MongoDB Atlas). Falls back gracefully
 * if running against a standalone local mongod without replica-set support.
 */
export const runWithTransaction = async (work) => {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } catch (error) {
    const msg = String(error?.message || '');
    if (
      msg.includes('Transaction numbers are only allowed on a replica set') ||
      error?.code === 20
    ) {
      return work(null);
    }
    throw error;
  } finally {
    await session.endSession();
  }
};
