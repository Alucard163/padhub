import { Module, type Provider } from '@nestjs/common';
import { type Database } from './infrastructure/persistence/kysely/database';
import { KyselyModule } from '../../shared/infrastructure/database/kysely.module';
import { TRAINING_REPOSITORY_PORT } from './application/ports/training.repository.port';
import { STUDIO_REPOSITORY_PORT } from './application/ports/studio.repository.port';
import { TrainingRepository } from './infrastructure/persistence/kysely/training.repository';
import { StudioRepository } from './infrastructure/persistence/kysely/studio.repository';
import { VivacrmClient } from './infrastructure/vivacrm/vivacrm-client';
import { VivacrmSyncService } from './infrastructure/vivacrm/vivacrm-sync.service';
import { GetScheduleUseCase } from './application/use-cases/get-schedule.use-case';
import { GetTrainingDetailsUseCase } from './application/use-cases/get-training-details.use-case';
import { GetAvailableDatesUseCase } from './application/use-cases/get-available-dates.use-case';
import { GetStudiosUseCase } from './application/use-cases/get-studios.use-case';
import { SyncTrainingsUseCase } from './application/use-cases/sync-trainings.use-case';
import { ScheduleController } from './presentation/controllers/schedule.controller';
import { StudioController } from './presentation/controllers/studio.controller';
import { SyncController } from './presentation/controllers/sync.controller';
import type { SyncConfig } from '../../config';

const VIVACRM_CLIENT_PROVIDER: Provider = {
  provide: VivacrmClient,
  useFactory: (config: SyncConfig) => new VivacrmClient(config),
  inject: ['SYNC_CONFIG'],
};

const SYNC_SERVICE_PROVIDER: Provider = {
  provide: VivacrmSyncService,
  useFactory: (db: Database, client: VivacrmClient, config: SyncConfig) =>
    new VivacrmSyncService(db, client, config),
  inject: ['KYSQLY_DB', VivacrmClient, 'SYNC_CONFIG'],
};

const repositoryProviders: Provider[] = [
  {
    provide: TRAINING_REPOSITORY_PORT,
    useFactory: (db: Database) => new TrainingRepository(db),
    inject: ['KYSQLY_DB'],
  },
  {
    provide: STUDIO_REPOSITORY_PORT,
    useFactory: (db: Database) => new StudioRepository(db),
    inject: ['KYSQLY_DB'],
  },
];

@Module({
  imports: [KyselyModule],
  controllers: [ScheduleController, StudioController, SyncController],
  providers: [
    VIVACRM_CLIENT_PROVIDER,
    SYNC_SERVICE_PROVIDER,
    ...repositoryProviders,
    GetScheduleUseCase,
    GetTrainingDetailsUseCase,
    GetAvailableDatesUseCase,
    GetStudiosUseCase,
    SyncTrainingsUseCase,
  ],
})
export class ScheduleModule {}
