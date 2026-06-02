import type { ScheduleQueryParams, DateRangeParams } from './api-params.types';
import type {
  TrainingResponse,
  AvailableDateResponse,
  StudioResponse,
  SyncResponse,
} from './types';

const BASE_URL = '/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
    ...init,
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({})) as Record<string, unknown>;
    throw new ApiError(response.status, (body.message as string) ?? 'Request failed');
  }
  return response.json() as Promise<T>;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function getTrainings(params?: ScheduleQueryParams) {
  const search = new URLSearchParams();
  if (params?.from) search.set('from', params.from);
  if (params?.to) search.set('to', params.to);
  if (params?.studioId) search.set('studioId', params.studioId);
  const qs = search.toString();
  return request<TrainingResponse[]>(`/trainings${qs ? `?${qs}` : ''}`);
}

export function getTrainingById(id: string) {
  return request<TrainingResponse>(`/trainings/${id}`);
}

export function getAvailableDates(params?: DateRangeParams) {
  const search = new URLSearchParams();
  if (params?.from) search.set('from', params.from);
  if (params?.to) search.set('to', params.to);
  const qs = search.toString();
  return request<AvailableDateResponse[]>(`/trainings/dates${qs ? `?${qs}` : ''}`);
}

export function getStudios() {
  return request<StudioResponse[]>('/studios');
}

export function triggerSync() {
  return request<SyncResponse>('/sync', { method: 'POST' });
}
