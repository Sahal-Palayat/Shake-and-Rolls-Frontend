import { useEffect, useState } from 'react';
import type { components } from '@/types/api';
import { api, unwrap } from '@/features/api/client';

export type PublicCombo = components['schemas']['PublicComboDto'];

/**
 * Loads the combos the admin has set up (GET /api/combos). Skipped for the preview menu, whose items the server does not know.
 * A failure is not shown to the customer: the builder falls back to a plain bundle built from the menu categories.
 */
export function useServerCombos(enabled: boolean): { combos: PublicCombo[]; isLoading: boolean } {
  const [combos, setCombos] = useState<PublicCombo[]>([]);
  const [isLoading, setLoading] = useState(enabled);

  useEffect(() => {
    if (!enabled) {
      setCombos([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    unwrap(api.GET('/api/combos'))
      .then((data) => !cancelled && setCombos(data))
      .catch(() => !cancelled && setCombos([]))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return { combos, isLoading };
}
