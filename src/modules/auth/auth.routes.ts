import { Router } from 'express';
import { AuthController } from './auth.controller';
import { validate } from '../../middlewares/validate.middleware';
import { loginSchema } from '../../validators/auth.validator';
import { loginRateLimiter } from '../../middlewares/rateLimiter.middleware';

const router = Router();
const controller = new AuthController();

router.post('/login', loginRateLimiter, validate(loginSchema), controller.login.bind(controller));

export default router;
