import { useState, useEffect } from 'react';
import { getStudios } from '../../../api/client';
import type { StudioResponse } from '../../../api/types';

export function useStudios() {
  const [studios, setStudios] = useState<StudioResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStudios()
      .then(setStudios)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return { studios, loading };
}
