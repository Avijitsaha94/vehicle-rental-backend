import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('rentals', (table) => {
    table.increments('id').primary();
    table
      .integer('vehicle_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('vehicles')
      .onDelete('RESTRICT'); // don't allow deleting a vehicle that has rental history
    table.string('customer_name').notNullable();
    table.string('customer_phone').notNullable();
    table.date('start_date').notNullable();
    table.date('end_date').notNullable();
    table.decimal('total_amount', 10, 2).notNullable();
    table
      .enu('status', ['booked', 'ongoing', 'completed', 'cancelled'], {
        useNative: true,
        enumName: 'rental_status',
      })
      .notNullable()
      .defaultTo('booked');
    table.timestamps(true, true);

    // Indexes that matter most for the overlap check and report queries
    table.index('vehicle_id');
    table.index('status');
    table.index(['start_date', 'end_date']);
  });

  // Extra safety net: end_date can never be before start_date (Postgres check constraint)
  await knex.raw(
    'ALTER TABLE rentals ADD CONSTRAINT chk_rental_dates CHECK (end_date >= start_date)',
  );
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('rentals');
  await knex.raw('DROP TYPE IF EXISTS rental_status');
}
