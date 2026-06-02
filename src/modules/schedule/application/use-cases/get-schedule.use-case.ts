import { Injectable, Inject } from '@nestjs/common';
import type { TrainingRepositoryPort, TrainingFilter } from '../ports/training.repository.port';
import { TRAINING_REPOSITORY_PORT } from '../ports/training.repository.port';

@Injectable()
export class GetScheduleUseCase {
  constructor(
    @Inject(TRAINING_REPOSITORY_PORT)
    private readonly trainingRepo: TrainingRepositoryPort,
  ) {}

  execute(filter: TrainingFilter) {
    return this.trainingRepo.findAll(filter);
  }
}
