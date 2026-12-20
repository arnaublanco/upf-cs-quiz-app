import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useQuizLocale } from '../hooks/useQuizLocale';
import { ConnectionStatus } from './ConnectionStatus';
import { InstitutionLogo } from './InstitutionLogo';
import { ThemeToggle } from './ThemeToggle';
import { GlassButton, GlassButtonGroup, GlassButtonGroupItem } from './liquid-glass';

interface LayoutProps {
  children: ReactNode;
  connected: boolean;
  title: string;
  subtitle?: string;
  onAdminExit?: () => void;
  adminExitDisabled?: boolean;
  hideHeader?: boolean;
  compact?: boolean;
}

export function Layout({
  children,
  connected,
  title,
  subtitle,
  onAdminExit,
  adminExitDisabled = false,
  hideHeader = false,
  compact = false,
}: LayoutProps) {
  const { t } = useQuizLocale();
  const location = useLocation();
  const isAdmin = location.pathname.includes('/admin');

  return (
    <div className="quiz-page">
      {!hideHeader && compact ? (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center gap-3 px-4 pt-4 sm:px-6">
          <InstitutionLogo className="pointer-events-auto h-8 w-auto max-w-[8rem] shrink-0 object-contain" />
          <div className="pointer-events-auto ml-auto flex items-center gap-2">
            <ThemeToggle />
            {onAdminExit ? (
              <GlassButtonGroup aria-label={t('common.exit')}>
                <GlassButtonGroupItem
                  reveal={t('common.exit')}
                  className="[--glass-open:1]"
                  onClick={onAdminExit}
                  disabled={adminExitDisabled}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <path d="m16 17 5-5-5-5" />
                    <path d="M21 12H9" />
                  </svg>
                </GlassButtonGroupItem>
              </GlassButtonGroup>
            ) : null}
          </div>
        </div>
      ) : null}
      {!hideHeader && !compact ? (
        <header className="quiz-header">
          <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3 sm:px-6">
            <div>
              <InstitutionLogo className="h-10 w-auto max-w-[12rem] object-contain" />
              <h1 className="mt-1 text-lg font-semibold sm:text-xl">{title}</h1>
              {subtitle ? <p className="mt-0.5 text-sm quiz-text-muted">{subtitle}</p> : null}
            </div>
            <div className="ml-auto flex items-center gap-3">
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
      ) : null}
      {hideHeader ? (
        children
      ) : (
        <main className={`mx-auto max-w-5xl px-4 sm:px-6 ${compact ? 'pt-20 pb-8' : 'py-8'}`}>{children}</main>
      )}
    </div>
  );
}
