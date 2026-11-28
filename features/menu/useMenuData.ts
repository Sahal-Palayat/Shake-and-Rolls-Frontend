import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, errorText, unwrap } from '@/features/api/client';
import { indexItems, type MenuCategory } from './menu';
import { isPreviewEnabled, PREVIEW_ADDONS, PREVIEW_ADDONS_ID, PREVIEW_MENU } from './previewMenu';

const sortMenu = (data: MenuCategory[]) => [...data].sort((a, b) => a.sortOrder - b.sortOrder).map((c) => ({ ...c, items: [...c.items].sort((a, b) => a.sortOrder - b.sortOrder) }));

/**
 * Loads the public menu once. Everything else (filtering, cart, sheet) builds on this.
 * If the backend has no menu yet (or cannot be reached) the preview menu stands in, see previewMenu.ts.
 */
export function useMenuData() {
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [isPreview, setPreview] = useState(false);
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(undefined);
    const usePreview = () => {
      setCategories([...PREVIEW_MENU, PREVIEW_ADDONS]);
      setPreview(true);
    };
    unwrap(api.GET('/api/menu'))
      .then((data) => {
        if (cancelled) return;
        if (data.length === 0 && isPreviewEnabled()) return usePreview();
        setPreview(false);
        setCategories(sortMenu(data));
      })
      .catch((e) => {
        if (cancelled) return;
        if (isPreviewEnabled()) return usePreview();
        setError(errorText(e));
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [tick]);

  // Every item stays findable (cart lines, add-ons). The preview's add-ons category is kept out of the menu pages.
  const items = useMemo(() => indexItems(categories), [categories]);
  const visible = useMemo(() => (isPreview ? categories.filter((c) => c.id !== PREVIEW_ADDONS_ID) : categories), [categories, isPreview]);
  const retry = useCallback(() => setTick((t) => t + 1), []);
  return { categories: visible, allCategories: categories, items, isPreview, isLoading, error, retry };
}
