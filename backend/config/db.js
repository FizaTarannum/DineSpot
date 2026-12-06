import mongoose from 'mongoose';

const PLACEHOLDER_TOKENS = ['<username>', '<password>', '<cluster>', 'placeholder'];

export const isValidMongoUri = (uri) => {
  if (!uri || typeof uri !== 'string') return false;
  const trimmed = uri.trim();
  if (!trimmed.startsWith('mongodb://') && !trimmed.startsWith('mongodb+srv://')) {
    return false;
  }
  return !PLACEHOLDER_TOKENS.some((token) => trimmed.includes(token));
};

export const isDbConnected = () => mongoose.connection.readyState === 1;

export const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!isValidMongoUri(mongoUri)) {
    console.warn(
      '[DB] MongoDB Atlas connection skipped: valid MONGO_URI is not configured in backend/.env yet.'
    );
    return { connected: false, reason: 'MONGO_URI not configured' };
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      dbName: 'food',
    });
    console.log(`[DB] MongoDB connected: ${conn.connection.host} (db: ${conn.connection.name})`);
    return { connected: true };
  } catch (error) {
    console.error(`[DB] MongoDB connection error: ${error.message}`);
    return { connected: false, reason: error.message };
  }
};
