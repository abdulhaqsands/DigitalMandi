import { Router } from 'express';
import { validate } from '../../validation';
import { ledgerController } from './ledger.controller';
import { createManualLedgerSchema, listLedgerQuerySchema } from './ledger.validation';

const router: Router = Router();

router.post('/manual', validate(createManualLedgerSchema), ledgerController.createManual);
router.get('/', validate(listLedgerQuerySchema, 'query'), ledgerController.listByParty);
router.get('/:id', ledgerController.getById);
router.delete('/:id', ledgerController.delete);

export const ledgerRoutes = router;
