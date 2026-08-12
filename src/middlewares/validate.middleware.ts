import { Request, Response, NextFunction } from 'express';
import { ObjectSchema } from 'joi';
import { AppError } from '../utils/AppError';

type ValidationTarget = 'body' | 'query' | 'params';

export function validate(schema: ObjectSchema, target: ValidationTarget = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req[target], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const details = error.details.map((d) => ({
        field: d.path.join('.'),
        message: d.message,
      }));
      throw AppError.badRequest('Validation failed', details);
    }

    // Express 5 makes req.query a live getter that re-parses req.url on every
    // access — it can't be reassigned (throws) and mutating it doesn't stick
    // (the next access returns a brand-new object). So validated query values
    // go on req.validatedQuery instead; body/params are plain writable
    // properties in Express 5 so those can still be reassigned directly.
    if (target === 'query') {
      req.validatedQuery = value;
    } else {
      req[target] = value;
    }
    next();
  };
}
