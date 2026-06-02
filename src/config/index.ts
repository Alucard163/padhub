import type { EnvConfig } from './env.validation';
import type { DatabaseConfig } from './database.config';
import type { SyncConfig } from './sync.config';
import type { ServerConfig } from './server.config';
import { createDatabaseConfig } from './database.config';
import { createSyncConfig } from './sync.config';
import { createServerConfig } from './server.config';

export type { DatabaseConfig, SyncConfig, ServerConfig, EnvConfig };

export interface AppConfig {
  database: DatabaseConfig;
  sync: SyncConfig;
  server: ServerConfig;
}

export function createAppConfig(env: EnvConfig): AppConfig {
  return {
    database: createDatabaseConfig(env),
    sync: createSyncConfig(env),
    server: createServerConfig(env),
  };
}

export { validateEnv } from './env.validation';
