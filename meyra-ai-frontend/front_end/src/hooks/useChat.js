import { useCallback, useEffect, useRef, useState } from 'react';
import { chatService } from '../services/chatService';
import { conversationService } from '../services/conversationService';
import { ragService } from '../services/ragService';
import { searchService } from '../services/searchService';
import { uid } from '../utils/format';

/**
 * Owns the message thread for the open conversation and routes each question to:
 *   - RAG        when a PDF is attached to the conversation
 *   - Web search when the user chose "Research something on the web"
 *   - Chat       otherwise
 */
export function useChat({ conversationId, onConversationCreated }) {
  const [messages, setMessages] = useState([]);
  const [title, setTitle] = useState('');
  const [document, setDocumentState] = useState(null);
  const [pending, setPending] = useState(false);
  const [loadingConversation, setLoadingConversation] = useState(false);
  const [loadError, setLoadError] = useState('');

  const conversationRef = useRef(null); // server id of the open conversation
  const documentRef = useRef(null);
  const threadRef = useRef(0); // bumps whenever the user switches conversation
  const skipLoadRef = useRef(null); // id of a conversation we just created locally

  const setDocument = useCallback((doc) => {
    documentRef.current = doc;
    setDocumentState(doc);
  }, []);

  // Load history when the route's conversation id changes.
  useEffect(() => {
    threadRef.current += 1;
    conversationRef.current = conversationId || null;
    setLoadError('');

    if (!conversationId) {
      setMessages([]);
      setTitle('');
      setDocument(null);
      setPending(false);
      setLoadingConversation(false);
      return undefined;
    }

    // We created this conversation a moment ago and already hold its messages.
    if (skipLoadRef.current === conversationId) {
      skipLoadRef.current = null;
      return undefined;
    }

    setPending(false);
    let cancelled = false;
    setLoadingConversation(true);
    conversationService
      .get(conversationId)
      .then((conversation) => {
        if (cancelled) return;
        setMessages(conversation.messages);
        setTitle(conversation.title);
        setDocument(conversation.document);
      })
      .catch((err) => {
        if (cancelled || err.status === 401) return;
        setMessages([]);
        setLoadError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoadingConversation(false);
      });

    return () => {
      cancelled = true;
    };
  }, [conversationId, setDocument]);

  const adoptConversation = useCallback(
    (id, suggestedTitle) => {
      if (!id || conversationRef.current) return;
      const newId = String(id);
      conversationRef.current = newId;
      skipLoadRef.current = newId;
      onConversationCreated?.({
        id: newId,
        title: suggestedTitle || 'New conversation',
        updatedAt: new Date().toISOString(),
      });
    },
    [onConversationCreated],
  );

  const ask = useCallback(
    async ({ question, webSearch, file, userMessageId }) => {
      const thread = threadRef.current;
      setPending(true);
      try {
        let doc = documentRef.current;

        if (file) {
          const uploaded = await ragService.uploadDocument(file, conversationRef.current);
          if (thread !== threadRef.current) return;
          doc = { id: uploaded.id, name: uploaded.name, pages: uploaded.pages };
          setDocument(doc);
          if (uploaded.pages) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === userMessageId ? { ...m, attachment: { ...m.attachment, pages: uploaded.pages } } : m,
              ),
            );
          }
          adoptConversation(uploaded.conversationId, question.slice(0, 60));
        }

        let answer;
        if (doc?.id) {
          answer = await ragService.query({
            question,
            documentId: doc.id,
            conversationId: conversationRef.current,
          });
        } else if (webSearch) {
          answer = await searchService.web({ query: question, conversationId: conversationRef.current });
        } else {
          answer = await chatService.send({ message: question, conversationId: conversationRef.current });
        }

        if (thread !== threadRef.current) return;
        setMessages((prev) => [
          ...prev,
          { id: uid('a'), role: 'assistant', content: answer.content, sources: answer.sources },
        ]);
        adoptConversation(answer.conversationId, answer.title || question.slice(0, 60));
      } catch (err) {
        if (err?.name === 'AbortError' || thread !== threadRef.current) return;
        if (err.status === 401) return; // session cleared globally
        setMessages((prev) => [
          ...prev,
          { id: uid('e'), role: 'assistant', content: err.message, error: true },
        ]);
      } finally {
        if (thread === threadRef.current) setPending(false);
      }
    },
    [adoptConversation, setDocument],
  );

  const send = useCallback(
    ({ text, file, webSearch }) => {
      const question = text.trim();
      if (!question || pending) return;

      const userMessage = {
        id: uid('u'),
        role: 'user',
        content: question,
        webSearch: Boolean(webSearch),
        attachment: file ? { name: file.name, size: file.size, pages: null } : undefined,
      };
      setMessages((prev) => [...prev, userMessage]);
      if (!conversationRef.current) setTitle((current) => current || question.slice(0, 60));

      ask({ question, webSearch, file, userMessageId: userMessage.id });
    },
    [ask, pending],
  );

  const regenerate = useCallback(() => {
    if (pending) return;
    let lastUser = -1;
    messages.forEach((m, i) => {
      if (m.role === 'user') lastUser = i;
    });
    if (lastUser === -1) return;

    const last = messages[lastUser];
    setMessages(messages.slice(0, lastUser + 1));
    ask({ question: last.content, webSearch: last.webSearch, file: null, userMessageId: last.id });
  }, [ask, messages, pending]);

  return {
    messages,
    title,
    document,
    pending,
    loadingConversation,
    loadError,
    send,
    regenerate,
  };
}
