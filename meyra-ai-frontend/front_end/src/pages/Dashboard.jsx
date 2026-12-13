import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Alert from '../components/Alert';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Spinner from '../components/Spinner';
import ChatComposer from '../components/chat/ChatComposer';
import { AssistantMessage, UserMessage } from '../components/chat/Message';
import ThinkingIndicator from '../components/chat/ThinkingIndicator';
import WelcomeScreen from '../components/chat/WelcomeScreen';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../hooks/useChat';
import { useConversations } from '../hooks/useConversations';

export default function Dashboard() {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const conversations = useConversations();

  // Layout state
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // Composer state
  const [draft, setDraft] = useState('');
  const [file, setFile] = useState(null);
  const [webSearch, setWebSearch] = useState(false);
  const textareaRef = useRef(null);
  const scrollRef = useRef(null);

  const handleConversationCreated = useCallback(
    (conversation) => {
      conversations.addLocal(conversation);
      navigate(`/dashboard/${encodeURIComponent(conversation.id)}`, { replace: true });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [navigate, conversations.addLocal],
  );

  const chat = useChat({ conversationId, onConversationCreated: handleConversationCreated });

  const isWelcome = !conversationId && chat.messages.length === 0 && !chat.pending;
  const activeTitle = conversations.items.find((c) => c.id === conversationId)?.title || chat.title;
  const documentMode = Boolean(chat.document || file || chat.messages.some((m) => m.attachment));

  // Keep the latest message in view.
  useEffect(() => {
    const el = scrollRef.current;
    if (el && !isWelcome) el.scrollTop = el.scrollHeight;
  }, [chat.messages, chat.pending, isWelcome]);

  const resetComposer = () => {
    setDraft('');
    setFile(null);
    setWebSearch(false);
  };

  const handleNewChat = () => {
    resetComposer();
    setMobileOpen(false);
    navigate('/dashboard');
    textareaRef.current?.focus();
  };

  const handlePickPrompt = (prompt) => {
    setDraft(prompt.title);
    setWebSearch(Boolean(prompt.webSearch));
    textareaRef.current?.focus();
  };

  const handleSend = () => {
    if (!draft.trim() || chat.pending) return;
    chat.send({ text: draft, file, webSearch });
    resetComposer();
  };

  const handleDelete = async (id) => {
    try {
      await conversations.remove(id);
      if (id === conversationId) navigate('/dashboard');
    } catch (err) {
      if (err.status !== 401) window.alert(err.message);
    }
  };

  const handleRename = async (id, title) => {
    try {
      await conversations.rename(id, title);
    } catch (err) {
      if (err.status !== 401) window.alert(err.message);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const lastIndex = chat.messages.length - 1;

  return (
    <div className="h-dvh flex bg-light-background dark:bg-dark-background">
      <Sidebar
        conversations={conversations.items}
        loading={conversations.loading}
        error={conversations.error}
        activeId={conversationId}
        user={user}
        mobileOpen={mobileOpen}
        collapsed={collapsed}
        onCloseMobile={() => setMobileOpen(false)}
        onCollapse={() => setCollapsed(true)}
        onNewChat={handleNewChat}
        onRename={handleRename}
        onDelete={handleDelete}
      />

      <div className="flex-1 flex flex-col min-w-0 min-h-0 bg-light-background dark:bg-dark-background">
        <Navbar
          title={isWelcome ? null : activeTitle || 'New conversation'}
          documentMode={documentMode && !isWelcome}
          sidebarCollapsed={collapsed}
          onOpenSidebar={() => (window.innerWidth < 768 ? setMobileOpen(true) : setCollapsed(false))}
          onNewChat={handleNewChat}
          user={user}
          onLogout={handleLogout}
        />

        <main
          ref={scrollRef}
          className={`flex-1 overflow-y-auto px-lg ${
            isWelcome ? 'flex flex-col items-center justify-center py-2xl' : 'py-xl'
          }`}
        >
          {chat.loadingConversation ? (
            <div className="h-full flex items-center justify-center gap-sm font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <Spinner />
              <span>Loading conversation...</span>
            </div>
          ) : chat.loadError ? (
            <div className="w-full max-w-chat-max mx-auto">
              <Alert tone="error">{chat.loadError}</Alert>
            </div>
          ) : isWelcome ? (
            <WelcomeScreen onPickPrompt={handlePickPrompt} />
          ) : (
            <div className="w-full max-w-chat-max mx-auto flex flex-col gap-xl">
              {chat.messages.map((message, index) =>
                message.role === 'user' ? (
                  <UserMessage key={message.id} message={message} />
                ) : (
                  <AssistantMessage
                    key={message.id}
                    message={message}
                    canRegenerate={index === lastIndex && !chat.pending}
                    onRegenerate={chat.regenerate}
                  />
                ),
              )}
              {chat.pending && <ThinkingIndicator />}
            </div>
          )}
        </main>

        <footer className={`px-lg ${isWelcome ? 'pb-xl' : 'pb-lg'} pt-sm shrink-0`}>
          <ChatComposer
            ref={textareaRef}
            value={draft}
            onChange={setDraft}
            onSend={handleSend}
            file={file}
            onFileChange={setFile}
            disabled={chat.pending || chat.loadingConversation}
            webSearch={webSearch}
            documentMode={Boolean(chat.document)}
            showFootnote={isWelcome}
          />
        </footer>
      </div>
    </div>
  );
}
