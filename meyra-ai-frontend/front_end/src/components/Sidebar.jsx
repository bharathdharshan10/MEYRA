import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';
import LogoMark from './LogoMark';
import { useTheme } from '../hooks/useTheme';
import { getInitials, groupConversations } from '../utils/format';

const GHOST_ICON_BTN =
  'inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change';

export default function Sidebar({
  conversations,
  loading,
  error,
  activeId,
  user,
  mobileOpen,
  collapsed,
  onCloseMobile,
  onCollapse,
  onNewChat,
  onRename,
  onDelete,
}) {
  const [query, setQuery] = useState('');
  const { isDark, toggleTheme } = useTheme();

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return groupConversations(q ? conversations.filter((c) => c.title.toLowerCase().includes(q)) : conversations);
  }, [conversations, query]);

  const handleRename = (conversation) => {
    const next = window.prompt('Rename conversation:', conversation.title);
    if (next && next.trim() && next.trim() !== conversation.title) onRename(conversation.id, next.trim());
  };

  const handleDelete = (conversation) => {
    if (window.confirm(`Delete "${conversation.title}"? This can't be undone.`)) onDelete(conversation.id);
  };

  return (
    <>
      {/* Mobile drawer backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-light-on-surface/20 dark:bg-dark-surface-container-lowest/60 z-30 md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        id="app-sidebar"
        className={`fixed md:static inset-y-0 left-0 z-40 w-sidebar md:w-[220px] lg:w-sidebar flex flex-col justify-between bg-light-surface-container-low dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant transition-transform duration-surface-enter ease-surface-enter md:translate-x-0 shrink-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${collapsed ? 'md:hidden' : ''}`}
      >
        {/* Top: brand, new chat, search, history */}
        <div className="flex flex-col gap-lg p-md flex-1 min-h-0">
          <div className="flex items-center justify-between px-xs pt-xs">
            <Link
              to="/dashboard"
              onClick={onNewChat}
              className="flex items-center gap-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary rounded"
            >
              <div className="w-7 h-7 rounded bg-light-primary dark:bg-dark-primary flex items-center justify-center text-light-on-primary dark:text-dark-on-primary shrink-0">
                <LogoMark size={16} />
              </div>
              <span className="font-headline text-title-sm text-light-on-surface dark:text-dark-on-surface tracking-tight">
                MEYRA AI
              </span>
            </Link>
            <button type="button" onClick={onCollapse} aria-label="Collapse sidebar" className={`hidden md:inline-flex ${GHOST_ICON_BTN}`}>
              <Icon name="dock_to_right" className="text-[18px]" />
            </button>
            <button type="button" onClick={onCloseMobile} aria-label="Close navigation" className={`md:hidden ${GHOST_ICON_BTN}`}>
              <Icon name="close" className="text-[18px]" />
            </button>
          </div>

          <button
            type="button"
            onClick={onNewChat}
            className="w-full inline-flex items-center justify-start gap-sm px-md py-sm rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-lg hover:bg-light-surface-container dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary transition-colors duration-state-change"
          >
            <Icon name="add" className="text-[18px] text-light-primary dark:text-dark-primary" />
            <span>New chat</span>
          </button>

          <label className="relative flex items-center w-full">
            <span className="sr-only">Search conversations</span>
            <Icon
              name="search"
              className="text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-md pointer-events-none"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full pl-2xl pr-md py-xs rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary focus:outline-none transition-colors duration-state-change"
            />
          </label>

          <nav aria-label="Recent chat history" className="flex-1 overflow-y-auto flex flex-col gap-lg pr-xs">
            {loading && (
              <p className="px-sm font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Loading conversations...
              </p>
            )}
            {!loading && error && (
              <p role="alert" className="px-sm font-body text-body-sm text-light-error dark:text-dark-error">
                {error}
              </p>
            )}
            {!loading && !error && groups.length === 0 && (
              <p className="px-sm font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {query ? 'No matching conversations.' : 'No conversations yet.'}
              </p>
            )}

            {groups.map((group) => (
              <div key={group.label} className="flex flex-col gap-xs">
                <h2 className="px-sm font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {group.label}
                </h2>
                <ul className="flex flex-col gap-xs">
                  {group.items.map((c) => {
                    const active = c.id === activeId;
                    return (
                      <li
                        key={c.id}
                        className={`group relative flex items-center justify-between rounded ${
                          active
                            ? 'bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/80 dark:border-dark-outline-variant'
                            : 'hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors duration-state-change'
                        }`}
                      >
                        <Link
                          to={`/dashboard/${encodeURIComponent(c.id)}`}
                          onClick={onCloseMobile}
                          aria-current={active ? 'page' : undefined}
                          className={`flex-1 min-w-0 px-sm py-xs truncate text-light-on-surface dark:text-dark-on-surface ${
                            active ? 'font-label text-label-md' : 'font-body text-body-sm'
                          }`}
                        >
                          {c.title}
                        </Link>
                        <div
                          className={`flex items-center gap-xs pr-xs transition-opacity duration-state-change ${
                            active ? '' : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleRename(c)}
                            aria-label="Rename conversation"
                            className="p-xs rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                          >
                            <Icon name="edit" className="text-[14px]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(c)}
                            aria-label="Delete conversation"
                            className="p-xs rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error"
                          >
                            <Icon name="delete" className="text-[14px]" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom: settings, theme toggle, signed-in user */}
        <div className="p-md border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-xs">
          <div className="flex items-center justify-between gap-xs">
            <button
              type="button"
              title="Settings"
              className="flex-1 inline-flex items-center gap-sm px-sm py-xs rounded font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change"
            >
              <Icon name="settings" className="text-[18px]" />
              <span>Settings</span>
            </button>
            <button type="button" onClick={toggleTheme} aria-label="Toggle color theme" className={GHOST_ICON_BTN}>
              <Icon name={isDark ? 'light_mode' : 'dark_mode'} className="text-[18px]" />
            </button>
          </div>

          <div className="flex items-center gap-sm px-sm py-xs rounded">
            <div className="w-7 h-7 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center font-label text-label-md shrink-0">
              {getInitials(user?.fullName, user?.email)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                {user?.fullName || user?.email}
              </p>
              {user?.fullName && (
                <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  {user.email}
                </p>
              )}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
