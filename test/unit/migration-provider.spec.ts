import { describe, expect, it } from 'vitest';
import { createFileSystemMigrationProvider } from '../../src/shared/infrastructure/database/migration-provider';

describe('createFileSystemMigrationProvider', () => {
  it('loads schedule persistence migrations', async () => {
    const provider = await createFileSystemMigrationProvider();

    const migrations = await provider.getMigrations();

    expect(Object.keys(migrations)).toContain('001_initial');
  });
});
