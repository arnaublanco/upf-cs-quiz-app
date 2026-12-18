import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useQuizLocale } from '../hooks/useQuizLocale';
import { ConnectionStatus } from './ConnectionStatus';
import { ThemeToggle } from './ThemeToggle';

interface LayoutProps {
  children: ReactNode;
  connected: boolean;
  title: string;
  subtitle?: string;
  onAdminExit?: () => void;
  adminExitDisabled?: boolean;
  hideHeader?: boolean;
}

export function Layout({
  children,
  connected,
  title,
  subtitle,
  onAdminExit,
  adminExitDisabled = false,
  hideHeader = false,
}: LayoutProps) {
  const { t } = useQuizLocale();
  const location = useLocation();
  const isAdmin = location.pathname.includes('/admin');

  return (
    <div className="quiz-page">
      {!hideHeader && (
        <header className="quiz-header">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
            <div>
              <p className="text-xs font-semibold quiz-accent sm:text-sm">
                Universitat Pompeu Fabra
              </p>
              <h1 className="text-lg font-semibold sm:text-xl">{title}</h1>
              {subtitle ? <p className="mt-0.5 text-sm quiz-text-muted">{subtitle}</p> : null}
            </div>
            <div className="flex items-center gap-3">
              <ConnectionStatus connected={connected} />
              <ThemeToggle />
              {isAdmin && onAdminExit ? (
                <button
                  type="button"
                  onClick={onAdminExit}
                  disabled={adminExitDisabled}
                  className="quiz-nav-link disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {t('common.exit')}
                </button>
              ) : null}
            </div>
          </div>
        </header>
      )}
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
