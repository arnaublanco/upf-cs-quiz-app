import { useEffect, useState } from 'react';
import { onValue, ref, type DataSnapshot } from 'firebase/database';
import { Layout } from '../components/Layout';
import { GlassCard } from '../components/liquid-glass';
import { QuestionCard } from '../components/QuestionCard';
import { QuestionAnswer } from '../components/QuestionAnswer';
import { QuizSummary } from '../components/QuizSummary';
import { StudentNameForm } from '../components/StudentNameForm';
import { QuizSessionCard } from '../components/QuizSessionCard';
import { Stage } from '../components/Stage';
import { QuestionTimer } from '../components/QuestionTimer';
import { useJoinSession } from '../hooks/useJoinSession';
import { useAuth } from '../hooks/useAuth';
import { useQuizState } from '../hooks/useQuizState';
import { useQuizLocale } from '../hooks/useQuizLocale';
import { useQuestions } from '../hooks/useQuestions';
import { useQuestionTimer } from '../hooks/useQuestionTimer';
import { useSessionResponses } from '../hooks/useSessionResponses';
import { useSessionParticipants } from '../hooks/useSessionParticipants';
import { responsesService } from '../services';
import { parseStudentResponse } from '../lib/answers';
import { getClassHeader } from '../lib/subjects';
import { database } from '../lib/firebase';
import { responsePath } from '../lib/quizState';
import type { StudentResponse } from '../types/quiz';

const ADVANCE_DELAY_MS = 2000;

export function StudentPage() {
  const { studentId, loading: authLoading, error: authError } = useAuth();
  const { quizState } = useQuizState();
  const { t } = useQuizLocale();
  const questions = useQuestions(quizState.subjectId, quizState.seminarId);
  const participants = useSessionParticipants(
    quizState.academicYear,
    quizState.subjectId,
    quizState.seminarId,
  );
  const [localIndex, setLocalIndex] = useState(0);
  const [response, setResponse] = useState<StudentResponse | null>(null);
  const [textDraft, setTextDraft] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sessionWasActive, setSessionWasActive] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [localQuestionStartedAt, setLocalQuestionStartedAt] = useState(0);
  const [hasFinishedQuiz, setHasFinishedQuiz] = useState(false);

  const classHeader = getClassHeader(quizState.subjectId, quizState.seminarId, quizState.locale);

  const selfPaced = quizState.isSessionActive && !quizState.isTeacherLed;
  const activeIndex = quizState.isTeacherLed
    ? quizState.currentQuestionIndex
    : localIndex;

  const clampedIndex =
    questions.length === 0 ? 0 : Math.min(Math.max(activeIndex, 0), questions.length - 1);
  const currentQuestion = questions[clampedIndex];
  const isLastQuestion = questions.length > 0 && clampedIndex === questions.length - 1;

  const hasAnswered = response !== null;
  const showFeedback = quizState.showResults && hasAnswered;

  const timerStartedAt = quizState.isTeacherLed
    ? quizState.currentQuestionStartedAt
    : localQuestionStartedAt;

  // The countdown disappears once the last question is answered.
  const timer = useQuestionTimer(
    currentQuestion?.timeLimitSeconds ?? 0,
    timerStartedAt,
    quizState.isSessionActive && !(isLastQuestion && hasAnswered),
  );

  const inputLocked =
    submitting ||
    timer.expired ||
    (hasAnswered && !(quizState.isTeacherLed && quizState.showResults));

  useEffect(() => {
    if (quizState.isSessionActive) {
      setSessionWasActive(true);
      setLocalIndex(0);
      setHasFinishedQuiz(false);
    }
  }, [quizState.isSessionActive]);

  // 0 keeps the countdown off until the student is working at their own pace.
  useEffect(() => {
    setLocalQuestionStartedAt(selfPaced ? Date.now() : 0);
  }, [selfPaced]);

  // Self-paced: move on shortly after an answer, or right away when time runs out.
  useEffect(() => {
    if (!selfPaced || submitting || !currentQuestion) {
      return;
    }

    function goToNextQuestion() {
      if (isLastQuestion) {
        setHasFinishedQuiz(true);
        return;
      }
      setLocalIndex(clampedIndex + 1);
      setLocalQuestionStartedAt(Date.now());
    }

    if (hasAnswered) {
      const timeout = window.setTimeout(goToNextQuestion, ADVANCE_DELAY_MS);
      return () => window.clearTimeout(timeout);
    }

    if (timer.expired) {
      goToNextQuestion();
    }
  }, [selfPaced, submitting, currentQuestion, isLastQuestion, clampedIndex, hasAnswered, timer.expired]);

  const sessionResponsesEnabled =
    Boolean(studentId) && (quizState.isSessionActive || sessionWasActive);
  const sessionResponses = useSessionResponses(
    quizState.academicYear,
    quizState.subjectId,
    quizState.seminarId,
    sessionResponsesEnabled,
  );

  const hasParticipated =
    studentId !== null &&
    Object.values(sessionResponses).some((questionResponses) => studentId in questionResponses);

  const showSummary =
    !quizState.isSessionActive && (sessionWasActive || hasParticipated);

  const { studentName, saveName, joinError } = useJoinSession(studentId, quizState, !showSummary);

  useEffect(() => {
    // Clear the previous question's answer before listening to this one.
    setResponse(null);
    setTextDraft('');
    if (!studentId || !quizState.isSessionActive) {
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

  async function submitAnswer(answer: StudentResponse) {
    if (!studentId || !quizState.isSessionActive || submitting || hasAnswered) {
      return;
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
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : t('student.submitFailed'));
    } finally {
      setSubmitting(false);
    }
  }

  if (authLoading) {
    return (
      <Stage>
        <GlassCard live className="w-full max-w-md p-6">
          <div className="flex items-center justify-center py-4" aria-label={t('common.signingInAnonymous')}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="size-6 animate-spin text-cyan-600"
              aria-hidden
            >
              <path d="M21 12a9 9 0 1 1-6.2-8.56" />
            </svg>
          </div>
        </GlassCard>
      </Stage>
    );
  }

  if (authError) {
    return (
      <Stage>
        <GlassCard live className="w-full max-w-md p-6">
          <p className="text-sm text-rose-600">{authError}</p>
        </GlassCard>
      </Stage>
    );
  }

  const needsName = Boolean(studentId) && !studentName;

  if (needsName || (!quizState.isSessionActive && !showSummary)) {
    return (
      <Stage>
        {needsName || isEditingName ? (
          <GlassCard live className="w-full max-w-md p-6">
            <StudentNameForm
              initialName={studentName ?? ''}
              onSubmit={(name) => {
                saveName(name);
                setIsEditingName(false);
              }}
              onCancel={needsName ? undefined : () => setIsEditingName(false)}
            />
          </GlassCard>
        ) : (
          <QuizSessionCard
            title={classHeader.title}
            seminar={classHeader.subtitle}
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
      </Stage>
    );
  }

  if (!currentQuestion && !showSummary) {
    return (
      <Stage>
        <GlassCard live className="w-full max-w-md p-6 text-center">
          <h3 className="text-lg font-semibold quiz-heading">{t('student.noQuestionsTitle')}</h3>
          <p className="mt-2 text-sm quiz-text-muted">
            {t('student.noQuestionsDescription')}{' '}
            <code className="quiz-inline-code">
              src/data/questions/{quizState.subjectId}/{quizState.seminarId}.json
            </code>
          </p>
        </GlassCard>
      </Stage>
    );
  }

  if (showSummary && studentId) {
    return (
      <QuizSummary
        questions={questions}
        sessionResponses={sessionResponses}
        studentId={studentId}
        classTitle={classHeader.title}
        classSubtitle={classHeader.subtitle}
      />
    );
  }

  if (hasFinishedQuiz && selfPaced) {
    return (
      <Stage>
        <GlassCard live className="w-full max-w-md p-6 text-center">
          <h3 className="text-lg font-semibold quiz-heading">{t('student.finishedTitle')}</h3>
          <p className="mt-2 text-sm quiz-text-muted">
            {t('student.finishedDescription')}
          </p>
        </GlassCard>
      </Stage>
    );
  }

  return (
    <Layout>
      <QuestionCard
        question={currentQuestion}
        questionNumber={clampedIndex + 1}
        totalQuestions={questions.length}
        classTitle={classHeader.title}
        classSubtitle={classHeader.subtitle}
        timer={
          timer.active ? (
            <QuestionTimer
              remainingSeconds={timer.remainingSeconds}
              expired={timer.expired}
              progress={timer.progress}
            />
          ) : null
        }
      >
        <QuestionAnswer
          key={currentQuestion.id}
          question={currentQuestion}
          response={response}
          textDraft={textDraft}
          onSelectChoice={submitAnswer}
          onTextDraftChange={setTextDraft}
          onSubmitText={submitAnswer}
          disabled={inputLocked}
          showFeedback={showFeedback}
          submitting={submitting}
        />
      </QuestionCard>

      {submitError ? (
        <p className="mt-4 text-sm text-rose-400">{submitError}</p>
      ) : null}
    </Layout>
  );
}
