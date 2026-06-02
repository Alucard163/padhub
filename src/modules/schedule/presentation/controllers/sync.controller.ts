import { Controller, Post } from '@nestjs/common';
import { type SyncResponseDto } from '../dto/response/sync.response.dto';
import { SwaggerSyncTrainings } from '../swagger/schedule.swagger';
import { SyncTrainingsUseCase } from '../../application/use-cases/sync-trainings.use-case';

@Controller('api/sync')
export class SyncController {
  constructor(private readonly syncTrainings: SyncTrainingsUseCase) {}

  @Post()
  @SwaggerSyncTrainings()
  async sync(): Promise<SyncResponseDto> {
    return this.syncTrainings.execute();
  }
}
