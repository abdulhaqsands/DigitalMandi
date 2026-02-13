import { Router } from 'express';
import { validate } from '../../validation';
import { partyController } from './party.controller';
import { createPartySchema, updatePartySchema, listPartyQuerySchema } from './party.validation';

const router: Router = Router();

router.get('/for-bank-link', partyController.listForBankLink);
router.post('/', validate(createPartySchema), partyController.create);
router.get('/', validate(listPartyQuerySchema, 'query'), partyController.list);
router.get('/:id', partyController.getById);
router.patch('/:id', validate(updatePartySchema), partyController.update);
router.delete('/:id', partyController.delete);

export const partyRoutes = router;
