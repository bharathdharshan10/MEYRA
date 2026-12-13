import { request } from './apiClient';
import { ENDPOINTS } from './endpoints';
import { normalizeAnswer } from './normalizers';

export const searchService = {
  /** POST /api/search/web  { query, conversation_id } */
  async web({ query, conversationId }) {
    const data = await request(ENDPOINTS.webSearch, {
      method: 'POST',
      body: { query, conversation_id: conversationId ?? null },
    });
    return normalizeAnswer(data);
  },
};
