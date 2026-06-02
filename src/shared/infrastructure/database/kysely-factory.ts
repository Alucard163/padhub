import { Kysely, CamelCasePlugin, PostgresDialect } from 'kysely';
import { Pool } from 'pg';

export interface Database {}

export function createKyselyInstance(config: {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
}): Kysely<Database> {
  return new Kysely<Database>({
    dialect: new PostgresDialect({
      pool: new Pool({
        host: config.host,
        port: config.port,
        database: config.database,
        user: config.user,
        password: config.password,
      }),
    }),
    plugins: [new CamelCasePlugin()],
  });
}
