import { Module, type OnModuleDestroy, Inject } from '@nestjs/common';
import { type Kysely } from 'kysely';
import { createKyselyInstance, type Database } from './kysely-factory';
import type { DatabaseConfig } from '../../../config';

export const KYSQLY_DB = 'KYSQLY_DB';

@Module({
  providers: [
    {
      provide: KYSQLY_DB,
      useFactory: (config: DatabaseConfig) => createKyselyInstance(config),
      inject: ['DATABASE_CONFIG'],
    },
  ],
  exports: [KYSQLY_DB],
})
export class KyselyModule implements OnModuleDestroy {
  constructor(@Inject(KYSQLY_DB) private readonly db: Kysely<Database>) {}

  async onModuleDestroy(): Promise<void> {
    await this.db.destroy();
  }
}
