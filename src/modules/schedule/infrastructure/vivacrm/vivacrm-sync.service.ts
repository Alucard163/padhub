import { Injectable, Logger } from '@nestjs/common';
import { sql } from 'kysely';
import { randomUUID } from 'crypto';
import type { Database } from '../persistence/kysely/database';
import type { SyncConfig } from '../../../../config';
import { VivacrmClient } from './vivacrm-client';
import { SyncLockError } from '../../../../shared/domain/exceptions/sync-lock.exception';

const SYNC_ADVISORY_LOCK_ID = 12345;

@Injectable()
export class VivacrmSyncService {
  private readonly logger = new Logger(VivacrmSyncService.name);

  constructor(
    private readonly db: Database,
    private readonly client: VivacrmClient,
    private readonly config: SyncConfig,
  ) {}

  async sync(): Promise<{ synced: number }> {
    const locked = await this.acquireLock();
    if (!locked) {
      throw new SyncLockError('Sync is already running');
    }

    try {
      const from = new Date();
      const to = new Date();
      to.setDate(to.getDate() + this.config.syncDaysAhead);

      const exercises = await this.client.fetchAllExercises(from, to);
      if (exercises.length === 0) {
        return { synced: 0 };
      }

      await this.db.transaction().execute(async (trx) => {
        for (const exercise of exercises) {
          const studioId = await this.upsertStudio(trx, exercise);
          const roomId = await this.upsertRoom(trx, exercise, studioId);
          const trainerIds = await this.upsertTrainers(trx, exercise);
          const trainingId = await this.upsertTraining(trx, exercise, studioId, roomId);
          await this.syncTrainingTrainers(trx, trainingId, trainerIds);
        }
      });

      this.logger.log(`Synced ${exercises.length} exercises`);
      return { synced: exercises.length };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown sync error';
      this.logger.error(`Sync failed: ${message}`);
      throw error;
    } finally {
      await this.releaseLock();
    }
  }

  private async acquireLock(): Promise<boolean> {
    const result = await this.db
      .selectNoFrom([sql<boolean>`pg_try_advisory_lock(${SYNC_ADVISORY_LOCK_ID})`.as('locked')])
      .executeTakeFirst();
    return !!result?.locked;
  }

  private async releaseLock(): Promise<void> {
    try {
      await this.db
        .selectNoFrom([sql<boolean>`pg_advisory_unlock(${SYNC_ADVISORY_LOCK_ID})`.as('unlocked')])
        .execute();
    } catch {
      // ignore unlock errors
    }
  }

  private async upsertStudio(
    trx: Database,
    exercise: { studio: { id: string; name: string; address: string } },
  ): Promise<string> {
    const id = randomUUID();
    await trx
      .insertInto('studios')
      .values({
        id,
        externalId: exercise.studio.id,
        name: exercise.studio.name,
        address: exercise.studio.address,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .onConflict((oc) =>
        oc.column('externalId').doUpdateSet({
          name: exercise.studio.name,
          address: exercise.studio.address,
          updatedAt: new Date(),
        }),
      )
      .execute();

    const row = await trx
      .selectFrom('studios')
      .select('id')
      .where('externalId', '=', exercise.studio.id)
      .executeTakeFirstOrThrow();
    return row.id;
  }

  private async upsertRoom(
    trx: Database,
    exercise: { room: { id: string; name: string }; studio: { id: string } },
    studioId: string,
  ): Promise<string> {
    const id = randomUUID();
    await trx
      .insertInto('rooms')
      .values({
        id,
        externalId: exercise.room.id,
        studioId,
        name: exercise.room.name,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .onConflict((oc) =>
        oc.column('externalId').doUpdateSet({
          studioId,
          name: exercise.room.name,
          updatedAt: new Date(),
        }),
      )
      .execute();

    const row = await trx
      .selectFrom('rooms')
      .select('id')
      .where('externalId', '=', exercise.room.id)
      .executeTakeFirstOrThrow();
    return row.id;
  }

  private async upsertTrainers(
    trx: Database,
    exercise: {
      trainers: Array<{
        id: string;
        firstName: string;
        lastName: string;
        photo: string | null;
        grade: { name: string } | null;
        bio: string | null;
      }>;
    },
  ): Promise<string[]> {
    const ids: string[] = [];
    for (const t of exercise.trainers) {
      const id = randomUUID();
      await trx
        .insertInto('trainers')
        .values({
          id,
          externalId: t.id,
          firstName: t.firstName,
          lastName: t.lastName,
          photoUrl: t.photo,
          gradeName: t.grade?.name ?? null,
          bio: t.bio,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .onConflict((oc) =>
          oc.column('externalId').doUpdateSet({
            firstName: t.firstName,
            lastName: t.lastName,
            photoUrl: t.photo,
            gradeName: t.grade?.name ?? null,
            bio: t.bio,
            updatedAt: new Date(),
          }),
        )
        .execute();

      const row = await trx
        .selectFrom('trainers')
        .select('id')
        .where('externalId', '=', t.id)
        .executeTakeFirstOrThrow();
      ids.push(row.id);
    }
    return ids;
  }

  private async upsertTraining(
    trx: Database,
    exercise: {
      id: string;
      direction: { id: number; name: string; description: string; duration: string | null };
      type: { id: number; name: string; color: string; format: string };
      timeFrom: string;
      timeTo: string;
      clientsCount: number;
      maxClientsCount: number;
      cancellationDeadline: string | null;
    },
    studioId: string,
    roomId: string,
  ): Promise<string> {
    const id = randomUUID();
    await trx
      .insertInto('trainings')
      .values({
        id,
        externalId: exercise.id,
        directionId: exercise.direction.id,
        directionName: exercise.direction.name,
        directionDuration: exercise.direction.duration,
        typeId: exercise.type.id,
        typeName: exercise.type.name,
        typeColor: exercise.type.color,
        typeFormat: exercise.type.format,
        timeFrom: new Date(exercise.timeFrom),
        timeTo: new Date(exercise.timeTo),
        clientsCount: exercise.clientsCount,
        maxClientsCount: exercise.maxClientsCount,
        studioId,
        roomId,
        cancellationDeadline: exercise.cancellationDeadline
          ? new Date(exercise.cancellationDeadline)
          : null,
        syncedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .onConflict((oc) =>
        oc.column('externalId').doUpdateSet({
          directionId: exercise.direction.id,
          directionName: exercise.direction.name,
          directionDuration: exercise.direction.duration,
          typeId: exercise.type.id,
          typeName: exercise.type.name,
          typeColor: exercise.type.color,
          typeFormat: exercise.type.format,
          timeFrom: new Date(exercise.timeFrom),
          timeTo: new Date(exercise.timeTo),
          clientsCount: exercise.clientsCount,
          maxClientsCount: exercise.maxClientsCount,
          studioId,
          roomId,
          cancellationDeadline: exercise.cancellationDeadline
            ? new Date(exercise.cancellationDeadline)
            : null,
          syncedAt: new Date(),
          updatedAt: new Date(),
        }),
      )
      .execute();

    const row = await trx
      .selectFrom('trainings')
      .select('id')
      .where('externalId', '=', exercise.id)
      .executeTakeFirstOrThrow();
    return row.id;
  }

  private async syncTrainingTrainers(
    trx: Database,
    trainingId: string,
    trainerIds: string[],
  ): Promise<void> {
    await trx.deleteFrom('training_trainers').where('trainingId', '=', trainingId).execute();

    for (const trainerId of trainerIds) {
      await trx.insertInto('training_trainers').values({ trainingId, trainerId }).execute();
    }
  }
}
