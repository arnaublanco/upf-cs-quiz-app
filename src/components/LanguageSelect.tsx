import type { Locale } from '../types/locale';
import { LOCALES } from '../types/locale';
import { useQuizLocale } from '../hooks/useQuizLocale';

interface LanguageSelectProps {
  value: Locale;
  disabled?: boolean;
  onChange: (locale: Locale) => void;
}

export function LanguageSelect({ value, disabled = false, onChange }: LanguageSelectProps) {
  const { t } = useQuizLocale();

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium quiz-text-body">{t('common.language')}</p>
      <div className="flex flex-wrap gap-2">
        {LOCALES.map((locale) => (
          <button
            key={locale}
            type="button"
            disabled={disabled}
            onClick={() => onChange(locale)}
            className={`rounded-xl border px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
              value === locale
                ? 'border-cyan-500 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
                : 'quiz-border-btn'
            }`}
          >
            {t(`language.${locale}`)}
          </button>
        ))}
      </div>
    </div>
  );
}
