import { Router } from 'express';
import { validate } from '../../validation';
import { requireAuth } from '../../middlewares/auth.middleware';
import { mandiPostController } from './mandiPost.controller';
import { createMandiPostSchema, updateMandiPostSchema, listMandiPostQuerySchema } from './mandiPost.validation';

const router: Router = Router();

router.get('/my', requireAuth, mandiPostController.listMy);
router.get('/', validate(listMandiPostQuerySchema, 'query'), mandiPostController.list);
router.get('/:id', mandiPostController.getById);
router.post('/', requireAuth, validate(createMandiPostSchema), mandiPostController.create);
router.patch('/:id', requireAuth, validate(updateMandiPostSchema), mandiPostController.update);
router.delete('/:id', requireAuth, mandiPostController.delete);

export const mandiPostRoutes = router;
