import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onValue, ref, type DataSnapshot } from 'firebase/database';
import { Layout } from '../components/Layout';
import { GlassButton, GlassCard } from '../components/liquid-glass';
import { QuestionCard } from '../components/QuestionCard';
import { QuestionAnswer } from '../components/QuestionAnswer';
import { QuizSummary } from '../components/QuizSummary';
import { StudentNameForm } from '../components/StudentNameForm';
import { InstitutionLogo } from '../components/InstitutionLogo';
import { QuizSessionCard } from '../components/QuizSessionCard';
import { QuizAnimatedBackground } from '../components/QuizAnimatedBackground';
import { ThemeToggle } from '../components/ThemeToggle';
import { QuestionTimer } from '../components/QuestionTimer';
import { useAuth } from '../hooks/useAuth';
import { useQuizState } from '../hooks/useQuizState';
import { useQuizLocale } from '../hooks/useQuizLocale';
import { useQuestions } from '../hooks/useQuestions';
import { useQuestionTimer } from '../hooks/useQuestionTimer';
import { useSessionResponses } from '../hooks/useSessionResponses';
import { useSessionParticipants } from '../hooks/useSessionParticipants';
import { sessionService, responsesService } from '../services';
import { parseStudentResponse } from '../lib/answers';
import { participantNameStorageKey } from '../lib/participants';
import { getClassHeader } from '../lib/subjects';
import { database } from '../lib/firebase';
import { responsePath } from '../lib/quizState';
import { isTextQuestion, isMultipleChoiceQuestion, type AnswerIndex, type StudentResponse } from '../types/quiz';

export function StudentPage() {
  const { studentId, loading: authLoading, error: authError } = useAuth();
  const { quizState, connected } = useQuizState();
  const { t } = useQuizLocale();
  const questions = useQuestions(quizState.subjectId, quizState.seminarId);
  const participants = useSessionParticipants(
    quizState.academicYear,
    quizState.subjectId,
    quizState.seminarId,
    true,
  );
  const [localIndex, setLocalIndex] = useState(0);
  const [response, setResponse] = useState<StudentResponse | null>(null);
  const [textDraft, setTextDraft] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sessionWasActive, setSessionWasActive] = useState(false);
  const [studentName, setStudentName] = useState<string | null>(null);
  const [isEditingName, setIsEditingName] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [localQuestionStartedAt, setLocalQuestionStartedAt] = useState(() => Date.now());
  const [hasFinishedQuiz, setHasFinishedQuiz] = useState(false);
  const [mcDraft, setMcDraft] = useState<AnswerIndex | null>(null);
  const sessionWasActiveRef = useRef(false);
  const timerWasExpiredRef = useRef(false);
  const isParticipantJoinedRef = useRef(false);

  useEffect(() => {
    if (!studentId) {
      setStudentName(null);
      return;
    }

    const storedName = sessionStorage.getItem(participantNameStorageKey(studentId));
    setStudentName(storedName);
  }, [studentId]);

  function handleNameSubmit(name: string) {
    if (!studentId) {
      return;
    }
    sessionStorage.setItem(participantNameStorageKey(studentId), name);
    setStudentName(name);
    setIsEditingName(false);
  }

  const classHeader = getClassHeader(quizState.subjectId, quizState.seminarId, quizState.locale);
  const layoutProps = {
    connected,
    title: classHeader.title,
    subtitle: classHeader.subtitle,
  };

  const activeIndex = quizState.isTeacherLed
    ? quizState.currentQuestionIndex
    : localIndex;

  const clampedIndex =
    questions.length === 0 ? 0 : Math.min(Math.max(activeIndex, 0), questions.length - 1);
  const currentQuestion = questions[clampedIndex];
  const isText = currentQuestion ? isTextQuestion(currentQuestion) : false;
  const isLastQuestion = questions.length > 0 && clampedIndex === questions.length - 1;

  const hasAnswered = response !== null;
  const showFeedback = quizState.showResults && hasAnswered;
  const deferSubmit = !quizState.isTeacherLed;
  const hasPendingAnswer =
    hasAnswered ||
    (currentQuestion && isMultipleChoiceQuestion(currentQuestion) && mcDraft !== null) ||
    (isText && textDraft.trim().length > 0);
  const canAdvance = deferSubmit ? !submitting : hasPendingAnswer && !submitting;

  useEffect(() => {
    if (!deferSubmit) {
      return;
    }
    setMcDraft(typeof response === 'number' ? response : null);
  }, [clampedIndex, response, deferSubmit]);

  useEffect(() => {
    if (!quizState.isTeacherLed && quizState.isSessionActive) {
      setLocalQuestionStartedAt(Date.now());
    }
  }, [clampedIndex, quizState.isTeacherLed, quizState.isSessionActive]);

  const timerStartedAt = quizState.isTeacherLed
    ? quizState.currentQuestionStartedAt
    : localQuestionStartedAt;

  const timerActive =
    quizState.isSessionActive &&
    Boolean(currentQuestion) &&
    !(isLastQuestion && hasAnswered);

  const timer = useQuestionTimer(
    currentQuestion?.timeLimitSeconds ?? 0,
    timerStartedAt,
    timerActive,
  );

  useEffect(() => {
    if (!quizState.isSessionActive) {
      sessionWasActiveRef.current = false;
      timerWasExpiredRef.current = false;
      return;
    }

    if (sessionWasActiveRef.current) {
      return;
    }

    sessionWasActiveRef.current = true;

    if (!quizState.isTeacherLed) {
      setLocalIndex(0);
      setLocalQuestionStartedAt(Date.now());
      setHasFinishedQuiz(false);
    }

    timerWasExpiredRef.current = timer.expired;
  }, [quizState.isSessionActive, quizState.isTeacherLed, timer.expired]);

  useEffect(() => {
    if (!quizState.isSessionActive || quizState.isTeacherLed) {
      timerWasExpiredRef.current = false;
      return;
    }

    if (!timer.expired) {
      timerWasExpiredRef.current = false;
      return;
    }

    if (timerWasExpiredRef.current) {
      return;
    }

    timerWasExpiredRef.current = true;

    if (localIndex >= questions.length - 1) {
      return;
    }

    setLocalQuestionStartedAt(Date.now());
    setLocalIndex((index) => Math.min(questions.length - 1, index + 1));
  }, [
    quizState.isTeacherLed,
    quizState.isSessionActive,
    timer.expired,
    localIndex,
    questions.length,
  ]);

  const inputLocked =
    submitting ||
    (quizState.isTeacherLed && hasAnswered && !quizState.showResults) ||
    (quizState.isSessionActive && timer.expired);

  const sessionResponsesEnabled =
    Boolean(studentId) && (quizState.isSessionActive || sessionWasActive);
  const sessionResponses = useSessionResponses(
    quizState.academicYear,
    quizState.subjectId,
    quizState.seminarId,
    sessionResponsesEnabled,
  );

  const hasParticipated = useMemo(() => {
    if (!studentId) {
      return false;
    }
    return Object.values(sessionResponses).some((questionResponses) =>
      Object.prototype.hasOwnProperty.call(questionResponses, studentId),
    );
  }, [sessionResponses, studentId]);

  const showSummary =
    !quizState.isSessionActive && (sessionWasActive || hasParticipated);

  useEffect(() => {
    if (quizState.isSessionActive) {
      setSessionWasActive(true);
    }
  }, [quizState.isSessionActive]);

  useEffect(() => {
    if (!studentId || !studentName || showSummary) {
      setJoinError(null);
      return;
    }

    let cancelled = false;
    const { academicYear, subjectId, seminarId } = quizState;

    void (async () => {
      try {
        setJoinError(null);
        if (quizState.isSessionActive || !isParticipantJoinedRef.current) {
          await sessionService.joinSession(academicYear, subjectId, seminarId, studentId, studentName);
          if (!cancelled) {
            isParticipantJoinedRef.current = true;
          }
        } else {
          await sessionService.updateParticipantName(academicYear, subjectId, seminarId, studentId, studentName);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setJoinError(err instanceof Error ? err.message : t('student.joinFailed'));
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    studentId,
    studentName,
    showSummary,
    quizState.isSessionActive,
    quizState.academicYear,
    quizState.subjectId,
    quizState.seminarId,
    t,
  ]);

  useEffect(() => {
    if (!studentId || showSummary) {
      return;
    }

    const { academicYear, subjectId, seminarId } = quizState;

    return () => {
      isParticipantJoinedRef.current = false;
      void sessionService.leaveSession(academicYear, subjectId, seminarId, studentId);
    };
  }, [
    studentId,
    showSummary,
    quizState.academicYear,
    quizState.subjectId,
    quizState.seminarId,
  ]);

  useEffect(() => {
    if (!studentId || !quizState.isSessionActive) {
      setResponse(null);
      setTextDraft('');
      return;
    }

    const responseRef = ref(
      database,
      responsePath(
        quizState.academicYear,
        quizState.subjectId,
        quizState.seminarId,
        clampedIndex,
        studentId,
      ),
    );

    const unsubscribe = onValue(responseRef, (snapshot: DataSnapshot) => {
      const parsed = snapshot.exists() ? parseStudentResponse(snapshot.val()) : null;
      setResponse(parsed);
      if (parsed && typeof parsed === 'string') {
        setTextDraft(parsed);
      } else if (!parsed) {
        setTextDraft('');
      }
    });

    return unsubscribe;
  }, [
    studentId,
    clampedIndex,
    quizState.isSessionActive,
    quizState.academicYear,
    quizState.subjectId,
    quizState.seminarId,
  ]);

  const submitAnswer = useCallback(
    async (answer: StudentResponse): Promise<boolean> => {
      if (!studentId || !quizState.isSessionActive || submitting || !currentQuestion) {
        return false;
      }

      if (quizState.isTeacherLed && hasAnswered) {
        return false;
      }

      setSubmitting(true);
      setSubmitError(null);

      try {
        await responsesService.submitQuestionResponse(
          quizState.academicYear,
          quizState.subjectId,
          quizState.seminarId,
          clampedIndex,
          studentId,
          answer,
        );
        if (!quizState.isTeacherLed) {
          setResponse(answer);
        }
        return true;
      } catch (err: unknown) {
        setSubmitError(err instanceof Error ? err.message : t('student.submitFailed'));
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [
      studentId,
      quizState.isSessionActive,
      quizState.isTeacherLed,
      quizState.academicYear,
      quizState.subjectId,
      quizState.seminarId,
      submitting,
      hasAnswered,
      clampedIndex,
      currentQuestion,
      t,
    ],
  );

  const handleSelectChoice = useCallback(
    (answer: AnswerIndex) => {
      if (deferSubmit) {
        setMcDraft(answer);
        return;
      }
      void submitAnswer(answer);
    },
    [deferSubmit, submitAnswer],
  );

  const handleSubmitText = useCallback(
    (answer: string) => {
      void submitAnswer(answer);
    },
    [submitAnswer],
  );

  const handleAdvanceQuestion = useCallback(async () => {
    if (!currentQuestion || submitting) {
      return;
    }

    if (!deferSubmit && !hasPendingAnswer) {
      return;
    }

    if (!hasAnswered) {
      let answer: StudentResponse | null = null;
      if (isMultipleChoiceQuestion(currentQuestion)) {
        answer = mcDraft;
      } else if (isText) {
        const trimmed = textDraft.trim();
        answer = trimmed.length > 0 ? trimmed : null;
      }

      if (answer !== null) {
        const submitted = await submitAnswer(answer);
        if (!submitted) {
          return;
        }
      }
    }

    if (isLastQuestion) {
      setHasFinishedQuiz(true);
      return;
    }

    setLocalIndex((index) => Math.min(questions.length - 1, index + 1));
  }, [
    currentQuestion,
    submitting,
    deferSubmit,
    hasPendingAnswer,
    hasAnswered,
    mcDraft,
    isText,
    textDraft,
    submitAnswer,
    isLastQuestion,
    questions.length,
  ]);

  if (authLoading) {
    return (
      <Layout {...layoutProps} connected={false}>
        <p className="quiz-text-muted">{t('common.signingInAnonymous')}</p>
      </Layout>
    );
  }

  if (authError) {
    return (
      <Layout {...layoutProps} connected={false}>
        <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-rose-200">
          {authError}
        </p>
      </Layout>
    );
  }

  const needsName = Boolean(studentId) && !studentName;

  if (needsName || (!quizState.isSessionActive && !showSummary)) {
    return (
      <Layout {...layoutProps} hideHeader>
        <div className="relative flex min-h-dvh w-full items-center justify-center px-4">
          <QuizAnimatedBackground />
          <div className="fixed top-4 right-4 z-50">
            <ThemeToggle />
          </div>
          <div className="relative z-10 flex w-full max-w-md flex-col items-center gap-6">
            <InstitutionLogo className="absolute bottom-full left-1/2 mb-6 h-20 w-auto max-w-[min(100%,20rem)] -translate-x-1/2 object-contain" />
            {needsName || isEditingName ? (
              <GlassCard live className="w-full max-w-md p-6">
                <StudentNameForm
                  embedded
                  mode={needsName ? 'join' : 'edit'}
                  initialName={studentName ?? ''}
                  onSubmit={handleNameSubmit}
                  onCancel={needsName ? undefined : () => setIsEditingName(false)}
                />
              </GlassCard>
            ) : (
              <QuizSessionCard
                title={classHeader.title}
                seminar={classHeader.subtitle}
                status="waiting"
                participantCount={Object.keys(participants).length}
                studentName={studentName}
                onEditName={() => setIsEditingName(true)}
              />
            )}
            {joinError ? (
              <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                {joinError}
              </p>
            ) : null}
          </div>
        </div>
      </Layout>
    );
  }

  if (!currentQuestion && !showSummary) {
    return (
      <Layout {...layoutProps}>
        <div className="quiz-card p-8 text-center">
          <p className="text-lg font-medium quiz-text-body">{t('student.noQuestionsTitle')}</p>
          <p className="mt-2 text-sm quiz-text-muted">
            {t('student.noQuestionsDescription')}{' '}
            <code className="quiz-inline-code">
              src/data/questions/{quizState.subjectId}/{quizState.seminarId}.json
            </code>
          </p>
        </div>
      </Layout>
    );
  }

  if (showSummary && studentId) {
    return (
      <Layout {...layoutProps} hideHeader>
        <div className="fixed top-4 right-4 z-50">
          <ThemeToggle />
        </div>
        <QuizSummary
          questions={questions}
          sessionResponses={sessionResponses}
          studentId={studentId}
          classTitle={classHeader.title}
          classSubtitle={classHeader.subtitle}
        />
      </Layout>
    );
  }

  if (hasFinishedQuiz && quizState.isSessionActive && !quizState.isTeacherLed) {
    return (
      <Layout {...layoutProps} hideHeader>
        <div className="relative flex min-h-dvh w-full items-center justify-center px-4">
          <QuizAnimatedBackground />
          <div className="fixed top-4 right-4 z-50">
            <ThemeToggle />
          </div>
          <div className="relative z-10 flex w-full max-w-md flex-col items-center gap-6">
            <InstitutionLogo className="absolute bottom-full left-1/2 mb-6 h-20 w-auto max-w-[min(100%,20rem)] -translate-x-1/2 object-contain" />
            <GlassCard live className="w-full max-w-md p-6 text-center">
              <h3 className="text-lg font-semibold quiz-heading">{t('student.finishedTitle')}</h3>
              <p className="mt-2 text-sm quiz-text-muted dark:text-neutral-300!">
                {t('student.finishedDescription')}
              </p>
            </GlassCard>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout {...layoutProps} compact>
      <QuestionCard
        markdown={currentQuestion.question}
        questionNumber={clampedIndex + 1}
        totalQuestions={questions.length}
        questionType={currentQuestion.type}
        classTitle={classHeader.title}
        classSubtitle={classHeader.subtitle}
        timer={
          timer.active ? (
            <QuestionTimer
              timeLimitSeconds={currentQuestion.timeLimitSeconds}
              remainingSeconds={timer.remainingSeconds}
              expired={timer.expired}
              active={timer.active}
            />
          ) : null
        }
      >
      <QuestionAnswer
        question={currentQuestion}
        response={response}
        textDraft={textDraft}
        selectedChoice={deferSubmit ? mcDraft : null}
        deferSubmit={deferSubmit}
        onSelectChoice={handleSelectChoice}
        onTextDraftChange={setTextDraft}
        onSubmitText={handleSubmitText}
        disabled={inputLocked}
        showFeedback={showFeedback}
        submitting={submitting}
      />
      </QuestionCard>

      {submitError ? (
        <p className="mt-4 text-sm text-rose-400">{submitError}</p>
      ) : null}

      {!quizState.isTeacherLed && !hasFinishedQuiz ? (
        <div className="mt-8 flex items-center justify-end gap-4">
          <span className="text-sm quiz-text-muted">
            {localIndex + 1} / {questions.length}
          </span>
          <GlassButton
            size="lg"
            material="tinted"
            className="bg-blue-600 text-white"
            onClick={() => {
              void handleAdvanceQuestion();
            }}
            disabled={!canAdvance}
          >
            {isLastQuestion ? t('common.finish') : t('common.next')}
          </GlassButton>
        </div>
      ) : null}
    </Layout>
  );
}
