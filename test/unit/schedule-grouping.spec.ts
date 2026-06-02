import { describe, expect, it } from 'vitest';
import { groupTrainingsByDate } from '../../client/src/features/schedule/utils/schedule-grouping';
import type { TrainingResponse } from '../../client/src/api/types';

function createTraining(id: string, timeFrom: string): TrainingResponse {
  return {
    id,
    directionName: 'Пробная тренировка',
    directionDuration: 'PT1H',
    typeName: 'Падел групповая тренировка',
    typeColor: 'gold',
    timeFrom,
    timeTo: timeFrom,
    clientsCount: 1,
    maxClientsCount: 4,
    status: 'AVAILABLE',
    studio: {
      id: 'studio-id',
      name: 'Сколково',
      address: null,
      city: null,
      mainPhotoUrl: null,
    },
    room: {
      id: 'room-id',
      name: 'Корт №1',
    },
    trainers: [],
    cancellationDeadline: null,
  };
}

describe('groupTrainingsByDate', () => {
  it('groups trainings by Moscow calendar date and preserves time order', () => {
    const groups = groupTrainingsByDate([
      createTraining('late', '2026-06-02T18:00:00.000Z'),
      createTraining('first', '2026-06-01T17:00:00.000Z'),
      createTraining('second', '2026-06-01T18:00:00.000Z'),
    ]);

    expect(groups).toEqual([
      {
        key: '2026-06-01',
        title: 'Понедельник, 1 июня',
        trainings: [
          expect.objectContaining({ id: 'first' }),
          expect.objectContaining({ id: 'second' }),
        ],
      },
      {
        key: '2026-06-02',
        title: 'Вторник, 2 июня',
        trainings: [expect.objectContaining({ id: 'late' })],
      },
    ]);
  });
});
