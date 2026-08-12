import { Router } from 'express';
import { RentalController } from './rental.controller';
import { validate } from '../../middlewares/validate.middleware';
import { authMiddleware } from '../../middlewares/auth.middleware';
import {
  createRentalSchema,
  updateRentalSchema,
  rentalQuerySchema,
  rentalIdParamSchema,
} from '../../validators/rental.validator';

const router = Router();
const controller = new RentalController();

router.use(authMiddleware);

router.get('/', validate(rentalQuerySchema, 'query'), controller.findAll.bind(controller));

router.get('/:id', validate(rentalIdParamSchema, 'params'), controller.findById.bind(controller));

router.post('/', validate(createRentalSchema), controller.create.bind(controller));

router.put(
  '/:id',
  validate(rentalIdParamSchema, 'params'),
  validate(updateRentalSchema),
  controller.update.bind(controller),
);

router.delete('/:id', validate(rentalIdParamSchema, 'params'), controller.remove.bind(controller));

export default router;
