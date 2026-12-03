import { useQuizLocale } from '../hooks/useQuizLocale';

interface ConnectionStatusProps {
  connected: boolean;
}

export function ConnectionStatus({ connected }: ConnectionStatusProps) {
  const { t } = useQuizLocale();

  return (
    <div
      className="quiz-badge"
      title={connected ? t('common.connectedTitle') : t('common.connectingTitle')}
    >
      <span
        className={`h-2 w-2 rounded-full ${connected ? 'bg-emerald-500' : 'animate-pulse bg-amber-400'}`}
        aria-hidden
      />
      {connected ? t('common.live') : t('common.connecting')}
    </div>
  );
}
