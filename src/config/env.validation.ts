import { z } from 'zod';
import 'dotenv/config';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3000),
  DB_HOST: z.string(),
  DB_PORT: z.coerce.number().default(5432),
  DB_NAME: z.string(),
  DB_USER: z.string(),
  DB_PASSWORD: z.string(),
  VIVACRM_BASE_URL: z.url(),
  VIVACRM_TENANT_KEY: z.string(),
  VIVACRM_TYPE_ID: z.coerce.number().default(605),
  VIVACRM_SYNC_DAYS_AHEAD: z.coerce.number().default(14),
  VIVACRM_SYNC_INTERVAL_MINUTES: z.coerce.number().default(15),
});

export type EnvConfig = z.infer<typeof envSchema>;

export function validateEnv(): EnvConfig {
  return envSchema.parse(process.env);
}
