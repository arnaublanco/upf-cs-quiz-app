import { useCallback } from 'react';
import { translate } from '../lib/i18n';
import { DEFAULT_LOCALE } from '../types/locale';
import { useQuizState } from './useQuizState';

export function useQuizLocale() {
  const { quizState } = useQuizState();
  const locale = quizState.locale ?? DEFAULT_LOCALE;

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => translate(locale, key, vars),
    [locale],
  );

  return { locale, t };
}
