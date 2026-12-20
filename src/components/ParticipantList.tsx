import { listParticipantEntries } from '../lib/participants';
import type { SessionParticipants } from '../lib/quizState';
import { useQuizLocale } from '../hooks/useQuizLocale';

interface ParticipantListProps {
  participants: SessionParticipants;
  emptyMessage: string;
}

export function ParticipantList({ participants, emptyMessage }: ParticipantListProps) {
  const { t } = useQuizLocale();
  const entries = listParticipantEntries(participants);

  if (entries.length === 0) {
    return <p className="text-sm quiz-text-subtle">{emptyMessage}</p>;
  }

  return (
    <div className="mt-3">
      <p className="text-xs font-medium uppercase tracking-wide quiz-text-muted">
        {t('admin.participantNames')}
      </p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {entries.map(({ studentId, name }) => (
          <li
            key={studentId}
            className="rounded-full border border-slate-300 px-3 py-1 text-sm quiz-text-body dark:border-neutral-600"
          >
            {name}
          </li>
        ))}
      </ul>
    </div>
  );
}
