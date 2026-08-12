import Joi from 'joi';

const dateOnly = Joi.string()
  .pattern(/^\d{4}-\d{2}-\d{2}$/)
  .message('Date must be in YYYY-MM-DD format');

export const createRentalSchema = Joi.object({
  vehicle_id: Joi.number().integer().positive().required(),
  customer_name: Joi.string().trim().min(1).max(255).required(),
  customer_phone: Joi.string().trim().min(1).max(30).required(),
  start_date: dateOnly.required(),
  end_date: dateOnly.required(),
  status: Joi.string().valid('booked', 'ongoing', 'completed', 'cancelled'),
}).custom((value, helpers) => {
  if (value.start_date > value.end_date) {
    return helpers.message({ custom: 'end_date must be on or after start_date' });
  }
  return value;
});

export const updateRentalSchema = Joi.object({
  customer_name: Joi.string().trim().min(1).max(255),
  customer_phone: Joi.string().trim().min(1).max(30),
  start_date: dateOnly,
  end_date: dateOnly,
  status: Joi.string().valid('booked', 'ongoing', 'completed', 'cancelled'),
})
  .min(1)
  .custom((value, helpers) => {
    if (value.start_date && value.end_date && value.start_date > value.end_date) {
      return helpers.message({ custom: 'end_date must be on or after start_date' });
    }
    return value;
  });

export const rentalQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  vehicle_id: Joi.number().integer().positive(),
  status: Joi.string().valid('booked', 'ongoing', 'completed', 'cancelled'),
  start_date: dateOnly,
  end_date: dateOnly,
});

export const rentalIdParamSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});
