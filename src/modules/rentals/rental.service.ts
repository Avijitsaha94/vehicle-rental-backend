import { RentalRepository } from './rental.repository';
import { VehicleRepository } from '../vehicles/vehicle.repository';
import { AppError } from '../../utils/AppError';
import { inclusiveDaysBetween } from '../../utils/date.util';
import {
  Rental,
  CreateRentalDto,
  UpdateRentalDto,
  PaginatedResponse,
  RentalStatus,
} from '../../types/models';

interface FindAllParams {
  page: number;
  limit: number;
  vehicle_id?: number;
  status?: RentalStatus;
  start_date?: string;
  end_date?: string;
}

export class RentalService {
  private repo = new RentalRepository();
  private vehicleRepo = new VehicleRepository();

  async findAll(params: FindAllParams): Promise<PaginatedResponse<Rental>> {
    const { data, total } = await this.repo.findAll(params);
    return {
      data,
      meta: {
        page: params.page,
        limit: params.limit,
        total,
        totalPages: Math.ceil(total / params.limit) || 1,
      },
    };
  }

  async findById(id: number): Promise<Rental> {
    const rental = await this.repo.findById(id);
    if (!rental) {
      throw AppError.notFound('Rental not found');
    }
    return rental;
  }

  async create(dto: CreateRentalDto): Promise<Rental> {
    return this.repo.runInTransaction(async (trx) => {
      const vehicle = await this.vehicleRepo.findByIdForRental(dto.vehicle_id);
      if (!vehicle) {
        throw AppError.notFound('Vehicle not found');
      }

      const overlapping = await this.repo.findOverlapping(
        dto.vehicle_id,
        dto.start_date,
        dto.end_date,
        undefined,
        trx,
      );

      if (overlapping.length > 0) {
        throw AppError.conflict(
          'This vehicle already has an active rental overlapping the requested dates',
        );
      }

      const days = inclusiveDaysBetween(dto.start_date, dto.end_date);
      const totalAmount = days * parseFloat(vehicle.daily_rate);

      return this.repo.create(
        {
          vehicle_id: dto.vehicle_id,
          customer_name: dto.customer_name,
          customer_phone: dto.customer_phone,
          start_date: dto.start_date,
          end_date: dto.end_date,
          total_amount: totalAmount,
          status: dto.status ?? 'booked',
        },
        trx,
      );
    });
  }

  async update(id: number, dto: UpdateRentalDto): Promise<Rental> {
    return this.repo.runInTransaction(async (trx) => {
      const existing = await this.repo.findById(id, trx);
      if (!existing) {
        throw AppError.notFound('Rental not found');
      }

      const newStartDate = dto.start_date ?? existing.start_date;
      const newEndDate = dto.end_date ?? existing.end_date;
      const datesChanged = newStartDate !== existing.start_date || newEndDate !== existing.end_date;

      if (datesChanged) {
        const overlapping = await this.repo.findOverlapping(
          existing.vehicle_id,
          newStartDate,
          newEndDate,
          id,
          trx,
        );
        if (overlapping.length > 0) {
          throw AppError.conflict(
            'This vehicle already has an active rental overlapping the requested dates',
          );
        }
      }

      const updatePayload: Partial<{
        customer_name: string;
        customer_phone: string;
        start_date: string;
        end_date: string;
        total_amount: number;
        status: RentalStatus;
      }> = { ...dto };

      if (datesChanged) {
        const vehicle = await this.vehicleRepo.findByIdForRental(existing.vehicle_id);
        if (!vehicle) {
          throw AppError.notFound('Vehicle not found');
        }
        const days = inclusiveDaysBetween(newStartDate, newEndDate);
        updatePayload.total_amount = days * parseFloat(vehicle.daily_rate);
      }

      const updated = await this.repo.update(id, updatePayload, trx);
      if (!updated) {
        throw AppError.notFound('Rental not found');
      }
      return updated;
    });
  }

  async delete(id: number): Promise<void> {
    const existing = await this.repo.findById(id);
    if (!existing) {
      throw AppError.notFound('Rental not found');
    }
    await this.repo.delete(id);
  }
}
