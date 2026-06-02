import { AppError } from './base.exception';

export class ExternalApiError extends AppError {
  constructor(message: string) {
    super(message, 502, 'EXTERNAL_API_ERROR');
    this.name = 'ExternalApiError';
  }
}
