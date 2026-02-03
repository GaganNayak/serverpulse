import { Router } from 'express';
import * as serverController from '../controllers/server.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/rbac.middleware.js';

const router = Router();

// Protect all server routes
router.use(authenticateToken);

router.get('/', serverController.listServers);
router.get('/stats', serverController.getStats);
router.get('/:id', serverController.getServer);
router.post('/', authorize(['ADMIN']), serverController.create);
router.patch('/:id', authorize(['ADMIN']), serverController.update);
router.delete('/:id', authorize(['ADMIN']), serverController.remove);

export default router;
