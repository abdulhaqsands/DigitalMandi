import { Router } from 'express';
import { validate } from '../../validation';
import { inOutController } from './inOut.controller';
import {
  createInRecordSchema,
  updateInRecordSchema,
  createOutRecordSchema,
  updateOutRecordSchema,
  listInOutQuerySchema,
} from './inOut.validation';

const router: Router = Router();

router.get('/summary', inOutController.summary);

router.post('/in', validate(createInRecordSchema), inOutController.createIn);
router.get('/in', validate(listInOutQuerySchema, 'query'), inOutController.listIn);
router.get('/in/:id', inOutController.getInById);
router.patch('/in/:id', validate(updateInRecordSchema), inOutController.updateIn);
router.delete('/in/:id', inOutController.deleteIn);

router.post('/out', validate(createOutRecordSchema), inOutController.createOut);
router.get('/out', validate(listInOutQuerySchema, 'query'), inOutController.listOut);
router.get('/out/:id', inOutController.getOutById);
router.patch('/out/:id', validate(updateOutRecordSchema), inOutController.updateOut);
router.delete('/out/:id', inOutController.deleteOut);

export const inOutRoutes = router;
