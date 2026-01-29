import { Router } from 'express';
import * as serverController from '../controllers/server.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = Router();

// Protect all server routes
router.use(authenticateToken);

router.get('/', serverController.listServers);
router.get('/stats', serverController.getStats);
router.get('/:id', serverController.getServer);
router.post('/', serverController.create);
router.put('/:id', serverController.update);
router.delete('/:id', serverController.remove);

export default router;
