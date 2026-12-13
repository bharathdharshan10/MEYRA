import { useState } from 'react';
import Icon from '../Icon';
import { copyToClipboard } from '../../utils/format';

/** Fenced code block with the language header and "Copy code" button from the design. */
export default function CodeBlock({ language, code }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (await copyToClipboard(code)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden bg-light-surface-container-low dark:bg-dark-surface-container-low">
      <div className="flex items-center justify-between px-md py-sm border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container">
        <span className="font-mono text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {language || 'text'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-xs font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change"
        >
          <Icon name="content_copy" className="text-[15px]" />
          <span>{copied ? 'Copied' : 'Copy code'}</span>
        </button>
      </div>
      <pre className="p-md overflow-x-auto font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">
        <code>{code}</code>
      </pre>
    </div>
  );
}
