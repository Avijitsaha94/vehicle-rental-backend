import 'express';

export interface JwtPayload {
  id: number;
  email: string;
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: JwtPayload;
    /**
     * Express 5 makes `req.query` a live getter that re-parses `req.url` on
     * every access (see express/lib/request.js) — it cannot be reassigned or
     * usefully mutated. Validated/coerced query values are stored here
     * instead; controllers should read from `req.validatedQuery`, not
     * `req.query`, after the validate middleware has run.
     */
    validatedQuery?: Record<string, unknown>;
  }
}
