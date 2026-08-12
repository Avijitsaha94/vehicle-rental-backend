import { db } from '../../config/db';
import { Vehicle, CreateVehicleDto, UpdateVehicleDto } from '../../types/models';

interface FindAllParams {
  page: number;
  limit: number;
  category?: string;
  search?: string;
}

export class VehicleRepository {
  async findAll(params: FindAllParams): Promise<{ data: Vehicle[]; total: number }> {
    const { page, limit, category, search } = params;
    const offset = (page - 1) * limit;

    const baseQuery = db<Vehicle>('vehicles').whereNull('deleted_at');

    if (category) {
      baseQuery.andWhere('category', category);
    }
    if (search) {
      baseQuery.andWhere('name', 'ilike', `%${search}%`);
    }

    const countQuery = baseQuery.clone().count<{ count: string }[]>('id as count');
    const dataQuery = baseQuery
      .clone()
      .select('*')
      .orderBy('created_at', 'desc')
      .limit(limit)
      .offset(offset);

    const [countResult, data] = await Promise.all([countQuery, dataQuery]);
    const total = parseInt(countResult[0]?.count ?? '0', 10);

    return { data, total };
  }

  async findById(id: number): Promise<Vehicle | undefined> {
    return db<Vehicle>('vehicles').where({ id }).whereNull('deleted_at').first();
  }

  async findByIdIncludingDeleted(id: number): Promise<Vehicle | undefined> {
    return db<Vehicle>('vehicles').where({ id }).first();
  }

  async findByPlateNumber(plateNumber: string): Promise<Vehicle | undefined> {
    return db<Vehicle>('vehicles').where({ plate_number: plateNumber }).first();
  }

  async findByIdForRental(id: number): Promise<{ id: number; daily_rate: string } | undefined> {
    return db('vehicles').where({ id }).whereNull('deleted_at').select('id', 'daily_rate').first();
  }

  async create(dto: CreateVehicleDto & { photo_path: string | null }): Promise<Vehicle> {
    const insertData = { ...dto, daily_rate: dto.daily_rate.toString() };
    const [vehicle] = await db<Vehicle>('vehicles').insert(insertData).returning('*');
    return vehicle;
  }

  async update(
    id: number,
    dto: UpdateVehicleDto & { photo_path?: string | null },
  ): Promise<Vehicle | undefined> {
    const { daily_rate, ...rest } = dto;
    const updateData = {
      ...rest,
      ...(daily_rate !== undefined ? { daily_rate: daily_rate.toString() } : {}),
      updated_at: db.fn.now(),
    };
    const [vehicle] = await db<Vehicle>('vehicles').where({ id }).update(updateData).returning('*');
    return vehicle;
  }

  async softDelete(id: number): Promise<void> {
    await db<Vehicle>('vehicles').where({ id }).update({ deleted_at: db.fn.now() });
  }
}
