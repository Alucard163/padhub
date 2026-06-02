import { GenericContainer, type StartedTestContainer, Wait } from 'testcontainers';
import { Kysely } from 'kysely';
import { CamelCasePlugin, PostgresDialect } from 'kysely';
import { Pool } from 'pg';
import type { DatabaseTables } from '../../src/modules/schedule/infrastructure/persistence/kysely/tables';
import { up } from '../../src/modules/schedule/infrastructure/persistence/kysely/migrations/001_initial';

export type TestDatabase = Kysely<DatabaseTables>;

export interface TestDatabaseResult {
  container: StartedTestContainer;
  db: TestDatabase;
  connectionString: string;
}

export async function setupTestDatabase(): Promise<TestDatabaseResult> {
  const container = await new GenericContainer('postgres:16-alpine')
    .withEnvironment({
      POSTGRES_DB: 'padhub_test',
      POSTGRES_USER: 'test',
      POSTGRES_PASSWORD: 'test',
    })
    .withExposedPorts(5432)
    .withWaitStrategy(Wait.forListeningPorts())
    .start();

  const host = container.getHost();
  const port = container.getMappedPort(5432);
  const connectionString = `postgresql://test:test@${host}:${port}/padhub_test`;

  const db = new Kysely<DatabaseTables>({
    dialect: new PostgresDialect({
      pool: new Pool({ connectionString }),
    }),
    plugins: [new CamelCasePlugin()],
  });

  await up(db as Kysely<unknown>);

  return { container, db, connectionString };
}

export async function teardownTestDatabase(result?: TestDatabaseResult): Promise<void> {
  if (!result) {
    return;
  }

  await result.db.destroy();
  await result.container.stop();
}
