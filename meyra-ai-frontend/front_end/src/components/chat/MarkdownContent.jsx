import { memo } from 'react';
import ReactMarkdown from 'react-markdown';
import CodeBlock from './CodeBlock';

const HEADING =
  'font-title text-title-sm text-light-on-surface dark:text-dark-on-surface';

// Maps markdown elements onto the typography/colour tokens used in the Stitch conversation designs.
const components = {
  p: ({ children }) => <p className="font-body text-body-md text-pretty">{children}</p>,
  h1: ({ children }) => <h2 className={HEADING}>{children}</h2>,
  h2: ({ children }) => <h2 className={HEADING}>{children}</h2>,
  h3: ({ children }) => <h3 className={HEADING}>{children}</h3>,
  h4: ({ children }) => <h3 className={HEADING}>{children}</h3>,
  ul: ({ children }) => (
    <ul className="flex flex-col gap-xs pl-lg list-disc font-body text-body-md">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="flex flex-col gap-xs pl-lg list-decimal font-body text-body-md">{children}</ol>
  ),
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-light-primary dark:text-dark-primary underline underline-offset-2 hover:opacity-90"
    >
      {children}
    </a>
  ),
  blockquote: ({ children }) => (
    <blockquote className="pl-md border-l-2 border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="border-light-outline-variant dark:border-dark-outline-variant" />,
  table: ({ children }) => (
    <div className="overflow-x-auto rounded-lg border border-light-outline-variant dark:border-dark-outline-variant">
      <table className="w-full font-body text-body-sm border-collapse">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="text-left px-md py-sm font-label text-label-md bg-light-surface-container dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-md py-sm border-b border-light-outline-variant dark:border-dark-outline-variant">{children}</td>
  ),
  // Inline code only — fenced blocks are handled by `pre` below.
  code: ({ children }) => (
    <code className="px-xs py-0.5 rounded bg-light-surface-container dark:bg-dark-surface-container font-mono text-mono-sm">
      {children}
    </code>
  ),
  pre: ({ children }) => {
    const codeEl = Array.isArray(children) ? children[0] : children;
    const className = codeEl?.props?.className || '';
    const language = /language-([\w-]+)/.exec(className)?.[1];
    const raw = codeEl?.props?.children;
    const code = (Array.isArray(raw) ? raw.join('') : String(raw ?? '')).replace(/\n$/, '');
    return <CodeBlock language={language} code={code} />;
  },
};

function MarkdownContent({ content }) {
  return (
    <div className="flex flex-col gap-md text-light-on-surface dark:text-dark-on-surface break-words">
      <ReactMarkdown components={components}>{content}</ReactMarkdown>
    </div>
  );
}

export default memo(MarkdownContent);
