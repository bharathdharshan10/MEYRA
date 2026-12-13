/**
 * Single place that describes the FastAPI routes the frontend talks to.
 *
 * These paths match the FastAPI routes in backend/routes.
 */
export const ENDPOINTS = {
  auth: {
    register: '/api/auth/register',
    login: '/api/auth/login',
    me: '/api/auth/me',
  },
  chat: '/api/chat', // POST { message, conversation_id? }
  rag: {
    upload: '/api/rag/upload', // POST multipart: file, conversation_id?
    query: '/api/rag/query', // POST { question, document_id, conversation_id? }
  },
  webSearch: '/api/search/web', // POST { query, conversation_id? }
  conversations: {
    list: '/api/conversations', // GET
    detail: (id) => `/api/conversations/${encodeURIComponent(id)}`, // GET / PATCH { title } / DELETE
  },
};
