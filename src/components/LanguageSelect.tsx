import type { Locale } from '../types/locale';
import { LOCALES } from '../types/locale';
import { useQuizLocale } from '../hooks/useQuizLocale';
import { GlassTabs } from './liquid-glass';

interface LanguageSelectProps {
  value: Locale;
  disabled?: boolean;
  onChange: (locale: Locale) => void;
}

export function LanguageSelect({ value, disabled = false, onChange }: LanguageSelectProps) {
  const { t } = useQuizLocale();

  return (
    <GlassTabs
      aria-label={t('common.language')}
      size="lg"
      value={value}
      onValueChange={(locale) => {
        if (!disabled) onChange(locale);
      }}
      className={disabled ? 'pointer-events-none opacity-40' : undefined}
      options={LOCALES.map((locale) => ({
        value: locale,
        label: t(`language.${locale}`),
      }))}
    />
  );
}
