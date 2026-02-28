import { useState, useEffect } from 'react';
import { getTags, getStats } from '../api/client.js';

export function useTags(userId) {
  const [tags, setTags] = useState([]);
  const [stats, setStats] = useState({ byType: {}, byCategory: {}, total: 0 });

  useEffect(() => {
    if (!userId) return;
    getTags().then(setTags).catch(() => {});
    getStats().then(setStats).catch(() => {});
  }, [userId]);

  return { tags, stats };
}
