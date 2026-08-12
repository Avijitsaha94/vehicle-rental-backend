import Joi from 'joi';

export const createVehicleSchema = Joi.object({
  name: Joi.string().trim().min(1).max(255).required(),
  plate_number: Joi.string().trim().min(1).max(50).required(),
  category: Joi.string().trim().min(1).max(100).required(),
  daily_rate: Joi.number().positive().precision(2).required(),
});

export const updateVehicleSchema = Joi.object({
  name: Joi.string().trim().min(1).max(255),
  plate_number: Joi.string().trim().min(1).max(50),
  category: Joi.string().trim().min(1).max(100),
  daily_rate: Joi.number().positive().precision(2),
});
// Note: intentionally no `.min(1)` here — a request that only replaces the
// vehicle's photo (no text fields in the body) must still validate, since
// the photo comes through `req.file`, not `req.body`. Whether the update as
// a whole is a no-op (no fields AND no photo) is checked in the controller.

export const vehicleQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  category: Joi.string().trim().max(100),
  search: Joi.string().trim().max(255),
});

export const vehicleIdParamSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});
