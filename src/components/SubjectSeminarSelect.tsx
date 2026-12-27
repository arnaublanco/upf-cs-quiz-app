import { useQuizLocale } from '../hooks/useQuizLocale';
import { academicYear, getSubject, getSubjects } from '../lib/subjects';
import { GlassSelect } from './liquid-glass/glass-select';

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

  return (
    <div className="space-y-3">
      <div className="grid gap-3 lg:grid-cols-2">
        <GlassSelect
          className="w-full! max-w-none"
          shadow={false}
          label={t('common.subject')}
          value={subjectId}
          disabled={disabled}
          options={subjects.map((item) => ({ value: item.id, label: item.name }))}
          onValueChange={(next) => {
            if (next) onSubjectChange(next);
          }}
        />
        <GlassSelect
          className="w-full! max-w-none"
          shadow={false}
          label={t('common.seminar')}
          value={seminarId}
          disabled={disabled}
          options={subject.seminars.map((seminar) => ({ value: seminar.id, label: seminar.name }))}
          onValueChange={(next) => {
            if (next) onSeminarChange(next);
          }}
        />
      </div>
      <p className="text-xs quiz-text-subtle">
        {t('common.academicYear')} {academicYear}
      </p>
    </div>
  );
}
