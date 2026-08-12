import type { Knex } from 'knex';

export async function seed(knex: Knex): Promise<void> {
  await knex('rentals').del(); // clear first due to FK dependency
  await knex('vehicles').del();

  await knex('vehicles').insert([
    {
      name: 'Toyota Corolla',
      plate_number: 'DHK-1001',
      category: 'Sedan',
      daily_rate: 45.0,
      photo_path: null,
    },
    {
      name: 'Honda Civic',
      plate_number: 'DHK-1002',
      category: 'Sedan',
      daily_rate: 50.0,
      photo_path: null,
    },
    {
      name: 'Toyota Hiace',
      plate_number: 'DHK-2001',
      category: 'Van',
      daily_rate: 90.0,
      photo_path: null,
    },
    {
      name: 'Mitsubishi Pajero',
      plate_number: 'DHK-3001',
      category: 'SUV',
      daily_rate: 110.0,
      photo_path: null,
    },
    {
      name: 'Suzuki Alto',
      plate_number: 'DHK-4001',
      category: 'Hatchback',
      daily_rate: 30.0,
      photo_path: null,
    },
  ]);
}
