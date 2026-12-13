import LogoMark from '../LogoMark';

/** "MEYRA is thinking..." — the only animated element, as specified in the design system. */
export default function ThinkingIndicator() {
  return (
    <div className="flex items-center gap-md" role="status" aria-live="polite">
      <div className="w-8 h-8 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary flex items-center justify-center border border-light-outline-variant dark:border-dark-outline-variant shrink-0">
        <LogoMark size={15} />
      </div>
      <div className="inline-flex items-center gap-sm px-md py-sm rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
        <span className="flex items-center gap-1" aria-hidden="true">
          <span className="w-1.5 h-1.5 rounded-full bg-light-primary dark:bg-dark-primary animate-pulse" />
          <span className="w-1.5 h-1.5 rounded-full bg-light-primary dark:bg-dark-primary animate-pulse [animation-delay:150ms]" />
          <span className="w-1.5 h-1.5 rounded-full bg-light-primary dark:bg-dark-primary animate-pulse [animation-delay:300ms]" />
        </span>
        <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          MEYRA is thinking...
        </span>
      </div>
    </div>
  );
}
