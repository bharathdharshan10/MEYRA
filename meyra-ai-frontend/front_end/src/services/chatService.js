import { request } from './apiClient';
import { ENDPOINTS } from './endpoints';
import { normalizeAnswer } from './normalizers';

export const chatService = {
  /** POST /api/chat  { message, conversation_id } */
  async send({ message, conversationId }) {
    const data = await request(ENDPOINTS.chat, {
      method: 'POST',
      body: { message, conversation_id: conversationId ?? null },
    });
    return normalizeAnswer(data);
  },
};
