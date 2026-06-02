import type { EnvConfig } from './env.validation';

export interface SyncConfig {
  vivacrmBaseUrl: string;
  tenantKey: string;
  typeId: number;
  syncDaysAhead: number;
  syncIntervalMinutes: number;
}

export function createSyncConfig(env: EnvConfig): SyncConfig {
  return {
    vivacrmBaseUrl: env.VIVACRM_BASE_URL,
    tenantKey: env.VIVACRM_TENANT_KEY,
    typeId: env.VIVACRM_TYPE_ID,
    syncDaysAhead: env.VIVACRM_SYNC_DAYS_AHEAD,
    syncIntervalMinutes: env.VIVACRM_SYNC_INTERVAL_MINUTES,
  };
}
