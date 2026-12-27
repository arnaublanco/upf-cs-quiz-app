import { useMemo, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { useQuizLocale } from '../hooks/useQuizLocale';

import type { QuestionType } from '../types/quiz';

interface QuestionCardProps {
  markdown: string;
  questionNumber: number;
  totalQuestions: number;
  questionType?: QuestionType;
  embedded?: boolean;
  classTitle?: string;
  classSubtitle?: string;
  timer?: ReactNode;
  children?: ReactNode;
}

export function QuestionCard({
  markdown,
  questionNumber,
  totalQuestions,
  questionType,
  embedded = false,
  classTitle,
  classSubtitle,
  timer,
  children,
}: QuestionCardProps) {
  const { t } = useQuizLocale();
  const codeStyle = vscDarkPlus;

  const typeLabels: Record<QuestionType, string> = {
    'multiple-choice': t('questionType.multipleChoice'),
    'fill-in-the-blank': t('questionType.fillInTheBlank'),
    'code-output': t('questionType.codeOutput'),
  };

  const components = useMemo(
    () => ({
      h2() {
        return null;
      },
      p({ children }: { children?: ReactNode }) {
        return <p className="mb-4 leading-relaxed quiz-text-body">{children}</p>;
      },
      code({
        inline,
        className,
        children,
      }: {
        inline?: boolean;
        className?: string;
        children?: ReactNode;
      }) {
        const match = /language-(\w+)/.exec(className ?? '');
        const language = match?.[1] ?? 'text';

        if (!inline && match) {
          return (
            <SyntaxHighlighter
              style={codeStyle}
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
        }

        return <code className="quiz-inline-code">{children}</code>;
      },
    }),
    [codeStyle],
  );

  return embedded ? (
    <div className="quiz-prose">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {markdown}
      </ReactMarkdown>
    </div>
  ) : (
    <article className="quiz-card overflow-hidden">
      <div className="px-6 pt-6 pb-12">
      {classTitle || timer ? (
        <div className="mb-4 flex items-start justify-between gap-4">
          {classTitle ? (
            <div>
              <p className="text-2xl font-semibold quiz-heading">{classTitle}</p>
              {classSubtitle ? <p className="mt-0.5 text-base quiz-text-muted">{classSubtitle}</p> : null}
            </div>
          ) : (
            <div />
          )}
          {timer}
        </div>
      ) : null}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <p className="text-sm font-medium quiz-accent">
          {t('common.questionOf', { current: questionNumber, total: totalQuestions })}
        </p>
        {questionType ? (
          <span className="rounded-full border border-slate-300 px-2 py-0.5 text-xs quiz-text-muted">
            {typeLabels[questionType]}
          </span>
        ) : null}
      </div>
      <div className="quiz-prose">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
          {markdown}
        </ReactMarkdown>
      </div>
      {children}
      </div>
    </article>
  );
}
