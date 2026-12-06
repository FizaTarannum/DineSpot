import express from 'express';
import {
  registerUser,
  loginUser,
  getProfile,
  updateProfile,
} from '../controllers/authController.js';
import { protect, requireDb } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', requireDb, registerUser);
router.post('/login', requireDb, loginUser);
router.route('/profile').get(protect, getProfile).put(protect, updateProfile);

export default router;
