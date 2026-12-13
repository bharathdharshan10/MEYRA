import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { getInitials } from '../utils/format';

/** Avatar button in the top bar. Shows the signed-in user's name + email and the Log out action. */
export default function ProfileDropdown({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const displayName = user?.fullName || user?.email || 'Account';

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Open account menu"
        className="w-8 h-8 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center font-label text-label-md shrink-0 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary transition-opacity duration-state-change"
      >
        {getInitials(user?.fullName, user?.email)}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-sm w-64 z-50 rounded-lg bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-[0_2px_8px_rgba(17,24,39,0.04)] p-xs"
        >
          <div className="px-sm py-sm border-b border-light-outline-variant dark:border-dark-outline-variant mb-xs">
            <p className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface truncate">
              {displayName}
            </p>
            {user?.email && (
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {user.email}
              </p>
            )}
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            className="w-full inline-flex items-center gap-sm px-sm py-xs rounded font-label text-label-lg text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary transition-colors duration-state-change"
          >
            <Icon name="logout" className="text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant" />
            <span>Log out</span>
          </button>
        </div>
      )}
    </div>
  );
}
