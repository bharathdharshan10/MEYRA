import LogoMark from './LogoMark';
import Spinner from './Spinner';

export default function FullPageLoader({ label = 'Loading' }) {
  return (
    <div className="h-dvh flex flex-col items-center justify-center gap-md bg-light-background dark:bg-dark-background">
      <div className="w-11 h-11 rounded-lg bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary flex items-center justify-center border border-light-outline-variant dark:border-dark-outline-variant">
        <LogoMark size={22} strokeWidth={1.75} />
      </div>
      <div className="flex items-center gap-sm font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
        <Spinner />
        <span>{label}...</span>
      </div>
    </div>
  );
}
