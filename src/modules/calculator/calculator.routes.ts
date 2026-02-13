import { Router } from 'express';
import { validate } from '../../validation';
import { requireAuth } from '../../middlewares/auth.middleware';
import { calculatorController } from './calculator.controller';
import { calculatorComputeSchema, calculatorCreateEntrySchema } from './calculator.validation';

const router: Router = Router();

router.post('/compute', validate(calculatorComputeSchema), calculatorController.compute);
router.get('/parties', calculatorController.getParties);
router.post('/create-entry', requireAuth, validate(calculatorCreateEntrySchema), calculatorController.createEntry);

export const calculatorRoutes = router;
