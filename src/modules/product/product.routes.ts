import { Router } from 'express';
import { validate } from '../../validation';
import { productController } from './product.controller';
import { createProductSchema, updateProductSchema } from './product.validation';

const router: Router = Router();

router.post('/', validate(createProductSchema), productController.create);
router.get('/', productController.list);
router.get('/:id', productController.getById);
router.patch('/:id', validate(updateProductSchema), productController.update);
router.delete('/:id', productController.delete);

export const productRoutes = router;
