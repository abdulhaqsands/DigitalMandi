import { Router } from 'express';
import { env } from '../config';
import { authRoutes } from './auth.routes';
import { healthRoutes } from './health.routes';
import { partyRoutes } from '../modules/party';
import { productRoutes } from '../modules/product';
import { entryRoutes } from '../modules/entry';
import { ledgerRoutes } from '../modules/ledger';
import { reportRoutes } from '../modules/report';
import { calculatorRoutes } from '../modules/calculator';
import { inOutRoutes } from '../modules/inOut';
import { zamendarBillRoutes } from '../modules/zamendarBill';
import { mandiPostRoutes } from '../modules/mandiPost';
import { zamendarAdvanceRoutes } from '../modules/zamendarAdvance';

const router: Router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/party', partyRoutes);
router.use('/product', productRoutes);
router.use('/entry', entryRoutes);
router.use('/ledger', ledgerRoutes);
router.use('/report', reportRoutes);
router.use('/calculator', calculatorRoutes);
router.use('/in-out', inOutRoutes);
router.use('/zamendar-bill', zamendarBillRoutes);
router.use('/mandi-post', mandiPostRoutes);
router.use('/zamendar-advance', zamendarAdvanceRoutes);

// Mount under API prefix in app
export const apiRoutes = router;
export const API_PREFIX = env.API_PREFIX;
