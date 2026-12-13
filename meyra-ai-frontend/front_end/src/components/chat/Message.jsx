import { useState } from 'react';
import Icon from '../Icon';
import LogoMark from '../LogoMark';
import MarkdownContent from './MarkdownContent';
import { copyToClipboard, formatFileMeta } from '../../utils/format';

const GHOST_BTN =
  'inline-flex items-center justify-center gap-xs px-sm py-xs rounded text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md hover:bg-light-surface-container dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change';

export function UserMessage({ message }) {
  const { attachment } = message;
  return (
    <div className="flex flex-col items-end gap-sm">
      {attachment && (
        <article className="flex items-center gap-md p-md rounded-lg bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-[0_1px_3px_rgba(17,24,39,0.04)] max-w-sm">
          <div className="flex items-center justify-center w-10 h-10 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container shrink-0">
            <Icon name="picture_as_pdf" className="text-[20px]" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface truncate">
              {attachment.name}
            </h3>
            <p className="font-mono text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {formatFileMeta(attachment)}
            </p>
          </div>
        </article>
      )}
      <div className="max-w-[80%] rounded-xl px-lg py-md bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface">
        <p className="font-body text-body-md text-pretty whitespace-pre-wrap break-words">{message.content}</p>
      </div>
    </div>
  );
}

function Sources({ sources }) {
  if (!sources?.length) return null;
  const chip =
    'px-xs py-0.5 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-mono text-label-md';
  return (
    <div className="flex flex-wrap items-center gap-xs">
      <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
        Sources
      </span>
      {sources.map((s, i) =>
        s.url ? (
          <a
            key={`${s.url}-${i}`}
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`${chip} hover:opacity-90 max-w-[220px] truncate`}
          >
            {s.title}
          </a>
        ) : (
          <span key={`${s.title}-${i}`} className={chip}>
            {s.title}
          </span>
        ),
      )}
    </div>
  );
}

export function AssistantMessage({ message, canRegenerate, onRegenerate }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (await copyToClipboard(message.content)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <article className="flex items-start gap-md">
      <div className="w-8 h-8 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary flex items-center justify-center border border-light-outline-variant dark:border-dark-outline-variant shrink-0 mt-xs">
        <LogoMark size={15} />
      </div>

      <div className="flex-1 min-w-0 flex flex-col gap-md">
        {message.error ? (
          <div
            role="alert"
            className="flex items-start gap-sm rounded-lg px-md py-sm bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-body text-body-md"
          >
            <Icon name="error" className="text-[18px] mt-0.5" />
            <span className="min-w-0 break-words">{message.content}</span>
          </div>
        ) : (
          <>
            <MarkdownContent content={message.content} />
            <Sources sources={message.sources} />
          </>
        )}

        <div className="flex items-center gap-sm pt-xs">
          {!message.error && (
            <button type="button" onClick={handleCopy} className={GHOST_BTN}>
              <Icon name="content_copy" className="text-[16px]" />
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          )}
          {canRegenerate && (
            <button type="button" onClick={onRegenerate} className={GHOST_BTN}>
              <Icon name="refresh" className="text-[16px]" />
              <span>{message.error ? 'Try again' : 'Regenerate'}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
