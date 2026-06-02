import { describe, it, expect } from 'vitest';
import { Training } from '../../src/modules/schedule/domain/entities/training.entity';
import { TrainingStatus } from '../../src/modules/schedule/domain/enums/training-status.enum';

function createTraining(overrides: { clientsCount: number; maxClientsCount: number }) {
  return new Training(
    'id-1',
    'ext-1',
    3108,
    'Первая пробная тренировка',
    'PT1H',
    605,
    'Падел групповая тренировка',
    'gold',
    'GROUP',
    new Date('2026-06-01T14:30:00+03:00'),
    new Date('2026-06-01T15:30:00+03:00'),
    overrides.clientsCount,
    overrides.maxClientsCount,
    'studio-1',
    'room-1',
    null,
    [],
    new Date(),
    new Date(),
    new Date(),
  );
}

describe('Training.getStatus', () => {
  it('should return AVAILABLE when clientsCount < maxClientsCount', () => {
    const training = createTraining({ clientsCount: 0, maxClientsCount: 2 });
    expect(training.getStatus()).toBe(TrainingStatus.AVAILABLE);
  });

  it('should return AVAILABLE when clientsCount is less than max', () => {
    const training = createTraining({ clientsCount: 1, maxClientsCount: 2 });
    expect(training.getStatus()).toBe(TrainingStatus.AVAILABLE);
  });

  it('should return FULL when clientsCount >= maxClientsCount', () => {
    const training = createTraining({ clientsCount: 2, maxClientsCount: 2 });
    expect(training.getStatus()).toBe(TrainingStatus.FULL);
  });

  it('should return FULL when clientsCount exceeds maxClientsCount', () => {
    const training = createTraining({ clientsCount: 3, maxClientsCount: 2 });
    expect(training.getStatus()).toBe(TrainingStatus.FULL);
  });

  it('should return FULL when maxClientsCount is 0 and clientsCount is 0', () => {
    const training = createTraining({ clientsCount: 0, maxClientsCount: 0 });
    expect(training.getStatus()).toBe(TrainingStatus.FULL);
  });
});
