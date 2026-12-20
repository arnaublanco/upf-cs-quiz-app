import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useQuizLocale } from '../hooks/useQuizLocale';
import { ConnectionStatus } from './ConnectionStatus';
import { InstitutionLogo } from './InstitutionLogo';
import { ThemeToggle } from './ThemeToggle';
import { GlassButton } from './liquid-glass';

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
              <InstitutionLogo className="h-10 w-auto max-w-[12rem] object-contain" />
              <h1 className="mt-1 text-lg font-semibold sm:text-xl">{title}</h1>
              {subtitle ? <p className="mt-0.5 text-sm quiz-text-muted">{subtitle}</p> : null}
            </div>
            <div className="flex items-center gap-3">
              {!isAdmin ? <ConnectionStatus connected={connected} /> : null}
              <ThemeToggle />
              {isAdmin && onAdminExit ? (
                <GlassButton
                  size="md"
                  material="tinted"
                  className="bg-blue-600 text-white"
                  onClick={onAdminExit}
                  disabled={adminExitDisabled}
                >
                  {t('common.exit')}
                </GlassButton>
              ) : null}
            </div>
          </div>
        </header>
      )}
      {hideHeader ? (
        children
      ) : (
        <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">{children}</main>
      )}
    </div>
  );
}
