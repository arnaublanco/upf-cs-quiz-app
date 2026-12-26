import { useEffect, useState, type FormEvent } from 'react';
import { Field, FieldLabel } from '@ui-sdk/react/field';
import { normalizeParticipantName } from '../lib/participants';
import { useQuizLocale } from '../hooks/useQuizLocale';
import { GlassButton } from './liquid-glass';
import { GlassInput } from './liquid-glass/glass-input';

const UserIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <circle cx="12" cy="8" r="4" />
    <path d="M4.5 20.5c.6-4 3.6-6 7.5-6s6.9 2 7.5 6" />
  </svg>
);

interface StudentNameFormProps {
  onSubmit: (name: string) => void;
  initialName?: string;
  onCancel?: () => void;
  mode?: 'join' | 'edit';
  embedded?: boolean;
}

export function StudentNameForm({
  onSubmit,
  initialName = '',
  onCancel,
  mode = 'join',
  embedded = false,
}: StudentNameFormProps) {
  const { t } = useQuizLocale();
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | null>(null);
  const isEdit = mode === 'edit';

  useEffect(() => {
    setName(initialName);
    setError(null);
  }, [initialName]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const normalized = normalizeParticipantName(name);
    if (!normalized) {
      setError(t('student.nameRequired'));
      return;
    }
    setError(null);
    onSubmit(normalized);
  }

  return (
    <div className={embedded ? undefined : 'mx-auto max-w-md quiz-card p-8'}>
      <h2 className="text-xl font-semibold quiz-heading">
        {isEdit ? t('student.editNameTitle') : t('student.enterNameTitle')}
      </h2>
      <p className="mt-2 text-sm quiz-text-muted">
        {isEdit ? t('student.editNameDescription') : t('student.enterNameDescription')}
      </p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <Field name="name">
          <FieldLabel className="mb-2 block px-4 text-sm font-medium quiz-text-body">
            {t('student.nameLabel')}
          </FieldLabel>
          <GlassInput
            size="lg"
            value={name}
            onValueChange={(next) => {
              setName(next);
              setError(null);
            }}
            maxLength={50}
            autoComplete="name"
            placeholder={t('student.namePlaceholder')}
            clearable={false}
            start={<UserIcon />}
            material="clear"
            optics={{ shadow: 0 }}
            className="w-full shadow-none"
          />
        </Field>
        {error ? <p className="text-sm text-rose-400">{error}</p> : null}
        <div className={onCancel ? 'flex items-center gap-3' : undefined}>
          {onCancel ? (
            <GlassButton
              type="button"
              size="lg"
              material="clear"
              className="flex-1"
              onClick={onCancel}
            >
              {t('common.cancel')}
            </GlassButton>
          ) : null}
          <GlassButton
            type="submit"
            size="lg"
            material="tinted"
            disabled={!name.trim()}
            className={`bg-blue-600 text-white ${onCancel ? 'flex-1' : 'w-full'}`}
          >
            {isEdit ? t('student.saveName') : t('student.joinClass')}
          </GlassButton>
        </div>
      </form>
    </div>
  );
}
