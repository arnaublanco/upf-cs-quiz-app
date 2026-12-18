import { type CSSProperties } from 'react';

// Quiz-themed colors for the animated background
const quizColors = ['#0a84ff', '#ff6b3d', '#30d158', '#ff375f', '#ffd60a', '#bf5af2'];

interface AnimatedBackgroundRowProps {
  shift: number;
  seconds: number;
  reverse?: boolean;
}

function AnimatedBackgroundRow({ shift, seconds, reverse = false }: AnimatedBackgroundRowProps) {
  const pills = [...quizColors, ...quizColors].map((_, i) => quizColors[(i + shift) % quizColors.length]);

  return (
    <div
      data-glass-marquee
      className="flex w-max"
      style={
        {
          '--glass-marquee-duration': `${seconds}s`,
          animationDirection: reverse ? 'reverse' : undefined,
        } as CSSProperties
      }
    >
      {[0, 1].map((half) => (
        <div key={half} className="flex gap-3 pr-3">
          {pills.map((colour, i) => (
            <span
              key={i}
              className="h-12 w-24 shrink-0 rounded-full"
              style={{ background: colour }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

// SVG mask for fading edges
const FADE = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 1" preserveAspectRatio="none"><linearGradient id="f"><stop offset="0" stop-opacity="0"/><stop offset=".1"/><stop offset=".9"/><stop offset="1" stop-opacity="0"/></linearGradient><rect width="100" height="1" fill="url(#f)"/></svg>',
)}")`

const fade: CSSProperties = {
  maskImage: FADE,
  WebkitMaskImage: FADE,
  maskSize: '100% 100%',
  WebkitMaskSize: '100% 100%',
  maskRepeat: 'no-repeat',
  WebkitMaskRepeat: 'no-repeat',
};

export function QuizAnimatedBackground() {
  return (
    <div
      aria-hidden
      className="absolute inset-0 flex flex-col justify-center gap-3 overflow-hidden pointer-events-none"
      style={fade}
    >
      <AnimatedBackgroundRow shift={0} seconds={40} />
      <AnimatedBackgroundRow shift={3} seconds={48} reverse />
    </div>
  );
}
