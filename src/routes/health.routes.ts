import { Router } from 'express';
import { healthController } from '../controllers/health.controller';

const router: Router = Router();

router.get('/ping', healthController.ping);
router.get('/ready', healthController.ready);

export const healthRoutes = router;
