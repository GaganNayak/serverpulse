import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/login', authController.login);
router.post('/signup', authController.signup);
router.get('/me', authenticateToken, authController.me);

export default router;
