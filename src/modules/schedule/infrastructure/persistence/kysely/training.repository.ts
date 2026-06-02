import { Injectable } from '@nestjs/common';
import { sql } from 'kysely';
import type { Database } from './database';
import type {
  TrainingRepositoryPort,
  TrainingFilter,
} from '../../../application/ports/training.repository.port';
import type { TrainingWithDetails } from '../../../domain/types';
import { Training } from '../../../domain/entities/training.entity';
import { Studio } from '../../../domain/entities/studio.entity';
import { Room } from '../../../domain/entities/room.entity';
import { Trainer } from '../../../domain/entities/trainer.entity';

@Injectable()
export class TrainingRepository implements TrainingRepositoryPort {
  constructor(private readonly db: Database) {}

  async findAll(filter: TrainingFilter): Promise<TrainingWithDetails[]> {
    let query = this.db
      .selectFrom('trainings')
      .innerJoin('studios', 'trainings.studioId', 'studios.id')
      .innerJoin('rooms', 'trainings.roomId', 'rooms.id')
      .selectAll('trainings')
      .select([
        'studios.name as studioName',
        'studios.address as studioAddress',
        'studios.city as studioCity',
        'studios.mainPhotoUrl as studioMainPhotoUrl',
        'rooms.name as roomName',
      ]);

    if (filter.from) {
      query = query.where('timeFrom', '>=', filter.from);
    }
    if (filter.to) {
      query = query.where('timeFrom', '<', filter.to);
    }
    if (filter.studioId) {
      query = query.where('trainings.studioId', '=', filter.studioId);
    }

    query = query.orderBy('timeFrom', 'asc');

    const rows = await query.execute();

    const results: TrainingWithDetails[] = [];
    for (const row of rows) {
      const trainers = await this.getTrainersForTraining(row.id);
      const training = this.mapToTraining(row, trainers);
      const studio = new Studio(
        row.studioId,
        '',
        row.studioName ?? '',
        row.studioAddress ?? null,
        row.studioCity ?? null,
        row.studioMainPhotoUrl ?? null,
      );
      const room = new Room(row.roomId, '', row.studioId, row.roomName ?? '');
      results.push(Object.assign(training, { studio, room }));
    }

    return results;
  }

  async findById(id: string): Promise<TrainingWithDetails | null> {
    const row = await this.db
      .selectFrom('trainings')
      .innerJoin('studios', 'trainings.studioId', 'studios.id')
      .innerJoin('rooms', 'trainings.roomId', 'rooms.id')
      .selectAll('trainings')
      .select([
        'studios.name as studioName',
        'studios.address as studioAddress',
        'studios.city as studioCity',
        'studios.mainPhotoUrl as studioMainPhotoUrl',
        'studios.externalId as studioExternalId',
        'rooms.name as roomName',
        'rooms.externalId as roomExternalId',
      ])
      .where('trainings.id', '=', id)
      .executeTakeFirst();

    if (!row) return null;

    const trainers = await this.getTrainersForTraining(row.id);
    const training = this.mapToTraining(row, trainers);
    const studio = new Studio(
      row.studioId,
      row.studioExternalId ?? '',
      row.studioName ?? '',
      row.studioAddress ?? null,
      row.studioCity ?? null,
      row.studioMainPhotoUrl ?? null,
    );
    const room = new Room(row.roomId, row.roomExternalId ?? '', row.studioId, row.roomName ?? '');

    return Object.assign(training, { studio, room });
  }

  async findAvailableDates(
    from: Date,
    to: Date,
  ): Promise<Array<{ date: string; trainingCount: number }>> {
    const rows = await this.db
      .selectFrom('trainings')
      .select([
        sql<string>`DATE(${sql.ref('timeFrom')})`.as('date'),
        sql<number>`COUNT(*)`.as('trainingCount'),
      ])
      .where('timeFrom', '>=', from)
      .where('timeFrom', '<', to)
      .groupBy(sql`DATE(${sql.ref('timeFrom')})`)
      .orderBy('date', 'asc')
      .execute();

    return rows.map((r) => ({
      date: String(r.date),
      trainingCount: Number(r.trainingCount),
    }));
  }

  private async getTrainersForTraining(trainingId: string): Promise<Trainer[]> {
    const rows = await this.db
      .selectFrom('training_trainers')
      .innerJoin('trainers', 'training_trainers.trainerId', 'trainers.id')
      .selectAll('trainers')
      .where('training_trainers.trainingId', '=', trainingId)
      .execute();

    return rows.map(
      (r) =>
        new Trainer(r.id, r.externalId, r.firstName, r.lastName, r.photoUrl, r.gradeName, r.bio),
    );
  }

  private mapToTraining(row: Record<string, unknown>, trainers: Trainer[]): Training {
    return new Training(
      row.id as string,
      row.externalId as string,
      row.directionId as number,
      row.directionName as string,
      (row.directionDuration as string) ?? null,
      row.typeId as number,
      row.typeName as string,
      (row.typeColor as string) ?? null,
      (row.typeFormat as string) ?? null,
      new Date(row.timeFrom as string),
      new Date(row.timeTo as string),
      row.clientsCount as number,
      row.maxClientsCount as number,
      row.studioId as string,
      row.roomId as string,
      row.cancellationDeadline ? new Date(row.cancellationDeadline as string) : null,
      trainers,
      new Date(row.syncedAt as string),
      new Date(row.createdAt as string),
      new Date(row.updatedAt as string),
    );
  }
}
