import { Injectable } from '@nestjs/common';
import { VivacrmSyncService } from '../../infrastructure/vivacrm/vivacrm-sync.service';

@Injectable()
export class SyncTrainingsUseCase {
  constructor(private readonly syncService: VivacrmSyncService) {}

  execute() {
    return this.syncService.sync();
  }
}
