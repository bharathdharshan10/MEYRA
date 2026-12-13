import Icon from './Icon';
import LogoMark from './LogoMark';
import ProfileDropdown from './ProfileDropdown';

/**
 * Top bar. Matches the three Stitch variants:
 *  - welcome:            "MEYRA AI" + tagline chip
 *  - active conversation: conversation title + "MEYRA AI"
 *  - document chat:       conversation title + "Document Mode" badge
 * On mobile it also shows the new-chat icon from the mobile design.
 */
export default function Navbar({
  title,
  documentMode,
  sidebarCollapsed,
  onOpenSidebar,
  onNewChat,
  user,
  onLogout,
}) {
  return (
    <header className="h-14 px-lg flex items-center justify-between gap-md border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 shrink-0">
      <div className="flex items-center gap-sm min-w-0">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open sidebar"
          className={`${
            sidebarCollapsed ? '' : 'md:hidden'
          } shrink-0 inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container`}
        >
          <Icon name="menu" className="text-[20px]" />
        </button>

        {title ? (
          <h1 className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface truncate">
            {title}
          </h1>
        ) : (
          <>
            <span className="md:hidden w-6 h-6 rounded bg-light-primary dark:bg-dark-primary flex items-center justify-center text-light-on-primary dark:text-dark-on-primary shrink-0">
              <LogoMark size={13} />
            </span>
            <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">MEYRA AI</span>
            <span className="hidden sm:inline px-sm py-xs rounded bg-light-surface-container dark:bg-dark-surface-container font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              One space. Endless intelligence.
            </span>
          </>
        )}
      </div>

      <div className="flex items-center gap-sm shrink-0">
        {documentMode ? (
          <span className="inline-flex items-center gap-xs px-sm py-xs rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md">
            <Icon name="picture_as_pdf" className="text-[15px]" />
            <span className="hidden sm:inline">Document Mode</span>
          </span>
        ) : (
          title && (
            <span className="hidden sm:inline font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              MEYRA AI
            </span>
          )
        )}

        <button
          type="button"
          onClick={onNewChat}
          aria-label="New chat"
          className="md:hidden inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
        >
          <Icon name="edit_square" className="text-[20px]" />
        </button>

        <ProfileDropdown user={user} onLogout={onLogout} />
      </div>
    </header>
  );
}
