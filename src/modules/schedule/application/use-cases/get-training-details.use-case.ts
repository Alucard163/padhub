import { Injectable, Inject } from '@nestjs/common';
import type { TrainingRepositoryPort } from '../ports/training.repository.port';
import { TRAINING_REPOSITORY_PORT } from '../ports/training.repository.port';
import { NotFoundError } from '../../../../shared/domain/exceptions/not-found.exception';

@Injectable()
export class GetTrainingDetailsUseCase {
  constructor(
    @Inject(TRAINING_REPOSITORY_PORT)
    private readonly trainingRepo: TrainingRepositoryPort,
  ) {}

  async execute(id: string) {
    const training = await this.trainingRepo.findById(id);
    if (!training) {
      throw new NotFoundError(`Training with id ${id} not found`);
    }
    return training;
  }
}
