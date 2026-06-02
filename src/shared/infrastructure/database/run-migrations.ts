import { Kysely, CamelCasePlugin, PostgresDialect, Migrator } from 'kysely';
import { Pool } from 'pg';
import { validateEnv } from '../../../config';
import { createDatabaseConfig } from '../../../config/database.config';
import { createFileSystemMigrationProvider } from './migration-provider';

async function main(): Promise<void> {
  const databaseConfig = createDatabaseConfig(validateEnv());
  const db = new Kysely({
    dialect: new PostgresDialect({
      pool: new Pool({
        host: databaseConfig.host,
        port: databaseConfig.port,
        database: databaseConfig.database,
        user: databaseConfig.user,
        password: databaseConfig.password,
      }),
    }),
    plugins: [new CamelCasePlugin()],
  });

  try {
    const migrator = new Migrator({
      db,
      provider: await createFileSystemMigrationProvider(),
    });

    const { error, results } = await migrator.migrateToLatest();

    for (const result of results ?? []) {
      if (result.status === 'Success') {
        console.log(`Migration "${result.migrationName}" was executed successfully`);
      } else if (result.status === 'Error') {
        console.error(`Migration "${result.migrationName}" failed`);
      }
    }

    if (error) {
      console.error('Migration failed:', error);
      process.exit(1);
    }
  } finally {
    await db.destroy();
  }
}

main().catch((err: unknown) => {
  console.error('Fatal:', err);
  process.exit(1);
});
