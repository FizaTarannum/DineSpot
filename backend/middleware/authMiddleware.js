import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { isDbConnected } from '../config/db.js';

export const requireDb = (req, res, next) => {
  if (!isDbConnected()) {
    return res.status(503).json({
      message:
        'Database is not connected yet. Please configure MONGO_URI in backend/.env and restart the server.',
    });
  }
  return next();
};

export const protect = async (req, res, next) => {
  if (!isDbConnected()) {
    return res.status(503).json({
      message:
        'Database is not connected yet. Please configure MONGO_URI in backend/.env and restart the server.',
    });
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, authentication token is missing' });
  }

  const token = authHeader.split(' ')[1];
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res.status(500).json({ message: 'Server JWT_SECRET is not configured' });
  }

  try {
    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'Not authorized, user account not found' });
    }
    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ message: 'Not authorized, invalid or expired token' });
  }
};
