import { useState, useEffect } from 'react';
import { getAvailableDates } from '../../../api/client';
import type { AvailableDateResponse } from '../../../api/types';

export function useAvailableDates() {
  const [dates, setDates] = useState<AvailableDateResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const from = new Date().toISOString().split('T')[0];
    const to = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    getAvailableDates({ from, to })
      .then(setDates)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return { dates, loading };
}
