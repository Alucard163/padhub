import { Injectable, Inject } from '@nestjs/common';
import type { TrainingRepositoryPort } from '../ports/training.repository.port';
import { TRAINING_REPOSITORY_PORT } from '../ports/training.repository.port';

@Injectable()
export class GetAvailableDatesUseCase {
  constructor(
    @Inject(TRAINING_REPOSITORY_PORT)
    private readonly trainingRepo: TrainingRepositoryPort,
  ) {}

  execute(from: Date, to: Date) {
    return this.trainingRepo.findAvailableDates(from, to);
  }
}
