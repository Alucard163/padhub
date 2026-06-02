import { useState, useEffect, useCallback } from 'react';
import { getTrainings } from '../../../api/client';
import type { TrainingResponse } from '../../../api/types';

export function useSchedule() {
  const [trainings, setTrainings] = useState<TrainingResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async (params?: { from?: string; to?: string; studioId?: string }) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getTrainings(params);
      setTrainings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load schedule');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { trainings, loading, error, refetch: fetch };
}
