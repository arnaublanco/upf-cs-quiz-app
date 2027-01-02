import type { ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

const components = {
  h2() {
    return null;
  },
  p({ children }: { children?: ReactNode }) {
    return <p className="mb-4 leading-relaxed quiz-text-body">{children}</p>;
  },
  code({ className, children }: { className?: string; children?: ReactNode }) {
    const language = /language-(\w+)/.exec(className ?? '')?.[1];

    if (!language) {
      return <code className="quiz-inline-code">{children}</code>;
    }

    return (
      <SyntaxHighlighter
        style={vscDarkPlus}
        language={language}
        PreTag="div"
        customStyle={{
          margin: '1rem 0',
          borderRadius: '0.75rem',
          fontSize: '0.875rem',
          lineHeight: '1.6',
          padding: '1rem',
        }}
        showLineNumbers={language === 'python'}
      >
        {String(children).replace(/\n$/, '')}
      </SyntaxHighlighter>
    );
  },
};

export function QuestionMarkdown({ markdown }: { markdown: string }) {
  return (
    <div className="quiz-prose">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
