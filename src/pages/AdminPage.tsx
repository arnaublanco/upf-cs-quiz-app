import { useState, useEffect, useRef, type ReactNode } from 'react';
import { InstitutionLogo } from '../components/InstitutionLogo';
import { Layout } from '../components/Layout';
import { GlassButton, GlassCard } from '../components/liquid-glass';
import { QuizAnimatedBackground } from '../components/QuizAnimatedBackground';
import { ThemeToggle } from '../components/ThemeToggle';
import { QuestionCard } from '../components/QuestionCard';
import { QuestionPreviewAnswers } from '../components/QuestionPreviewAnswers';
import { ResponseInsights } from '../components/ResponseInsights';
import { useAdminAuth } from '../hooks/useAdminAuth';
import { useQuizState } from '../hooks/useQuizState';
import { useQuestionResponses } from '../hooks/useQuestionResponses';
import { useSessionParticipants } from '../hooks/useSessionParticipants';
import { useSessionResponses } from '../hooks/useSessionResponses';
import { SubjectSeminarSelect } from '../components/SubjectSeminarSelect';
import { LanguageSelect } from '../components/LanguageSelect';
import { ParticipantList } from '../components/ParticipantList';
import { QuestionTimer } from '../components/QuestionTimer';
import { useQuizLocale } from '../hooks/useQuizLocale';
import { useQuestionTimer } from '../hooks/useQuestionTimer';
import {
  clearSessionParticipants,
  setCurrentQuestionIndex,
  startFreshSession,
  updateQuizState,
} from '../lib/quizState';
import { getAdminEmails } from '../lib/admin';
import { authService } from '../services';
import { haveAllParticipantsFinished } from '../lib/sessionProgress';
import { listParticipantNames } from '../lib/participants';
import { useQuestions } from '../hooks/useQuestions';
import { getClassHeader, getSubject } from '../lib/subjects';

function NoQuestionsMessage({
  subjectId,
  seminarId,
}: {
  subjectId: string;
  seminarId: string;
}) {
  const { t } = useQuizLocale();
  const path = `src/data/questions/${subjectId}/${seminarId}.json`;

  return (
    <div className="quiz-card p-6">
      <p className="font-medium quiz-text-body">{t('admin.noQuestionsTitle')}</p>
      <p className="mt-2 text-sm quiz-text-muted">
        {t('admin.noQuestionsDescription')}{' '}
        <code className="quiz-inline-code">{path}</code>
      </p>
    </div>
  );
}

function Toggle({
  label,
  description,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 quiz-card-muted px-4 py-3">
      <div>
        <p className="font-medium quiz-text-body">{label}</p>
        <p className="text-sm quiz-text-muted">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition ${
          checked ? 'bg-cyan-500' : 'quiz-toggle-off'
        } disabled:opacity-50`}
      >
        <span
          className={`absolute top-0.5 h-6 w-6 rounded-full bg-white transition ${
            checked ? 'left-5' : 'left-0.5'
          }`}
        />
      </button>
    </label>
  );
}

function AdminStage({
  connected,
  children,
}: {
  connected: boolean;
  children: ReactNode;
}) {
  return (
    <Layout connected={connected} title="" hideHeader>
      <div className="relative flex min-h-dvh w-full items-center justify-center px-4">
        <QuizAnimatedBackground />
        <div className="fixed top-4 right-4 z-50">
          <ThemeToggle />
        </div>
        <div className="relative z-10 w-full max-w-md">
          <InstitutionLogo className="absolute bottom-full left-1/2 mb-6 h-20 w-auto max-w-[min(100%,20rem)] -translate-x-1/2 object-contain" />
          {children}
        </div>
      </div>
    </Layout>
  );
}

function AdminSignInGate({
  onSignIn,
  error,
  loading,
  missingConfig,
}: {
  onSignIn: () => Promise<void>;
  error: string | null;
  loading: boolean;
  missingConfig: boolean;
}) {
  const { t } = useQuizLocale();

  return (
    <GlassCard live className="w-full max-w-md p-6">
      <h3 className="text-lg font-semibold quiz-heading">{t('admin.instructorAccess')}</h3>
      <p className="mt-2 text-sm quiz-text-muted">{t('admin.signInDescription')}</p>
      <div className="mt-6 space-y-4">
        {missingConfig ? (
          <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
            {t('admin.missingAdminEmails')}
          </p>
        ) : (
          <GlassButton
            size="lg"
            material="tinted"
            className="w-full bg-blue-600 text-white"
            disabled={loading}
            icon={<span className="text-base font-semibold text-white">G</span>}
            iconPosition="start"
            onClick={() => {
              void onSignIn();
            }}
          >
            {loading ? t('admin.loggingIn') : t('admin.signInWithGoogle')}
          </GlassButton>
        )}
        {error ? <p className="text-sm text-rose-400">{error}</p> : null}
      </div>
    </GlassCard>
  );
}

function AdminAccessDenied({
  email,
  onSignOut,
}: {
  email: string;
  onSignOut: () => Promise<void>;
}) {
  const { t } = useQuizLocale();
  const [loading, setLoading] = useState(false);

  return (
    <GlassCard live className="w-full max-w-md p-6">
      <h3 className="text-lg font-semibold quiz-heading">{t('admin.instructorAccess')}</h3>
      <p className="mt-2 text-sm quiz-text-muted">{t('admin.accessDenied')}</p>
      <p className="mt-4 text-sm quiz-text-body">{email}</p>
      <GlassButton
        size="lg"
        material="tinted"
        className="mt-6 bg-blue-600 text-white"
        disabled={loading}
        onClick={() => {
          setLoading(true);
          void onSignOut().finally(() => setLoading(false));
        }}
      >
        {t('admin.signOut')}
      </GlassButton>
    </GlassCard>
  );
}

export function AdminPage() {
  const { user, loading: authLoading, error: authError, setError, isAdmin } = useAdminAuth();
  const { quizState, connected } = useQuizState();
  const { t } = useQuizLocale();
  const questions = useQuestions(quizState.subjectId, quizState.seminarId);
  const [actionError, setActionError] = useState<string | null>(null);
  const [signInLoading, setSignInLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const autoEndingRef = useRef(false);
  const missingAdminConfig = getAdminEmails().length === 0;

  const questionIndex =
    questions.length === 0
      ? 0
      : Math.min(Math.max(quizState.currentQuestionIndex, 0), questions.length - 1);
  const responses = useQuestionResponses(
    quizState.academicYear,
    quizState.subjectId,
    quizState.seminarId,
    questionIndex,
  );
  const currentQuestion = questions[questionIndex];
  const adminTimer = useQuestionTimer(
    currentQuestion?.timeLimitSeconds ?? 0,
    quizState.currentQuestionStartedAt,
    quizState.isSessionActive && quizState.isTeacherLed,
  );
  const participants = useSessionParticipants(
    quizState.academicYear,
    quizState.subjectId,
    quizState.seminarId,
  );
  const sessionResponses = useSessionResponses(
    quizState.academicYear,
    quizState.subjectId,
    quizState.seminarId,
    quizState.isSessionActive,
  );

  const participantCount = listParticipantNames(participants).length;

  useEffect(() => {
    if (!quizState.isSessionActive) {
      autoEndingRef.current = false;
      return;
    }

    if (!isAdmin || questions.length === 0 || autoEndingRef.current) {
      return;
    }

    if (
      !haveAllParticipantsFinished(participants, questions.length, sessionResponses)
    ) {
      return;
    }

    autoEndingRef.current = true;
    updateQuizState({ isSessionActive: false }).catch((err: unknown) => {
      autoEndingRef.current = false;
      setActionError(err instanceof Error ? err.message : t('admin.autoEndFailed'));
    });
  }, [
    isAdmin,
    quizState.isSessionActive,
    participants,
    sessionResponses,
    questions.length,
  ]);

  async function runAction(action: () => Promise<void>) {
    setActionError(null);
    setBusy(true);
    try {
      await action();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : t('admin.actionFailed'));
    } finally {
      setBusy(false);
    }
  }

  const classHeader = getClassHeader(quizState.subjectId, quizState.seminarId, quizState.locale);

  if (authLoading) {
    return (
      <AdminStage connected={false}>
        <GlassCard live className="w-full max-w-md p-6">
          <p className="text-sm quiz-text-muted">{t('common.signingIn')}</p>
        </GlassCard>
      </AdminStage>
    );
  }

  if (authError) {
    return (
      <AdminStage connected={false}>
        <GlassCard live className="w-full max-w-md p-6">
          <p className="text-sm text-rose-300">{authError}</p>
        </GlassCard>
      </AdminStage>
    );
  }

  if (!user) {
    return (
      <AdminStage connected={connected}>
        <AdminSignInGate
          missingConfig={missingAdminConfig}
          loading={signInLoading}
          error={authError}
          onSignIn={async () => {
            setError(null);
            setSignInLoading(true);
            try {
              await authService.signIn({ provider: 'google' });
            } catch (err: unknown) {
              setError(err instanceof Error ? err.message : t('admin.signInFailed'));
            } finally {
              setSignInLoading(false);
            }
          }}
        />
      </AdminStage>
    );
  }

  if (!isAdmin) {
    return (
      <AdminStage connected={connected}>
        <AdminAccessDenied
          email={user.email ?? user.id}
          onSignOut={() => authService.signOut()}
        />
      </AdminStage>
    );
  }

  return (
    <Layout
      connected={connected}
      title={classHeader.title}
      subtitle={classHeader.subtitle}
      onAdminExit={() => {
        if (!window.confirm(t('admin.exitConfirm'))) {
          return;
        }
        void runAction(() => authService.signOut());
      }}
      adminExitDisabled={busy}
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-4">
          <div className="quiz-card p-6">
            <h2 className="text-lg font-semibold quiz-heading">{t('admin.class')}</h2>
            <p className="mt-1 text-sm quiz-text-muted">{t('admin.classDescription')}</p>
            <div className="mt-4 space-y-4">
              <LanguageSelect
                value={quizState.locale}
                disabled={busy}
                onChange={(locale) => {
                  void runAction(() => updateQuizState({ locale }));
                }}
              />
              <SubjectSeminarSelect
                subjectId={quizState.subjectId}
                seminarId={quizState.seminarId}
                disabled={busy || quizState.isSessionActive}
                onSubjectChange={(subjectId) => {
                  const seminars = getSubject(subjectId)?.seminars ?? [];
                  void runAction(() =>
                    updateQuizState({
                      subjectId,
                      seminarId: seminars[0]?.id ?? quizState.seminarId,
                    }),
                  );
                }}
                onSeminarChange={(seminarId) => {
                  void runAction(() => updateQuizState({ seminarId }));
                }}
              />
            </div>
          </div>

          <div className="quiz-card p-6">
            <h2 className="text-lg font-semibold quiz-heading">{t('admin.sessionControls')}</h2>
            <div className="mt-4 space-y-3">
              <Toggle
                label={t('admin.teacherLedLabel')}
                description={t('admin.teacherLedDescription')}
                checked={quizState.isTeacherLed}
                disabled={busy || !quizState.isSessionActive}
                onChange={(value) => runAction(() => updateQuizState({ isTeacherLed: value }))}
              />
              <Toggle
                label={t('admin.showResultsLabel')}
                description={t('admin.showResultsDescription')}
                checked={quizState.showResults}
                disabled={busy || !quizState.isSessionActive || !quizState.isTeacherLed}
                onChange={(value) => runAction(() => updateQuizState({ showResults: value }))}
              />
              <div className="quiz-card-muted px-4 py-4">
                {quizState.isSessionActive ? (
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-medium text-emerald-600 dark:text-emerald-400">
                          {t('admin.quizInProgress')}
                        </p>
                        <p className="text-sm quiz-text-muted">{t('admin.quizInProgressDescription')}</p>
                        <p className="mt-2 text-sm font-medium quiz-accent-strong">
                          {t('admin.studentsJoined', {
                            count: participantCount,
                            students:
                              participantCount === 1 ? t('common.student') : t('common.students'),
                          })}
                        </p>
                      </div>
                      <GlassButton
                        size="lg"
                        material="tinted"
                        className="bg-blue-600 text-white"
                        disabled={busy}
                        onClick={() => runAction(() => updateQuizState({ isSessionActive: false }))}
                      >
                        {t('admin.endQuiz')}
                      </GlassButton>
                    </div>
                    <ParticipantList
                      participants={participants}
                      emptyMessage={t('admin.noParticipantsYet')}
                    />
                  </div>
                ) : (
                  <div>
                    <p className="mb-1 text-sm quiz-text-muted">{t('admin.waitingToStart')}</p>
                    <div className="mb-3 flex flex-wrap items-center gap-3">
                      <p className="text-sm font-medium quiz-accent-strong">
                        {t('admin.studentsWaiting', {
                          count: participantCount,
                          students:
                            participantCount === 1 ? t('common.student') : t('common.students'),
                        })}
                      </p>
                      {participantCount > 0 ? (
                        <GlassButton
                          size="md"
                          material="tinted"
                          className="bg-blue-600 text-white"
                          disabled={busy}
                          onClick={() => {
                            if (!window.confirm(t('admin.clearWaitingListConfirm'))) {
                              return;
                            }
                            void runAction(() =>
                              clearSessionParticipants(
                                quizState.academicYear,
                                quizState.subjectId,
                                quizState.seminarId,
                              ),
                            );
                          }}
                        >
                          {t('admin.clearWaitingList')}
                        </GlassButton>
                      ) : null}
                    </div>
                    <ParticipantList
                      participants={participants}
                      emptyMessage={t('admin.noParticipantsYet')}
                    />
                    <GlassButton
                      size="lg"
                      material="tinted"
                      className="mt-4 bg-blue-600 text-white"
                      disabled={busy || questions.length === 0}
                      onClick={() => {
                        if (!window.confirm(t('admin.startQuizConfirm'))) {
                          return;
                        }
                        void runAction(() =>
                          startFreshSession(
                            quizState.academicYear,
                            quizState.subjectId,
                            quizState.seminarId,
                          ),
                        );
                      }}
                    >
                      {t('admin.startQuiz')}
                    </GlassButton>
                  </div>
                )}
              </div>
            </div>

            {actionError ? <p className="mt-4 text-sm text-rose-400">{actionError}</p> : null}
          </div>
        </section>

        <section className="space-y-6">
          {currentQuestion ? (
            <>
              <ResponseInsights
                question={currentQuestion}
                responses={responses}
                showCorrectHighlight={quizState.showResults}
              />

              <div className="quiz-card p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium quiz-text-muted">{t('admin.questionPreview')}</p>
                  <p className="text-sm quiz-text-muted">
                    {t('common.questionSlash', {
                      current: questionIndex + 1,
                      total: questions.length,
                    })}
                  </p>
                </div>
                {quizState.isSessionActive && quizState.isTeacherLed && currentQuestion ? (
                  <QuestionTimer
                    timeLimitSeconds={currentQuestion.timeLimitSeconds}
                    remainingSeconds={adminTimer.remainingSeconds}
                    expired={adminTimer.expired}
                    active={adminTimer.active}
                  />
                ) : null}
                <QuestionCard
                  markdown={currentQuestion.question}
                  questionNumber={questionIndex + 1}
                  totalQuestions={questions.length}
                  questionType={currentQuestion.type}
                />
                <QuestionPreviewAnswers question={currentQuestion} />
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <GlassButton
                    size="lg"
                    material="tinted"
                    className="bg-blue-600 text-white"
                    disabled={busy || questions.length === 0 || questionIndex === 0}
                    onClick={() =>
                      runAction(() => setCurrentQuestionIndex(Math.max(0, questionIndex - 1)))
                    }
                  >
                    {t('common.previous')}
                  </GlassButton>
                  <GlassButton
                    size="lg"
                    material="tinted"
                    className="bg-blue-600 text-white"
                    disabled={
                      busy || questions.length === 0 || questionIndex >= questions.length - 1
                    }
                    onClick={() =>
                      runAction(() =>
                        setCurrentQuestionIndex(
                          Math.min(questions.length - 1, questionIndex + 1),
                        ),
                      )
                    }
                  >
                    {t('common.next')}
                  </GlassButton>
                </div>
              </div>
            </>
          ) : (
            <NoQuestionsMessage
              subjectId={quizState.subjectId}
              seminarId={quizState.seminarId}
            />
          )}
        </section>
      </div>
    </Layout>
  );
}
