import { promises as fs } from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import type { Migration, MigrationProvider } from 'kysely';

const MIGRATIONS_SOURCE_DIR = path.resolve(
  process.cwd(),
  'src/modules/schedule/infrastructure/persistence/kysely/migrations',
);
const MIGRATIONS_DIST_DIR = path.resolve(
  process.cwd(),
  'dist/modules/schedule/infrastructure/persistence/kysely/migrations',
);

class FileSystemMigrationProvider implements MigrationProvider {
  constructor(private readonly migrationsDir: string) {}

  async getMigrations(): Promise<Record<string, Migration>> {
    const files = await fs.readdir(this.migrationsDir);
    const migrations: Record<string, Migration> = {};
    const sortedFiles = files.filter((file) => file.endsWith('.ts') || file.endsWith('.js')).sort();

    for (const file of sortedFiles) {
      const filePath = path.join(this.migrationsDir, file);
      const imported = (await import(pathToFileURL(filePath).href)) as Migration;
      migrations[file.replace(/\.(ts|js)$/, '')] = imported;
    }

    return migrations;
  }
}

export async function resolveMigrationsDir(): Promise<string> {
  for (const migrationsDir of [MIGRATIONS_SOURCE_DIR, MIGRATIONS_DIST_DIR]) {
    try {
      const stat = await fs.stat(migrationsDir);
      if (stat.isDirectory()) {
        return migrationsDir;
      }
    } catch {
      // Try next candidate.
    }
  }

  throw new Error(
    `Migrations directory was not found. Checked: ${MIGRATIONS_SOURCE_DIR}, ${MIGRATIONS_DIST_DIR}`,
  );
}

export async function createFileSystemMigrationProvider(): Promise<MigrationProvider> {
  return new FileSystemMigrationProvider(await resolveMigrationsDir());
}
