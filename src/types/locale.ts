export type Locale = 'en' | 'ca';

export const LOCALES: Locale[] = ['en', 'ca'];

export const DEFAULT_LOCALE: Locale = 'en';

export function isLocale(value: unknown): value is Locale {
  return value === 'en' || value === 'ca';
}

export function normalizeLocale(value: unknown): Locale {
  return value === 'ca' ? 'ca' : DEFAULT_LOCALE;
}

export type LocalizedString = string | Partial<Record<Locale, string>>;

export type LocalizedOptions =
  | [string, string, string, string]
  | Partial<Record<Locale, [string, string, string, string]>>;
