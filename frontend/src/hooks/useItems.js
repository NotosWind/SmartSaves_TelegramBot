import { useState, useEffect, useCallback } from 'react';
import { getItems } from '../api/client.js';
import useFilterStore from '../store/filterStore.js';

export function useItems(userId) {
  const { activeType, activeTag, activeCategory, searchQuery } = useFilterStore();
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchItems = useCallback(async () => {
    if (!userId) return;
    setIsLoading(true);
    setError(null);
    try {
      const params = { user_id: userId, limit: 50 };
      if (activeType) params.type = activeType;
      if (activeTag) params.tag = activeTag;
      if (activeCategory) params.category = activeCategory;
      if (searchQuery) params.q = searchQuery;

      const result = await getItems(params);
      setData(result.data);
      setTotal(result.total);
    } catch (e) {
      setError(e.message);
    } finally {
      setIsLoading(false);
    }
  }, [userId, activeType, activeTag, activeCategory, searchQuery]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  return { data, total, isLoading, error, refetch: fetchItems };
}
