import type { ReactNode } from 'react';
import { useQuizLocale } from '../hooks/useQuizLocale';
import { InstitutionLogo } from './InstitutionLogo';
import { GlassButtonGroup, GlassButtonGroupItem } from './liquid-glass';

interface LayoutProps {
  children: ReactNode;
  onAdminExit?: () => void;
  adminExitDisabled?: boolean;
}

export function Layout({ children, onAdminExit, adminExitDisabled = false }: LayoutProps) {
  const { t } = useQuizLocale();

  return (
    <div className="quiz-page">
      <div className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center gap-3 px-4 pt-4 sm:px-6">
        <InstitutionLogo className="pointer-events-auto h-8 w-auto max-w-[8rem] shrink-0 object-contain" />
        {onAdminExit ? (
          <div className="pointer-events-auto ml-auto flex items-center gap-2">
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
          </div>
        ) : null}
      </div>
      <main className="mx-auto max-w-5xl px-4 pt-20 pb-8 sm:px-6">{children}</main>
    </div>
  );
}
