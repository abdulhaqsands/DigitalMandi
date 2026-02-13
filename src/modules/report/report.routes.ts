import { Router } from 'express';
import { reportController } from './report.controller';

const router: Router = Router();

router.get('/party-balances', reportController.partyBalances);

export const reportRoutes = router;
