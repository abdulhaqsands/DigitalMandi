import { Router } from 'express';
import { validate } from '../../validation';
import { zamendarBillController } from './zamendarBill.controller';
import { createZamendarBillSchema, updateZamendarBillSchema } from './zamendarBill.validation';

const router: Router = Router();

router.post('/', validate(createZamendarBillSchema), zamendarBillController.create);
router.get('/', zamendarBillController.list);
router.get('/:id', zamendarBillController.getById);
router.patch('/:id', validate(updateZamendarBillSchema), zamendarBillController.update);
router.delete('/:id', zamendarBillController.delete);

export const zamendarBillRoutes = router;
