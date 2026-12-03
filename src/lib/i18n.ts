import ca from '../locales/ca.json';
import en from '../locales/en.json';
import type { Locale } from '../types/locale';
import { DEFAULT_LOCALE } from '../types/locale';

const catalogs: Record<Locale, Record<string, unknown>> = { en, ca };

export type MessageKey = string;

function lookup(messages: Record<string, unknown>, key: string): string | undefined {
  const parts = key.split('.');
  let current: unknown = messages;

  for (const part of parts) {
    if (!current || typeof current !== 'object' || !(part in current)) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[part];
  }

  return typeof current === 'string' ? current : undefined;
}

export function translate(
  locale: Locale,
  key: MessageKey,
  vars?: Record<string, string | number>,
): string {
  const message =
    lookup(catalogs[locale], key) ??
    lookup(catalogs[DEFAULT_LOCALE], key) ??
    key;

  if (!vars) {
    return message;
  }

  return message.replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? `{${name}}`));
}
