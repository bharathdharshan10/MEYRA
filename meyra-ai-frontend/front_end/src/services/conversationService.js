import { request } from './apiClient';
import { ENDPOINTS } from './endpoints';
import { normalizeAttachment, normalizeSource, toArray } from './normalizers';

function normalizeConversation(c) {
  return {
    id: String(c.id ?? c.conversation_id ?? c._id),
    title: c.title ?? c.name ?? 'Untitled conversation',
    updatedAt: c.updated_at ?? c.updatedAt ?? c.created_at ?? c.createdAt ?? null,
  };
}

function normalizeMessage(m, index) {
  const attachment = normalizeAttachment(m.attachment ?? m.document);
  const sources = m.sources ?? m.citations ?? [];
  return {
    id: String(m.id ?? `msg-${index}`),
    role: m.role === 'user' || m.role === 'human' ? 'user' : 'assistant',
    content: m.content ?? m.text ?? m.message ?? '',
    attachment: attachment || undefined,
    sources: Array.isArray(sources) ? sources.map(normalizeSource) : [],
  };
}

export const conversationService = {
  /** GET /api/conversations */
  async list() {
    const data = await request(ENDPOINTS.conversations.list);
    return toArray(data, ['conversations', 'items', 'results', 'data']).map(normalizeConversation);
  },

  /** GET /api/conversations/:id  ->  { id, title, messages: [...], document_id? } */
  async get(id) {
    const data = await request(ENDPOINTS.conversations.detail(id));
    const doc = data?.document ?? null;
    const documentId = data?.document_id ?? doc?.id ?? null;
    return {
      ...normalizeConversation(data),
      messages: toArray(data?.messages ?? [], ['messages']).map(normalizeMessage),
      document: documentId
        ? {
            id: documentId,
            name: doc?.filename ?? doc?.name ?? data?.document_name ?? 'document.pdf',
            pages: doc?.pages ?? doc?.page_count ?? null,
          }
        : null,
    };
  },

  /** PATCH /api/conversations/:id  { title } */
  async rename(id, title) {
    await request(ENDPOINTS.conversations.detail(id), { method: 'PATCH', body: { title } });
  },

  /** DELETE /api/conversations/:id */
  async remove(id) {
    await request(ENDPOINTS.conversations.detail(id), { method: 'DELETE' });
  },
};
