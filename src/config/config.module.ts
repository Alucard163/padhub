import { Global, Module } from '@nestjs/common';
import { createAppConfig, validateEnv } from './index';

const env = validateEnv();
const appConfig = createAppConfig(env);

@Global()
@Module({
  providers: [
    { provide: 'DATABASE_CONFIG', useValue: appConfig.database },
    { provide: 'SYNC_CONFIG', useValue: appConfig.sync },
    { provide: 'SERVER_CONFIG', useValue: appConfig.server },
  ],
  exports: ['DATABASE_CONFIG', 'SYNC_CONFIG', 'SERVER_CONFIG'],
})
export class AppConfigModule {}
