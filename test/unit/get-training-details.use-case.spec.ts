import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GetTrainingDetailsUseCase } from '../../src/modules/schedule/application/use-cases/get-training-details.use-case';
import type { TrainingRepositoryPort } from '../../src/modules/schedule/application/ports/training.repository.port';
import type { TrainingWithDetails } from '../../src/modules/schedule/domain/types';
import { NotFoundError } from '../../src/shared/domain/exceptions/not-found.exception';

const mockTrainingRepo: TrainingRepositoryPort = {
  findAll: vi.fn(),
  findById: vi.fn(),
  findAvailableDates: vi.fn(),
};

describe('GetTrainingDetailsUseCase', () => {
  let useCase: GetTrainingDetailsUseCase;

  beforeEach(() => {
    vi.clearAllMocks();
    useCase = new GetTrainingDetailsUseCase(mockTrainingRepo);
  });

  it('should throw NotFoundError when training not found', async () => {
    vi.mocked(mockTrainingRepo.findById).mockResolvedValue(null);

    await expect(useCase.execute('nonexistent-id')).rejects.toThrow(NotFoundError);
  });

  it('should return training when found', async () => {
    const mockTraining = {
      id: 'training-1',
    } as TrainingWithDetails;
    vi.mocked(mockTrainingRepo.findById).mockResolvedValue(mockTraining);

    const result = await useCase.execute('training-1');

    expect(result).toBe(mockTraining);
    expect(mockTrainingRepo.findById).toHaveBeenCalledWith('training-1');
  });
});
