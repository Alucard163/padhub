import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SyncTrainingsUseCase } from '../../src/modules/schedule/application/use-cases/sync-trainings.use-case';
import { SyncLockError } from '../../src/shared/domain/exceptions/sync-lock.exception';
import type { VivacrmSyncService } from '../../src/modules/schedule/infrastructure/vivacrm/vivacrm-sync.service';

const mockSyncService = {
  sync: vi.fn(),
} as unknown as VivacrmSyncService;

describe('SyncTrainingsUseCase', () => {
  let useCase: SyncTrainingsUseCase;

  beforeEach(() => {
    vi.clearAllMocks();
    useCase = new SyncTrainingsUseCase(mockSyncService);
  });

  it('should return synced count on success', async () => {
    vi.mocked(mockSyncService.sync).mockResolvedValue({ synced: 10 });

    const result = await useCase.execute();

    expect(result).toEqual({ synced: 10 });
  });

  it('should propagate SyncLockError when sync is locked', async () => {
    vi.mocked(mockSyncService.sync).mockRejectedValue(new SyncLockError('Sync is already running'));

    await expect(useCase.execute()).rejects.toThrow(SyncLockError);
  });
});
