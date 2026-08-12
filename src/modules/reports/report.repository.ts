import { db } from '../../config/db';
import { Rental, Vehicle } from '../../types/models';

export interface RentalWithVehicle {
  rental_id: number;
  vehicle_id: number;
  vehicle_name: string;
  daily_rate: string;
  start_date: string;
  end_date: string;
}

export class ReportRepository {
  async findRentalsIntersectingMonth(
    monthStart: string,
    monthEnd: string,
    vehicleId?: number,
  ): Promise<RentalWithVehicle[]> {
    const query = db<Rental>('rentals')
      .join<Vehicle>('vehicles', 'vehicles.id', 'rentals.vehicle_id')
      .where('rentals.start_date', '<=', monthEnd)
      .andWhere('rentals.end_date', '>=', monthStart)
      .select(
        'rentals.id as rental_id',
        'rentals.vehicle_id as vehicle_id',
        'vehicles.name as vehicle_name',
        'vehicles.daily_rate as daily_rate',
        'rentals.start_date as start_date',
        'rentals.end_date as end_date',
      );

    if (vehicleId) {
      query.andWhere('rentals.vehicle_id', vehicleId);
    }

    return query;
  }
}
