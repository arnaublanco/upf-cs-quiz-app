import { useEffect, useRef, useState } from 'react';
import { participantNameStorageKey } from '../lib/participants';
import { sessionService } from '../services';
import type { QuizState } from '../types/quiz';
import { useQuizLocale } from './useQuizLocale';

/** Remembers the student's name and keeps them on the class list while `enabled`. */
export function useJoinSession(studentId: string | null, quizState: QuizState, enabled: boolean) {
  const { t } = useQuizLocale();
  const [studentName, setStudentName] = useState<string | null>(null);
  const [joinError, setJoinError] = useState<string | null>(null);
  const hasJoinedRef = useRef(false);
  const { academicYear, subjectId, seminarId, isSessionActive } = quizState;

  useEffect(() => {
    setStudentName(studentId ? sessionStorage.getItem(participantNameStorageKey(studentId)) : null);
  }, [studentId]);

  function saveName(name: string) {
    if (!studentId) {
      return;
    }
    sessionStorage.setItem(participantNameStorageKey(studentId), name);
    setStudentName(name);
  }

  useEffect(() => {
    setJoinError(null);
    if (!studentId || !studentName || !enabled) {
      return;
    }

    let cancelled = false;

    async function join(id: string, name: string) {
      try {
        if (isSessionActive || !hasJoinedRef.current) {
          await sessionService.joinSession(academicYear, subjectId, seminarId, id, name);
          if (!cancelled) {
            hasJoinedRef.current = true;
          }
        } else {
          await sessionService.updateParticipantName(academicYear, subjectId, seminarId, id, name);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setJoinError(err instanceof Error ? err.message : t('student.joinFailed'));
        }
      }
    }

    void join(studentId, studentName);

    return () => {
      cancelled = true;
    };
  }, [studentId, studentName, enabled, isSessionActive, academicYear, subjectId, seminarId, t]);

  useEffect(() => {
    if (!studentId || !enabled) {
      return;
    }

    return () => {
      hasJoinedRef.current = false;
      void sessionService.leaveSession(academicYear, subjectId, seminarId, studentId);
    };
  }, [studentId, enabled, academicYear, subjectId, seminarId]);

  return { studentName, saveName, joinError };
}
