import { useState, useEffect, useRef, type ReactNode } from 'react';
import { InstitutionLogo } from '../components/InstitutionLogo';
import { Layout } from '../components/Layout';
import { GlassButton, GlassCard, GlassTabs } from '../components/liquid-glass';
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from '../components/liquid-glass/glass-dialog';
import { GlassToaster, toast } from '../components/liquid-glass/glass-toast';
import { Switch } from '../components/liquid-glass/controls/Switch';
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
import { getSeminarName, getSubject, getSubjectName } from '../lib/subjects';
import type { QuestionType } from '../types/quiz';

type AdminPanel = 'question' | 'session' | 'class';
type PendingConfirm = 'start' | 'end' | 'clear' | 'exit';

function useNarrow() {
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 1023px)').matches);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 1023px)');
    const apply = () => setNarrow(query.matches);
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, []);

  return narrow;
}

function questionTypeKey(type: QuestionType) {
  if (type === 'multiple-choice') return 'questionType.multipleChoice';
  if (type === 'fill-in-the-blank') return 'questionType.fillInTheBlank';
  return 'questionType.codeOutput';
}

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
    <div className="rounded-[28px] border border-neutral-950/15 p-6 dark:border-white/20">
      <p className="font-medium quiz-text-body">{t('admin.noQuestionsTitle')}</p>
      <p className="mt-2 text-sm quiz-text-muted">
        {t('admin.noQuestionsDescription')}{' '}
        <code className="quiz-inline-code">{path}</code>
      </p>
    </div>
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
  const [signInLoading, setSignInLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState<PendingConfirm | null>(null);
  const [panel, setPanel] = useState<AdminPanel>('question');
  const narrow = useNarrow();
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
      toast.error(err instanceof Error ? err.message : t('admin.autoEndFailed'));
    });
  }, [
    isAdmin,
    quizState.isSessionActive,
    participants,
    sessionResponses,
    questions.length,
  ]);

  async function runAction(action: () => Promise<void>) {
    setBusy(true);
    try {
      await action();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : t('admin.actionFailed'));
    } finally {
      setBusy(false);
    }
  }

  function runConfirmed() {
    const kind = confirm;
    if (kind === 'start') {
      void runAction(() =>
        startFreshSession(quizState.academicYear, quizState.subjectId, quizState.seminarId),
      );
    } else if (kind === 'end') {
      void runAction(() => updateQuizState({ isSessionActive: false }));
    } else if (kind === 'clear') {
      void runAction(() =>
        clearSessionParticipants(quizState.academicYear, quizState.subjectId, quizState.seminarId),
      );
    } else if (kind === 'exit') {
      void runAction(() => authService.signOut());
    }
  }

  const confirmCopy: Record<PendingConfirm, { title: string; body: string; action: string }> = {
    start: { title: t('admin.startQuiz'), body: t('admin.startQuizConfirm'), action: t('admin.startQuiz') },
    end: { title: t('admin.endQuiz'), body: t('admin.endQuizConfirm'), action: t('admin.endQuiz') },
    clear: {
      title: t('admin.clearWaitingList'),
      body: t('admin.clearWaitingListConfirm'),
      action: t('admin.clearWaitingList'),
    },
    exit: { title: t('common.exit'), body: t('admin.exitConfirm'), action: t('common.exit') },
  };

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

  const showQuestion = !narrow || panel === 'question';
  const showSession = !narrow || panel === 'session';
  const showClass = !narrow || panel === 'class';
  const classSummary = `${getSubjectName(quizState.subjectId, quizState.locale)} · ${getSeminarName(quizState.subjectId, quizState.seminarId, quizState.locale)}`;
  const pending = confirm ? confirmCopy[confirm] : null;

  return (
    <Layout
      compact
      connected={connected}
      title=""
      onAdminExit={() => setConfirm('exit')}
      adminExitDisabled={busy}
    >
      <GlassToaster
        gather={false}
        labels={{ less: t('admin.showLess'), clear: t('admin.clearNotices') }}
      />
      {narrow ? (
        <GlassTabs
          aria-label={t('admin.sections')}
          className="mb-4"
          value={panel}
          onValueChange={setPanel}
          options={[
            { value: 'question', label: t('common.question') },
            { value: 'session', label: t('admin.session') },
            { value: 'class', label: t('admin.class') },
          ]}
        />
      ) : null}
      {showClass ? (
        <div className="relative mb-6 w-full rounded-[28px] border border-neutral-950/15 p-6 dark:border-white/20">
            <p className="text-sm font-medium">{classSummary}</p>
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
      ) : null}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(16rem,0.85fr)]">
        {showQuestion ? (
          <div className="space-y-6">
            {currentQuestion ? (
              <div className="rounded-[28px] border border-neutral-950/15 p-4 dark:border-white/20">
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-medium quiz-text-muted">{t('admin.questionPreview')}</p>
                  <p className="text-sm quiz-text-muted">
                    {t('common.questionOf', {
                      current: questionIndex + 1,
                      total: questions.length,
                    })}
                    {' · '}
                    {t(questionTypeKey(currentQuestion.type))}
                  </p>
                </div>
                {quizState.isSessionActive && quizState.isTeacherLed ? (
                  <div className="mb-4">
                    <QuestionTimer
                      timeLimitSeconds={currentQuestion.timeLimitSeconds}
                      remainingSeconds={adminTimer.remainingSeconds}
                      expired={adminTimer.expired}
                      active={adminTimer.active}
                    />
                  </div>
                ) : null}
                <QuestionCard
                  embedded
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
                    className="bg-orange-600 text-white"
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
                    className="bg-emerald-600 text-white"
                    disabled={busy || questions.length === 0 || questionIndex >= questions.length - 1}
                    onClick={() =>
                      runAction(() =>
                        setCurrentQuestionIndex(Math.min(questions.length - 1, questionIndex + 1)),
                      )
                    }
                  >
                    {t('common.next')}
                  </GlassButton>
                </div>
              </div>
            ) : (
              <NoQuestionsMessage subjectId={quizState.subjectId} seminarId={quizState.seminarId} />
            )}
            {currentQuestion && quizState.isSessionActive ? (
              <ResponseInsights
                question={currentQuestion}
                responses={responses}
                showCorrectHighlight={quizState.showResults}
              />
            ) : null}
          </div>
        ) : null}

        {showSession ? (
            <div className="rounded-[28px] border border-neutral-950/15 p-6 dark:border-white/20">
                <h2 className="text-lg font-semibold quiz-heading">{t('admin.session')}</h2>
                <div className="mt-4 space-y-4">
                  <div className="[&>div]:flex [&>div]:w-full [&>div]:items-start [&>div]:justify-between [&>div]:gap-4 [&_label]:min-w-0 [&_label]:flex-1">
                    <Switch
                      labelSide="left"
                      label={t('admin.teacherLedLabel')}
                      description={t('admin.teacherLedDescription')}
                      checked={quizState.isTeacherLed}
                      disabled={busy || !quizState.isSessionActive}
                      onChange={(value) => {
                        void runAction(() => updateQuizState({ isTeacherLed: value }));
                      }}
                    />
                  </div>
                  <div className="[&>div]:flex [&>div]:w-full [&>div]:items-start [&>div]:justify-between [&>div]:gap-4 [&_label]:min-w-0 [&_label]:flex-1">
                    <Switch
                      labelSide="left"
                      label={t('admin.showResultsLabel')}
                      description={t('admin.showResultsDescription')}
                      checked={quizState.showResults}
                      disabled={busy || !quizState.isSessionActive || !quizState.isTeacherLed}
                      onChange={(value) => {
                        void runAction(() => updateQuizState({ showResults: value }));
                      }}
                    />
                  </div>
                  <div className="rounded-[28px] border border-neutral-950/15 px-4 py-4 dark:border-white/20">
                    {quizState.isSessionActive ? (
                      <div>
                        <p className="font-medium text-emerald-600 dark:text-emerald-400">
                          {t('admin.quizInProgress')}
                        </p>
                        <p className="text-sm quiz-text-muted">{t('admin.quizInProgressDescription')}</p>
                        <p className="mt-2 text-sm font-medium quiz-accent-strong">
                          {t('admin.studentsJoined', {
                            count: participantCount,
                            students: participantCount === 1 ? t('common.student') : t('common.students'),
                          })}
                        </p>
                        <GlassButton
                          size="lg"
                          material="tinted"
                          className="mt-4 bg-blue-600 text-white"
                          disabled={busy}
                          onClick={() => setConfirm('end')}
                        >
                          {t('admin.endQuiz')}
                        </GlassButton>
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
                              students: participantCount === 1 ? t('common.student') : t('common.students'),
                            })}
                          </p>
                          {participantCount > 0 ? (
                            <GlassButton
                              size="md"
                              material="tinted"
                              className="bg-blue-600 text-white"
                              disabled={busy}
                              onClick={() => setConfirm('clear')}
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
                          onClick={() => setConfirm('start')}
                        >
                          {t('admin.startQuiz')}
                        </GlassButton>
                      </div>
                    )}
                  </div>
                </div>
            </div>
        ) : null}
      </div>

      {pending ? (
        <GlassDialog
          alert
          open
          onOpenChange={(open) => {
            if (!open) setConfirm(null);
          }}
        >
          <GlassDialogContent>
            <GlassDialogTitle>{pending.title}</GlassDialogTitle>
            <GlassDialogDescription>{pending.body}</GlassDialogDescription>
            <GlassDialogFooter>
              <GlassDialogClose>{t('common.cancel')}</GlassDialogClose>
              <GlassDialogClose variant="solid" onClick={runConfirmed}>
                {pending.action}
              </GlassDialogClose>
            </GlassDialogFooter>
          </GlassDialogContent>
        </GlassDialog>
      ) : null}
    </Layout>
  );
}
