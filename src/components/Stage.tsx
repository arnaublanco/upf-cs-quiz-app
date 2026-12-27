import type { ReactNode } from 'react';
import type { SessionParticipants } from '../lib/quizState';
import { InstitutionLogo } from './InstitutionLogo';
import { QuizAnimatedBackground } from './QuizAnimatedBackground';

/** Full-screen page with the logo and a centred card over floating participant balloons. */
export function Stage({
  children,
  participants,
}: {
  children: ReactNode;
  participants?: SessionParticipants;
}) {
  return (
    <div className="quiz-page">
      <div className="relative flex min-h-dvh w-full items-center justify-center px-4">
        <QuizAnimatedBackground participants={participants} />
        <div className="relative z-10 flex w-full max-w-md flex-col items-center gap-6">
          <InstitutionLogo className="absolute bottom-full left-1/2 mb-6 h-20 w-auto max-w-[min(100%,20rem)] -translate-x-1/2 object-contain" />
          {children}
        </div>
      </div>
    </div>
  );
}
