import { TrainingStatus } from '../enums/training-status.enum';
import { type Trainer } from './trainer.entity';

export class Training {
  constructor(
    public readonly id: string,
    public readonly externalId: string,
    public readonly directionId: number,
    public readonly directionName: string,
    public readonly directionDuration: string | null,
    public readonly typeId: number,
    public readonly typeName: string,
    public readonly typeColor: string | null,
    public readonly typeFormat: string | null,
    public readonly timeFrom: Date,
    public readonly timeTo: Date,
    public readonly clientsCount: number,
    public readonly maxClientsCount: number,
    public readonly studioId: string,
    public readonly roomId: string,
    public readonly cancellationDeadline: Date | null,
    public readonly trainers: Trainer[],
    public readonly syncedAt: Date,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}

  getStatus(): TrainingStatus {
    return this.clientsCount >= this.maxClientsCount
      ? TrainingStatus.FULL
      : TrainingStatus.AVAILABLE;
  }
}
