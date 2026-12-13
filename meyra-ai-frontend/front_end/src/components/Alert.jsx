import Icon from './Icon';

const TONES = {
  error:
    'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container border-light-error/20 dark:border-dark-error/30',
  info: 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container border-light-primary/20 dark:border-dark-primary/30',
};

export default function Alert({ tone = 'error', children }) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-sm px-md py-sm rounded border font-body text-body-sm ${TONES[tone]}`}
    >
      <Icon name={tone === 'error' ? 'error' : 'info'} className="text-[16px] mt-px" />
      <span className="min-w-0 break-words">{children}</span>
    </div>
  );
}
