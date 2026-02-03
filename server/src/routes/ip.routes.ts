import { Router } from 'express';
import * as ipController from '../controllers/ip.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/rbac.middleware.js';

const router = Router();

// Protect all IP routes
router.use(authenticateToken);

router.get('/', ipController.listAssignments);
router.get('/status', ipController.getStatus);
router.post('/assign', authorize(['ADMIN']), ipController.assign);
router.post('/release/:id', authorize(['ADMIN']), ipController.release);

export default router;
