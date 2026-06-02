import { describe, expect, it } from 'vitest';
import {
  formatCancellationDeadline,
  formatDateBadge,
  formatTrainingDateLine,
  formatTrainingTime,
  formatTrainingTimeRange,
} from '../../client/src/features/schedule/utils/date-format';

describe('schedule date formatting', () => {
  it('formats API ISO date strings as Moscow training time', () => {
    expect(formatTrainingTime('2026-06-01T17:00:00.000Z')).toBe('20:00');
  });

  it('formats API ISO date strings as a time range', () => {
    expect(formatTrainingTimeRange('2026-06-01T17:00:00.000Z', '2026-06-01T18:30:00.000Z')).toBe(
      '20:00 – 21:30',
    );
  });

  it('formats cancellation deadline in Moscow time', () => {
    expect(formatCancellationDeadline('2026-05-31T17:00:00.000Z')).toBe('31 мая в 20:00');
  });

  it('formats a compact date line for training cards', () => {
    expect(formatTrainingDateLine('2026-06-01T17:00:00.000Z')).toBe('ПН, 1 июня');
  });

  it('formats a tournament-style date badge', () => {
    expect(formatDateBadge('2026-06-01T17:00:00.000Z')).toEqual({
      day: '1',
      month: 'ИЮН',
    });
  });
});
