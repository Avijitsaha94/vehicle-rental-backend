import { Request, Response } from 'express';
import { ReportService } from './report.service';
import { sendSuccess } from '../../utils/response.util';
import { ReportQueryDto } from '../../types/models';

const reportService = new ReportService();

export class ReportController {
  async getMonthlyReport(req: Request, res: Response): Promise<void> {
    const query = req.validatedQuery as unknown as ReportQueryDto;
    const report = await reportService.getMonthlyReport(query.month, query.vehicle_id);
    sendSuccess(res, report);
  }
}
