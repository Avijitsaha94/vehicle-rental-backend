import { Knex } from 'knex';
import { db } from '../../config/db';
import { Rental, RentalStatus } from '../../types/models';

interface FindAllParams {
  page: number;
  limit: number;
  vehicle_id?: number;
  status?: RentalStatus;
  start_date?: string;
  end_date?: string;
}

const ACTIVE_STATUSES: RentalStatus[] = ['booked', 'ongoing'];

export class RentalRepository {
  async findAll(params: FindAllParams): Promise<{ data: Rental[]; total: number }> {
    const { page, limit, vehicle_id, status, start_date, end_date } = params;
    const offset = (page - 1) * limit;

    const baseQuery = db<Rental>('rentals');

    if (vehicle_id) baseQuery.andWhere('vehicle_id', vehicle_id);
    if (status) baseQuery.andWhere('status', status);
    if (start_date) baseQuery.andWhere('start_date', '>=', start_date);
    if (end_date) baseQuery.andWhere('end_date', '<=', end_date);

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

  async findById(id: number, trx?: Knex.Transaction): Promise<Rental | undefined> {
    const query = trx ? trx<Rental>('rentals') : db<Rental>('rentals');
    return query.where({ id }).first();
  }

  async findOverlapping(
    vehicleId: number,
    startDate: string,
    endDate: string,
    excludeRentalId?: number,
    trx?: Knex.Transaction,
  ): Promise<Rental[]> {
    const query = trx ? trx<Rental>('rentals') : db<Rental>('rentals');

    const q = query
      .where('vehicle_id', vehicleId)
      .whereIn('status', ACTIVE_STATUSES)
      .andWhere('start_date', '<=', endDate)
      .andWhere('end_date', '>=', startDate);

    if (excludeRentalId) {
      q.andWhereNot('id', excludeRentalId);
    }

    return q.select('*');
  }

  async create(
    data: {
      vehicle_id: number;
      customer_name: string;
      customer_phone: string;
      start_date: string;
      end_date: string;
      total_amount: number;
      status: RentalStatus;
    },
    trx?: Knex.Transaction,
  ): Promise<Rental> {
    const query = trx ? trx<Rental>('rentals') : db<Rental>('rentals');
    const insertData = { ...data, total_amount: data.total_amount.toString() };
    const [rental] = await query.insert(insertData).returning('*');
    return rental;
  }

  async update(
    id: number,
    data: Partial<{
      customer_name: string;
      customer_phone: string;
      start_date: string;
      end_date: string;
      total_amount: number;
      status: RentalStatus;
    }>,
    trx?: Knex.Transaction,
  ): Promise<Rental | undefined> {
    const query = trx ? trx<Rental>('rentals') : db<Rental>('rentals');
    const { total_amount, ...rest } = data;
    const updateData = {
      ...rest,
      ...(total_amount !== undefined ? { total_amount: total_amount.toString() } : {}),
      updated_at: db.fn.now(),
    };
    const [rental] = await query.where({ id }).update(updateData).returning('*');
    return rental;
  }

  async delete(id: number): Promise<void> {
    await db<Rental>('rentals').where({ id }).del();
  }

  async runInTransaction<T>(callback: (trx: Knex.Transaction) => Promise<T>): Promise<T> {
    return db.transaction(callback);
  }
}
