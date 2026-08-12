import knex from 'knex';
import { types } from 'pg';
import { env } from './env';

// By default node-postgres parses SQL `date` columns into JS Date objects,
// which shift based on the process's local timezone and break every place
// in this app that treats start_date/end_date as plain 'YYYY-MM-DD' strings
// (the overlap check, total_amount calculation, and the monthly report all
// rely on string comparison/parsing). OID 1082 = date. Returning the raw
// string keeps date handling consistent and timezone-safe everywhere.
types.setTypeParser(1082, (value: string) => value);

export const db = knex({
  client: env.db.client,
  connection: {
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: env.db.database,
  },
  pool: {
    min: env.db.poolMin,
    max: env.db.poolMax,
  },
});
