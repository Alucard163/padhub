import type { EnvConfig } from './env.validation';

export interface ServerConfig {
  nodeEnv: 'development' | 'production' | 'test';
  port: number;
}

export function createServerConfig(env: EnvConfig): ServerConfig {
  return {
    nodeEnv: env.NODE_ENV,
    port: env.PORT,
  };
}
