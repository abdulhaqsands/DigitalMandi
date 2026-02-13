import { Router } from 'express';
import { validate } from '../../validation';
import { requireAuth } from '../../middlewares/auth.middleware';
import { entryController } from './entry.controller';
import { createEntrySchema, updateEntrySchema } from './entry.validation';

const router: Router = Router();

router.post('/', requireAuth, validate(createEntrySchema), entryController.create);
router.get('/', entryController.list);
router.get('/:id', entryController.getById);
router.patch('/:id', validate(updateEntrySchema), entryController.update);
router.delete('/:id', entryController.delete);

export const entryRoutes = router;
