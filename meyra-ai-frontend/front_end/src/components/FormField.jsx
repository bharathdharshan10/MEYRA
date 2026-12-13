import { useId, useState } from 'react';
import Icon from './Icon';

const INPUT =
  'w-full px-md py-sm rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary focus:outline-none transition-colors duration-state-change disabled:opacity-60';

/** Labelled text input; `type="password"` gets a show/hide toggle. */
export default function FormField({ label, type = 'text', hint, error, ...inputProps }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className="flex flex-col gap-xs">
      <label htmlFor={id} className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={isPassword && visible ? 'text' : type}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error || hint ? `${id}-note` : undefined}
          className={`${INPUT} ${isPassword ? 'pr-3xl' : ''} ${
            error ? 'border-light-error dark:border-dark-error' : ''
          }`}
          {...inputProps}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            className="absolute right-xs top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary transition-colors duration-state-change"
          >
            <Icon name={visible ? 'visibility_off' : 'visibility'} className="text-[18px]" />
          </button>
        )}
      </div>
      {(error || hint) && (
        <p
          id={`${id}-note`}
          className={`font-body text-label-md ${
            error
              ? 'text-light-error dark:text-dark-error'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
          }`}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
}
