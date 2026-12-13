import { forwardRef, useRef, useState } from 'react';
import Icon from '../Icon';
import Spinner from '../Spinner';
import { formatBytes } from '../../utils/format';

const MAX_PDF_BYTES = 25 * 1024 * 1024; // client-side guard; the backend should enforce its own limit too

/**
 * Bottom input box. Handles the three Stitch states:
 * empty, PDF staged (card-action + active attach button) and drag-over highlight.
 */
const ChatComposer = forwardRef(function ChatComposer({
  value,
  onChange,
  onSend,
  file,
  onFileChange,
  disabled,
  webSearch,
  documentMode,
  showFootnote,
}, textareaRef) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [fileError, setFileError] = useState('');

  const acceptFile = (f) => {
    if (!f) return;
    if (f.type !== 'application/pdf' && !f.name.toLowerCase().endsWith('.pdf')) {
      setFileError('Only PDF files are supported.');
      return;
    }
    if (f.size > MAX_PDF_BYTES) {
      setFileError(`That PDF is larger than ${formatBytes(MAX_PDF_BYTES)}.`);
      return;
    }
    setFileError('');
    onFileChange(f);
  };

  const removeFile = () => {
    setFileError('');
    onFileChange(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (!disabled) onSend();
    }
  };

  const placeholder = file || documentMode
    ? 'Ask MEYRA anything about this PDF...'
    : webSearch
      ? 'Search the web with MEYRA...'
      : 'Ask MEYRA anything...';

  const hint = fileError
    ? null
    : file
      ? '1 PDF attached · Drop another file to replace'
      : webSearch
        ? 'Web search is on for this message'
        : 'Attach or drop a PDF · Shift + Enter for new line';

  const canSend = !disabled && value.trim().length > 0;

  return (
    <div className="w-full max-w-chat-max mx-auto flex flex-col gap-sm">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          acceptFile(e.dataTransfer.files[0]);
        }}
        className={`rounded-xl bg-light-surface dark:bg-dark-surface-container-low border shadow-[0_2px_8px_rgba(17,24,39,0.04)] p-md flex flex-col gap-sm transition-colors duration-state-change ${
          dragging
            ? 'border-light-primary dark:border-dark-primary'
            : 'border-light-outline-variant dark:border-dark-outline-variant'
        }`}
      >
        {file && (
          <div className="flex flex-wrap items-center gap-sm">
            <article className="flex items-center gap-md px-md py-sm rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant max-w-xs">
              <div className="flex items-center justify-center w-8 h-8 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container shrink-0">
                <Icon name="description" className="text-[18px]" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">
                  {file.name}
                </h3>
                <p className="font-mono text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {formatBytes(file.size)} · PDF
                </p>
              </div>
              <button
                type="button"
                onClick={removeFile}
                aria-label="Remove uploaded PDF"
                className="inline-flex items-center justify-center w-7 h-7 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change"
              >
                <Icon name="close" className="text-[16px]" />
              </button>
            </article>
          </div>
        )}

        <textarea
          ref={textareaRef}
          rows={2}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="Message MEYRA"
          className="w-full resize-none border-0 bg-transparent p-xs font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:ring-0 focus:outline-none"
        />

        <div className="flex items-center justify-between pt-xs">
          <div className="flex items-center gap-sm min-w-0">
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => {
                acceptFile(e.target.files[0]);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              aria-label="Attach PDF document"
              className={`inline-flex items-center justify-center w-10 h-10 sm:w-9 sm:h-9 rounded shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary transition-colors duration-state-change ${
                file
                  ? 'text-light-primary dark:text-dark-primary bg-light-primary-container dark:bg-dark-primary-container hover:opacity-90'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              <Icon name="attach_file" className="text-[20px]" />
            </button>
            {fileError ? (
              <span role="alert" className="font-body text-body-sm text-light-error dark:text-dark-error truncate">
                {fileError}
              </span>
            ) : (
              <span className="hidden sm:inline font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {hint}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onSend}
            disabled={!canSend}
            aria-label="Send message"
            className="inline-flex items-center justify-center w-10 h-10 sm:w-9 sm:h-9 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-opacity duration-state-change"
          >
            {disabled ? <Spinner /> : <Icon name="arrow_upward" className="text-[20px]" />}
          </button>
        </div>
      </div>

      {showFootnote && (
        <p className="text-center font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          MEYRA AI · Inspired by "மெய்" (truth) — verify important facts.
        </p>
      )}
    </div>
  );
});

export default ChatComposer;
