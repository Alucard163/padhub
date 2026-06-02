import type { TrainingWithDetails } from '../../domain/types';

export interface TrainingFilter {
  from?: Date;
  to?: Date;
  studioId?: string;
}

export const TRAINING_REPOSITORY_PORT = Symbol('TRAINING_REPOSITORY_PORT');

export interface TrainingRepositoryPort {
  findAll(filter: TrainingFilter): Promise<TrainingWithDetails[]>;
  findById(id: string): Promise<TrainingWithDetails | null>;
  findAvailableDates(from: Date, to: Date): Promise<Array<{ date: string; trainingCount: number }>>;
}
