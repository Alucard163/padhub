import { randomUUID } from 'crypto';
import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { ClsModule } from 'nestjs-cls';
import { nanoid } from 'nanoid';
import { Registry, collectDefaultMetrics } from 'prom-client';
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import { ScheduleController } from '../../src/modules/schedule/presentation/controllers/schedule.controller';
import { StudioController } from '../../src/modules/schedule/presentation/controllers/studio.controller';
import { SyncController } from '../../src/modules/schedule/presentation/controllers/sync.controller';
import { ReadinessController } from '../../src/shared/infrastructure/health/readiness.controller';
import { LivenessController } from '../../src/shared/infrastructure/health/liveness.controller';
import { MetricsController } from '../../src/shared/infrastructure/metrics/metrics.controller';
import { GetScheduleUseCase } from '../../src/modules/schedule/application/use-cases/get-schedule.use-case';
import { GetTrainingDetailsUseCase } from '../../src/modules/schedule/application/use-cases/get-training-details.use-case';
import { GetAvailableDatesUseCase } from '../../src/modules/schedule/application/use-cases/get-available-dates.use-case';
import { GetStudiosUseCase } from '../../src/modules/schedule/application/use-cases/get-studios.use-case';
import { SyncTrainingsUseCase } from '../../src/modules/schedule/application/use-cases/sync-trainings.use-case';
import { TRAINING_REPOSITORY_PORT } from '../../src/modules/schedule/application/ports/training.repository.port';
import { STUDIO_REPOSITORY_PORT } from '../../src/modules/schedule/application/ports/studio.repository.port';
import { TrainingRepository } from '../../src/modules/schedule/infrastructure/persistence/kysely/training.repository';
import { StudioRepository } from '../../src/modules/schedule/infrastructure/persistence/kysely/studio.repository';
import { KYSQLY_DB } from '../../src/shared/infrastructure/database/kysely.module';
import { GlobalExceptionFilter } from '../../src/shared/infrastructure/http/filters/global-exception.filter';
import {
  setupTestDatabase,
  teardownTestDatabase,
  type TestDatabaseResult,
} from '../utils/database-test-container';
import type { Database } from '../../src/modules/schedule/infrastructure/persistence/kysely/database';

interface ErrorResponse {
  statusCode: number;
  message: string | string[];
  error: string;
  requestId: string;
}

describe('Schedule HTTP API (integration)', () => {
  let testDb: TestDatabaseResult | undefined;
  let app: INestApplication;
  let baseUrl: string;
  const syncMock = vi.fn<() => Promise<{ synced: number }>>();

  beforeAll(async () => {
    testDb = await setupTestDatabase();

    const moduleRef = await Test.createTestingModule({
      imports: [
        ClsModule.forRoot({
          global: true,
          middleware: {
            mount: true,
            generateId: true,
            idGenerator: (req: { headers: Record<string, string | string[] | undefined> }) => {
              const headerValue = req.headers['x-request-id'];
              const requestId = Array.isArray(headerValue) ? headerValue[0] : headerValue;
              return typeof requestId === 'string' && requestId.length > 0 ? requestId : nanoid();
            },
          },
        }),
      ],
      controllers: [
        ScheduleController,
        StudioController,
        SyncController,
        ReadinessController,
        LivenessController,
        MetricsController,
      ],
      providers: [
        { provide: KYSQLY_DB, useValue: testDb.db },
        {
          provide: TRAINING_REPOSITORY_PORT,
          useFactory: (db: Database) => new TrainingRepository(db),
          inject: [KYSQLY_DB],
        },
        {
          provide: STUDIO_REPOSITORY_PORT,
          useFactory: (db: Database) => new StudioRepository(db),
          inject: [KYSQLY_DB],
        },
        {
          provide: Registry,
          useFactory: () => {
            const registry = new Registry();
            collectDefaultMetrics({ register: registry });
            return registry;
          },
        },
        GetScheduleUseCase,
        GetTrainingDetailsUseCase,
        GetAvailableDatesUseCase,
        GetStudiosUseCase,
        { provide: SyncTrainingsUseCase, useValue: { execute: syncMock } },
        { provide: APP_FILTER, useClass: GlobalExceptionFilter },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.listen(0, '127.0.0.1');
    baseUrl = await app.getUrl();
  }, 60_000);

  afterAll(async () => {
    await app?.close();
    await teardownTestDatabase(testDb);
  });

  beforeEach(async () => {
    syncMock.mockResolvedValue({ synced: 0 });
    await testDb?.db.deleteFrom('training_trainers').execute();
    await testDb?.db.deleteFrom('trainings').execute();
    await testDb?.db.deleteFrom('trainers').execute();
    await testDb?.db.deleteFrom('rooms').execute();
    await testDb?.db.deleteFrom('studios').execute();
  });

  async function seedSchedule() {
    const studioId = randomUUID();
    const roomId = randomUUID();
    const trainerId = randomUUID();
    const trainingId = randomUUID();

    await testDb!.db
      .insertInto('studios')
      .values({
        id: studioId,
        externalId: `studio-${studioId}`,
        name: 'Padel Hub Авиапарк',
        address: 'Москва',
      })
      .execute();

    await testDb!.db
      .insertInto('rooms')
      .values({
        id: roomId,
        externalId: `room-${roomId}`,
        studioId,
        name: 'Корт 1',
      })
      .execute();

    await testDb!.db
      .insertInto('trainers')
      .values({
        id: trainerId,
        externalId: `trainer-${trainerId}`,
        firstName: 'Иван',
        lastName: 'Петров',
      })
      .execute();

    await testDb!.db
      .insertInto('trainings')
      .values({
        id: trainingId,
        externalId: `training-${trainingId}`,
        directionId: 3108,
        directionName: 'Первая пробная тренировка',
        directionDuration: 'PT1H',
        typeId: 605,
        typeName: 'Групповая тренировка',
        typeColor: 'gold',
        typeFormat: 'GROUP',
        timeFrom: new Date('2026-06-01T10:00:00+03:00'),
        timeTo: new Date('2026-06-01T11:00:00+03:00'),
        clientsCount: 1,
        maxClientsCount: 4,
        studioId,
        roomId,
        syncedAt: new Date('2026-05-31T10:00:00+03:00'),
      })
      .execute();

    await testDb!.db.insertInto('training_trainers').values({ trainingId, trainerId }).execute();

    return { studioId, trainingId };
  }

  it('returns trainings in tournament widget format with request id', async () => {
    const { trainingId } = await seedSchedule();

    const response = await fetch(`${baseUrl}/api/trainings`, {
      headers: { 'x-request-id': 'request-from-test' },
    });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(response.headers.get('x-request-id')).toBe('request-from-test');
    expect(body).toHaveLength(1);
    expect(body[0]).toMatchObject({
      id: trainingId,
      directionName: 'Первая пробная тренировка',
      status: 'AVAILABLE',
      studio: { name: 'Padel Hub Авиапарк' },
      room: { name: 'Корт 1' },
      trainers: [{ firstName: 'Иван', lastName: 'Петров' }],
    });
  });

  it('validates schedule filters', async () => {
    const response = await fetch(`${baseUrl}/api/trainings?studioId=bad-id`);
    const body = (await response.json()) as ErrorResponse;

    expect(response.status).toBe(400);
    expect(body.statusCode).toBe(400);
    expect(body.requestId).toBeTruthy();
  });

  it('returns training details and not found errors', async () => {
    const { trainingId } = await seedSchedule();

    const detailsResponse = await fetch(`${baseUrl}/api/trainings/${trainingId}`);
    const details = await detailsResponse.json();
    expect(detailsResponse.status).toBe(200);
    expect(details.id).toBe(trainingId);

    const notFoundResponse = await fetch(`${baseUrl}/api/trainings/${randomUUID()}`);
    const notFound = (await notFoundResponse.json()) as ErrorResponse;
    expect(notFoundResponse.status).toBe(404);
    expect(notFound.statusCode).toBe(404);
  });

  it('returns available dates and studios', async () => {
    const { studioId } = await seedSchedule();

    const datesResponse = await fetch(
      `${baseUrl}/api/trainings/dates?from=2026-06-01&to=2026-06-02`,
    );
    const dates = await datesResponse.json();
    expect(datesResponse.status).toBe(200);
    expect(dates).toEqual([{ date: '2026-06-01', trainingCount: 1 }]);

    const studiosResponse = await fetch(`${baseUrl}/api/studios`);
    const studios = await studiosResponse.json();
    expect(studiosResponse.status).toBe(200);
    expect(studios).toMatchObject([{ id: studioId, name: 'Padel Hub Авиапарк' }]);
  });

  it('covers probes, metrics and sync endpoint', async () => {
    const [liveness, readiness, metrics, sync] = await Promise.all([
      fetch(`${baseUrl}/liveness`),
      fetch(`${baseUrl}/readiness`),
      fetch(`${baseUrl}/metrics`),
      fetch(`${baseUrl}/api/sync`, { method: 'POST' }),
    ]);

    expect(liveness.status).toBe(200);
    expect(await liveness.json()).toEqual({ status: 'ok' });
    expect(readiness.status).toBe(200);
    expect(metrics.status).toBe(200);
    expect((await metrics.text()).length).toBeGreaterThan(0);
    expect(sync.status).toBe(201);
    expect(await sync.json()).toEqual({ synced: 0 });
  });
});
