import Joi from 'joi';

export const reportQuerySchema = Joi.object({
  month: Joi.string()
    .pattern(/^\d{4}-(0[1-9]|1[0-2])$/)
    .message('month must be in YYYY-MM format')
    .required(),
  vehicle_id: Joi.number().integer().positive(),
});
