import { useCallback, useEffect, useState } from 'react';
import { conversationService } from '../services/conversationService';

/** Conversation history for the sidebar. */
export function useConversations() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setItems(await conversationService.list());
    } catch (err) {
      if (err.status === 401) return; // handled globally
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addLocal = useCallback((conversation) => {
    setItems((prev) => [conversation, ...prev.filter((c) => c.id !== conversation.id)]);
  }, []);

  const rename = useCallback(async (id, title) => {
    await conversationService.rename(id, title);
    setItems((prev) => prev.map((c) => (c.id === id ? { ...c, title } : c)));
  }, []);

  const remove = useCallback(async (id) => {
    await conversationService.remove(id);
    setItems((prev) => prev.filter((c) => c.id !== id));
  }, []);

  return { items, loading, error, refresh, addLocal, rename, remove };
}
