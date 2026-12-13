import { request } from './apiClient';
import { ENDPOINTS } from './endpoints';
import { normalizeAnswer } from './normalizers';

export const ragService = {
  /** POST /api/rag/upload  (multipart: file, conversation_id) */
  async uploadDocument(file, conversationId) {
    const formData = new FormData();
    formData.append('file', file);
    if (conversationId) formData.append('conversation_id', conversationId);

    const data = await request(ENDPOINTS.rag.upload, { method: 'POST', formData });
    return {
      id: data?.document_id ?? data?.id ?? null,
      name: data?.filename ?? data?.name ?? file.name,
      pages: data?.pages ?? data?.page_count ?? null,
      conversationId: data?.conversation_id ?? null,
    };
  },

  /** POST /api/rag/query  { question, document_id, conversation_id } */
  async query({ question, documentId, conversationId }) {
    const data = await request(ENDPOINTS.rag.query, {
      method: 'POST',
      body: { question, document_id: documentId, conversation_id: conversationId ?? null },
    });
    return normalizeAnswer(data);
  },
};
