import { Request } from 'express';

/**
 * Safely read a route param as a number. Express types req.params values as
 * `string | string[]`; our routes never define repeated params, so this is
 * always a single string by the time it reaches the controller (also already
 * validated as a positive integer by the Joi param schema upstream).
 */
export function getIdParam(req: Request, key = 'id'): number {
  const raw = req.params[key];
  const value = Array.isArray(raw) ? raw[0] : raw;
  return parseInt(value, 10);
}
