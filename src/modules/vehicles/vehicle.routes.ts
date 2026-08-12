import { Router } from 'express';
import { VehicleController } from './vehicle.controller';
import { validate } from '../../middlewares/validate.middleware';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { uploadVehiclePhoto } from '../../middlewares/upload.middleware';
import {
  createVehicleSchema,
  updateVehicleSchema,
  vehicleQuerySchema,
  vehicleIdParamSchema,
} from '../../validators/vehicle.validator';

const router = Router();
const controller = new VehicleController();

router.use(authMiddleware);

router.get('/', validate(vehicleQuerySchema, 'query'), controller.findAll.bind(controller));

router.get('/:id', validate(vehicleIdParamSchema, 'params'), controller.findById.bind(controller));

router.post(
  '/',
  uploadVehiclePhoto,
  validate(createVehicleSchema),
  controller.create.bind(controller),
);

router.put(
  '/:id',
  validate(vehicleIdParamSchema, 'params'),
  uploadVehiclePhoto,
  validate(updateVehicleSchema),
  controller.update.bind(controller),
);

router.delete('/:id', validate(vehicleIdParamSchema, 'params'), controller.remove.bind(controller));

export default router;
