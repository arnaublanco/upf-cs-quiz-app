import type { Locale, LocalizedOptions, LocalizedString } from '../types/locale';
import { DEFAULT_LOCALE } from '../types/locale';

export function resolveLocalized(value: LocalizedString, locale: Locale): string {
  if (typeof value === 'string') {
    return value;
  }
  return value[locale] ?? value[DEFAULT_LOCALE] ?? '';
}

export function resolveLocalizedOptions(
  value: LocalizedOptions,
  locale: Locale,
): [string, string, string, string] {
  if (Array.isArray(value)) {
    return value;
  }
  return value[locale] ?? value[DEFAULT_LOCALE] ?? ['', '', '', ''];
}
