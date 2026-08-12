import { Router } from 'express';
import { ReportController } from './report.controller';
import { validate } from '../../middlewares/validate.middleware';
import { authMiddleware } from '../../middlewares/auth.middleware';
import { reportQuerySchema } from '../../validators/report.validator';

const router = Router();
const controller = new ReportController();

router.use(authMiddleware);

router.get(
  '/rentals',
  validate(reportQuerySchema, 'query'),
  controller.getMonthlyReport.bind(controller),
);

export default router;
