import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { randomUUID } from 'crypto';
import { TrainingRepository } from '../../src/modules/schedule/infrastructure/persistence/kysely/training.repository';
import { StudioRepository } from '../../src/modules/schedule/infrastructure/persistence/kysely/studio.repository';
import {
  setupTestDatabase,
  teardownTestDatabase,
  type TestDatabaseResult,
} from '../utils/database-test-container';
import type { Database } from '../../src/modules/schedule/infrastructure/persistence/kysely/database';

describe('TrainingRepository (integration)', () => {
  let testDb: TestDatabaseResult;
  let repository: TrainingRepository;

  beforeAll(async () => {
    testDb = await setupTestDatabase();
    repository = new TrainingRepository(testDb.db as unknown as Database);
  }, 60_000);

  afterAll(async () => {
    await teardownTestDatabase(testDb);
  });

  beforeEach(async () => {
    await testDb.db.deleteFrom('training_trainers').execute();
    await testDb.db.deleteFrom('trainings').execute();
    await testDb.db.deleteFrom('rooms').execute();
    await testDb.db.deleteFrom('studios').execute();
  });

  async function seedStudio() {
    const id = randomUUID();
    await testDb.db
      .insertInto('studios')
      .values({
        id,
        externalId: `ext-studio-${id}`,
        name: 'Тестовая Студия',
        address: 'г Москва, ул Тестовая, д 1',
      })
      .execute();
    return id;
  }

  async function seedRoom(studioId: string) {
    const id = randomUUID();
    await testDb.db
      .insertInto('rooms')
      .values({
        id,
        externalId: `ext-room-${id}`,
        studioId,
        name: 'Корт №1',
      })
      .execute();
    return id;
  }

  async function seedTraining(
    studioId: string,
    roomId: string,
    overrides: Record<string, unknown> = {},
  ) {
    const id = randomUUID();
    const now = new Date();
    const timeFrom = new Date('2026-06-01T14:30:00+03:00');
    const timeTo = new Date('2026-06-01T15:30:00+03:00');

    await testDb.db
      .insertInto('trainings')
      .values({
        id,
        externalId: `ext-training-${id}`,
        directionId: 3108,
        directionName: 'Первая пробная тренировка',
        directionDuration: 'PT1H',
        typeId: 605,
        typeName: 'Падел групповая тренировка',
        typeColor: 'gold',
        typeFormat: 'GROUP',
        timeFrom,
        timeTo,
        clientsCount: 1,
        maxClientsCount: 2,
        studioId,
        roomId,
        syncedAt: now,
        ...overrides,
      })
      .execute();
    return id;
  }

  it('should return empty array when no trainings exist', async () => {
    const results = await repository.findAll({});
    expect(results).toEqual([]);
  });

  it('should find training by id with studio and room', async () => {
    const studioId = await seedStudio();
    const roomId = await seedRoom(studioId);
    const trainingId = await seedTraining(studioId, roomId);

    const result = await repository.findById(trainingId);

    expect(result).not.toBeNull();
    expect(result!.id).toBe(trainingId);
    expect(result!.studio.name).toBe('Тестовая Студия');
    expect(result!.room.name).toBe('Корт №1');
    expect(result!.directionName).toBe('Первая пробная тренировка');
  });

  it('should return null for nonexistent training', async () => {
    const result = await repository.findById(randomUUID());
    expect(result).toBeNull();
  });

  it('should filter trainings by date range', async () => {
    const studioId = await seedStudio();
    const roomId = await seedRoom(studioId);
    await seedTraining(studioId, roomId, {
      timeFrom: new Date('2026-06-01T10:00:00+03:00'),
      timeTo: new Date('2026-06-01T11:00:00+03:00'),
    });
    await seedTraining(studioId, roomId, {
      timeFrom: new Date('2026-06-05T10:00:00+03:00'),
      timeTo: new Date('2026-06-05T11:00:00+03:00'),
    });

    const results = await repository.findAll({
      from: new Date('2026-06-01'),
      to: new Date('2026-06-02'),
    });

    expect(results).toHaveLength(1);
    expect(results[0].directionName).toBe('Первая пробная тренировка');
  });

  it('should filter trainings by studioId', async () => {
    const studioId1 = await seedStudio();
    const roomId1 = await seedRoom(studioId1);
    const studioId2 = await seedStudio();
    const roomId2 = await seedRoom(studioId2);

    await seedTraining(studioId1, roomId1);
    await seedTraining(studioId2, roomId2);

    const results = await repository.findAll({ studioId: studioId1 });
    expect(results).toHaveLength(1);
  });

  it('should find available dates', async () => {
    const studioId = await seedStudio();
    const roomId = await seedRoom(studioId);
    await seedTraining(studioId, roomId, {
      timeFrom: new Date('2026-06-01T10:00:00+03:00'),
      timeTo: new Date('2026-06-01T11:00:00+03:00'),
    });
    await seedTraining(studioId, roomId, {
      timeFrom: new Date('2026-06-01T14:00:00+03:00'),
      timeTo: new Date('2026-06-01T15:00:00+03:00'),
    });
    await seedTraining(studioId, roomId, {
      timeFrom: new Date('2026-06-02T10:00:00+03:00'),
      timeTo: new Date('2026-06-02T11:00:00+03:00'),
    });

    const dates = await repository.findAvailableDates(
      new Date('2026-06-01'),
      new Date('2026-06-03'),
    );

    expect(dates).toHaveLength(2);
    expect(dates[0].trainingCount).toBe(2);
    expect(dates[1].trainingCount).toBe(1);
  });
});

describe('StudioRepository (integration)', () => {
  let testDb: TestDatabaseResult;
  let repository: StudioRepository;

  beforeAll(async () => {
    testDb = await setupTestDatabase();
    repository = new StudioRepository(testDb.db as unknown as Database);
  }, 60_000);

  afterAll(async () => {
    await teardownTestDatabase(testDb);
  });

  beforeEach(async () => {
    await testDb.db.deleteFrom('training_trainers').execute();
    await testDb.db.deleteFrom('trainings').execute();
    await testDb.db.deleteFrom('rooms').execute();
    await testDb.db.deleteFrom('studios').execute();
  });

  it('should return all studios ordered by name', async () => {
    await testDb.db
      .insertInto('studios')
      .values({ id: randomUUID(), externalId: 'ext-b', name: 'Бета Студия' })
      .execute();
    await testDb.db
      .insertInto('studios')
      .values({ id: randomUUID(), externalId: 'ext-a', name: 'Альфа Студия' })
      .execute();

    const studios = await repository.findAll();
    expect(studios).toHaveLength(2);
    expect(studios[0].name).toBe('Альфа Студия');
    expect(studios[1].name).toBe('Бета Студия');
  });

  it('should return empty array when no studios exist', async () => {
    const studios = await repository.findAll();
    expect(studios).toEqual([]);
  });
});
