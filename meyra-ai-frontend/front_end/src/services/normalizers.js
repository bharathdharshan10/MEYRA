// The backend's response shapes for chat / history are not fixed yet, so these helpers
// accept the common variants. Tighten them once your API contract is final.

export function toArray(data, keys = ['items', 'results', 'data']) {
  if (Array.isArray(data)) return data;
  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }
  return [];
}

export function normalizeSource(s) {
  if (typeof s === 'string') return { title: s, url: null };
  const page = s?.page ?? s?.page_number;
  return {
    title: s?.title ?? s?.name ?? s?.source ?? (page != null ? `p. ${page}` : s?.url ?? 'Source'),
    url: s?.url ?? s?.link ?? null,
  };
}

export function normalizeAttachment(a) {
  if (!a) return null;
  return {
    name: a.filename ?? a.name ?? 'document.pdf',
    size: a.size ?? a.size_bytes ?? null,
    pages: a.pages ?? a.page_count ?? null,
  };
}

/** Normalizes the reply of /chat, /rag/query and /search/web. */
export function normalizeAnswer(data) {
  const content = data?.response ?? data?.answer ?? data?.reply ?? data?.message ?? data?.content ?? '';
  const sources = data?.sources ?? data?.citations ?? data?.results ?? [];
  return {
    content: typeof content === 'string' ? content : JSON.stringify(content),
    sources: Array.isArray(sources) ? sources.map(normalizeSource) : [],
    conversationId: data?.conversation_id ?? data?.conversationId ?? null,
    title: data?.title ?? data?.conversation_title ?? null,
  };
}
