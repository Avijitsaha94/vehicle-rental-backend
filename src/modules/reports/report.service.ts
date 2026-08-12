import { ReportRepository } from './report.repository';
import { AppError } from '../../utils/AppError';
import {
  getMonthRange,
  clampRangeToMonth,
  inclusiveDaysBetween,
  isValidMonthString,
} from '../../utils/date.util';
import { MonthlyReportResponse, VehicleReportItem } from '../../types/models';

interface VehicleAccumulator {
  id: number;
  name: string;
  total_bookings: number;
  days_rented: number;
  revenue: number;
}

export class ReportService {
  private repo = new ReportRepository();

  async getMonthlyReport(month: string, vehicleId?: number): Promise<MonthlyReportResponse> {
    if (!isValidMonthString(month)) {
      throw AppError.badRequest('Invalid month format, expected YYYY-MM');
    }

    const { start: monthStart, end: monthEnd } = getMonthRange(month);
    const rentals = await this.repo.findRentalsIntersectingMonth(monthStart, monthEnd, vehicleId);

    const vehicleMap = new Map<number, VehicleAccumulator>();

    for (const rental of rentals) {
      const clamped = clampRangeToMonth(rental.start_date, rental.end_date, monthStart, monthEnd);
      if (!clamped) continue;

      const daysInMonth = inclusiveDaysBetween(clamped.start, clamped.end);
      const dailyRate = parseFloat(rental.daily_rate);
      const revenueInMonth = daysInMonth * dailyRate;

      const existing = vehicleMap.get(rental.vehicle_id);
      if (existing) {
        existing.total_bookings += 1;
        existing.days_rented += daysInMonth;
        existing.revenue += revenueInMonth;
      } else {
        vehicleMap.set(rental.vehicle_id, {
          id: rental.vehicle_id,
          name: rental.vehicle_name,
          total_bookings: 1,
          days_rented: daysInMonth,
          revenue: revenueInMonth,
        });
      }
    }

    const vehicles: VehicleReportItem[] = Array.from(vehicleMap.values()).map((v) => ({
      ...v,
      revenue: Math.round(v.revenue * 100) / 100,
    }));

    vehicles.sort((a, b) => b.revenue - a.revenue);

    const top_vehicle = vehicles.length > 0 ? vehicles[0] : null;

    return { month, vehicles, top_vehicle };
  }
}
