import { Router } from 'express';
import { validate } from '../../validation';
import { requireAuth } from '../../middlewares/auth.middleware';
import { zamendarAdvanceController } from './zamendarAdvance.controller';
import { createZamendarAdvanceSchema, updateZamendarAdvanceSchema } from './zamendarAdvance.validation';

const router: Router = Router();

router.post('/', requireAuth, validate(createZamendarAdvanceSchema), zamendarAdvanceController.create);
router.get('/search', zamendarAdvanceController.search);
router.get('/', zamendarAdvanceController.listAll);
router.get('/:id', zamendarAdvanceController.getByZamendarId);
router.patch('/record/:id', requireAuth, validate(updateZamendarAdvanceSchema), zamendarAdvanceController.update);
router.delete('/record/:id', requireAuth, zamendarAdvanceController.delete);

export const zamendarAdvanceRoutes = router;
