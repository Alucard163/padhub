import { AppError } from './base.exception';

export class SyncLockError extends AppError {
  constructor(message: string) {
    super(message, 409, 'SYNC_LOCK_ERROR');
    this.name = 'SyncLockError';
  }
}
