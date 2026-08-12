import type { Knex } from 'knex';

export async function seed(knex: Knex): Promise<void> {
  await knex('rentals').del();

  const corolla = await knex('vehicles').where({ plate_number: 'DHK-1001' }).first();
  const civic = await knex('vehicles').where({ plate_number: 'DHK-1002' }).first();
  const hiace = await knex('vehicles').where({ plate_number: 'DHK-2001' }).first();
  const pajero = await knex('vehicles').where({ plate_number: 'DHK-3001' }).first();

  await knex('rentals').insert([
    // Month-boundary rental: spans July 29 - Aug 3, 2026.
    // Should contribute exactly 3 days (Aug 1,2,3) to the August 2026 report.
    {
      vehicle_id: corolla.id,
      customer_name: 'Karim Rahman',
      customer_phone: '01711000001',
      start_date: '2026-07-29',
      end_date: '2026-08-03',
      total_amount: 6 * parseFloat(corolla.daily_rate),
      status: 'completed',
    },
    {
      vehicle_id: civic.id,
      customer_name: 'Fatima Begum',
      customer_phone: '01711000002',
      start_date: '2026-08-05',
      end_date: '2026-08-10',
      total_amount: 6 * parseFloat(civic.daily_rate),
      status: 'completed',
    },
    {
      vehicle_id: hiace.id,
      customer_name: 'Jamal Uddin',
      customer_phone: '01711000003',
      start_date: '2026-08-08',
      end_date: '2026-08-15',
      total_amount: 8 * parseFloat(hiace.daily_rate),
      status: 'ongoing',
    },
    {
      vehicle_id: pajero.id,
      customer_name: 'Nasrin Akter',
      customer_phone: '01711000004',
      start_date: '2026-09-01',
      end_date: '2026-09-05',
      total_amount: 5 * parseFloat(pajero.daily_rate),
      status: 'booked',
    },
    // Same-day rental - tests the 1-day-minimum rule
    {
      vehicle_id: corolla.id,
      customer_name: 'Rakib Hasan',
      customer_phone: '01711000005',
      start_date: '2026-08-20',
      end_date: '2026-08-20',
      total_amount: 1 * parseFloat(corolla.daily_rate),
      status: 'booked',
    },
    {
      vehicle_id: civic.id,
      customer_name: 'Sadia Islam',
      customer_phone: '01711000006',
      start_date: '2026-08-12',
      end_date: '2026-08-14',
      total_amount: 3 * parseFloat(civic.daily_rate),
      status: 'cancelled',
    },
  ]);
}
