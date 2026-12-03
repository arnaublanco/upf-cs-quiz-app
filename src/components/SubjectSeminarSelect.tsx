import { useQuizLocale } from '../hooks/useQuizLocale';
import { academicYear, getSubject, getSubjects } from '../lib/subjects';

interface SubjectSeminarSelectProps {
  subjectId: string;
  seminarId: string;
  disabled?: boolean;
  onSubjectChange: (subjectId: string) => void;
  onSeminarChange: (seminarId: string) => void;
}

export function SubjectSeminarSelect({
  subjectId,
  seminarId,
  disabled = false,
  onSubjectChange,
  onSeminarChange,
}: SubjectSeminarSelectProps) {
  const { locale, t } = useQuizLocale();
  const subjects = getSubjects(locale);
  const subject = getSubject(subjectId, locale) ?? subjects[0];
  const seminars = subject.seminars;

  return (
    <div className="space-y-3">
      <div className="quiz-card-muted px-4 py-3">
        <p className="text-sm font-medium quiz-text-body">{t('common.academicYear')}</p>
        <p className="mt-0.5 text-sm quiz-accent-strong">{academicYear}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_9rem] sm:items-end">
        <label className="block min-w-0">
          <span className="mb-1.5 block text-sm font-medium quiz-text-body">{t('common.subject')}</span>
          <select
            className="quiz-select w-full"
            value={subjectId}
            disabled={disabled}
            onChange={(event) => onSubjectChange(event.target.value)}
          >
            {subjects.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block sm:w-36">
          <span className="mb-1.5 block text-sm font-medium quiz-text-body">{t('common.seminar')}</span>
          <select
            className="quiz-select w-full"
            value={seminarId}
            disabled={disabled}
            onChange={(event) => onSeminarChange(event.target.value)}
          >
            {seminars.map((seminar) => (
              <option key={seminar.id} value={seminar.id}>
                {seminar.name}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
