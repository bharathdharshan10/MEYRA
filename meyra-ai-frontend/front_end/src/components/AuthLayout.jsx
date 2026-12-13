import LogoMark from './LogoMark';

/** Shared shell for /login and /register, built only from the MEYRA design tokens. */
export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-lg py-2xl bg-light-surface-container-low dark:bg-dark-surface-container-low">
      <div className="w-full max-w-[400px] flex flex-col gap-xl">
        <div className="flex flex-col items-center text-center gap-md">
          <div className="w-11 h-11 rounded-lg bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary flex items-center justify-center border border-light-outline-variant dark:border-dark-outline-variant">
            <LogoMark size={22} strokeWidth={1.75} />
          </div>
          <div className="flex flex-col gap-xs">
            <h1 className="font-display text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              {title}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant shadow-[0_2px_8px_rgba(17,24,39,0.04)] p-xl">
          {children}
        </div>

        <div className="text-center font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {footer}
        </div>

        <p className="text-center font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          MEYRA AI · One space. Endless intelligence.
        </p>
      </div>
    </div>
  );
}
