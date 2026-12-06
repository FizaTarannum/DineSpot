import express from 'express';
import {
  getMenuItems,
  getFeaturedItems,
  getMenuItemById,
} from '../controllers/menuController.js';
import { requireDb } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', requireDb, getMenuItems);
router.get('/featured', requireDb, getFeaturedItems);
router.get('/:id', requireDb, getMenuItemById);

export default router;
