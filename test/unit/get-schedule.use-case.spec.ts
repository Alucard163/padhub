import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GetScheduleUseCase } from '../../src/modules/schedule/application/use-cases/get-schedule.use-case';
import type { TrainingRepositoryPort } from '../../src/modules/schedule/application/ports/training.repository.port';
import type { TrainingWithDetails } from '../../src/modules/schedule/domain/types';

const mockTrainingRepo: TrainingRepositoryPort = {
  findAll: vi.fn(),
  findById: vi.fn(),
  findAvailableDates: vi.fn(),
};

describe('GetScheduleUseCase', () => {
  let useCase: GetScheduleUseCase;

  beforeEach(() => {
    vi.clearAllMocks();
    useCase = new GetScheduleUseCase(mockTrainingRepo);
  });

  it('should call repository with correct filters', async () => {
    const from = new Date('2026-06-01');
    const to = new Date('2026-06-15');
    const mockResult: TrainingWithDetails[] = [];
    vi.mocked(mockTrainingRepo.findAll).mockResolvedValue(mockResult);

    const result = await useCase.execute({ from, to, studioId: 'studio-1' });

    expect(mockTrainingRepo.findAll).toHaveBeenCalledWith({ from, to, studioId: 'studio-1' });
    expect(result).toEqual(mockResult);
  });

  it('should work with empty filters', async () => {
    vi.mocked(mockTrainingRepo.findAll).mockResolvedValue([]);

    const result = await useCase.execute({});

    expect(mockTrainingRepo.findAll).toHaveBeenCalledWith({});
    expect(result).toEqual([]);
  });
});
