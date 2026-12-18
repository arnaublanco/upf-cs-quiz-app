import { useEffect, useState, type FormEvent } from 'react';
import { normalizeParticipantName } from '../lib/participants';
import { useQuizLocale } from '../hooks/useQuizLocale';
import { GlassInput, GlassButton } from './liquid-glass';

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
        <label className="block">
          <span className="mb-2 block text-sm font-medium quiz-text-body">{t('student.nameLabel')}</span>
          <GlassInput
            type="text"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError(null);
            }}
            maxLength={50}
            autoComplete="name"
            placeholder={t('student.namePlaceholder')}
            clearable
            clearLabel={t('common.clear') || 'Clear'}
            className="w-full"
          />
        </label>
        {error ? <p className="text-sm text-rose-400">{error}</p> : null}
        <div className={onCancel ? 'flex gap-3' : undefined}>
          {onCancel ? (
            <GlassButton type="button" onClick={onCancel} className="flex-1">
              {t('common.cancel')}
            </GlassButton>
          ) : null}
          <GlassButton
            type="submit"
            disabled={!name.trim()}
            className={onCancel ? 'flex-1' : 'w-full'}
          >
            {isEdit ? t('student.saveName') : t('student.joinClass')}
          </GlassButton>
        </div>
      </form>
    </div>
  );
}
