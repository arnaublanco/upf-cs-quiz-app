import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { listParticipantEntries } from '../lib/participants';
import type { SessionParticipants } from '../lib/quizState';

const BUBBLE_STYLES = [
  { pill: 'bg-sky-100/85 text-sky-700 border-sky-200/80', spark: 'bg-sky-400' },
  { pill: 'bg-cyan-100/85 text-cyan-700 border-cyan-200/80', spark: 'bg-cyan-400' },
  { pill: 'bg-emerald-100/85 text-emerald-700 border-emerald-200/80', spark: 'bg-emerald-400' },
  { pill: 'bg-violet-100/85 text-violet-700 border-violet-200/80', spark: 'bg-violet-400' },
  { pill: 'bg-rose-100/85 text-rose-700 border-rose-200/80', spark: 'bg-rose-400' },
  { pill: 'bg-amber-100/85 text-amber-700 border-amber-200/80', spark: 'bg-amber-400' },
] as const;

const SPARK_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

interface PopBurst {
  id: number;
  x: number;
  y: number;
  spark: string;
}

const MAX_BUBBLES = 35;
const MAX_SPEED = 170;
const MIN_SPEED = 28;
const WALL_RESTITUTION = 0.9;
const BUBBLE_RESTITUTION = 1;
const CHARGE_FORCE = 60; // px/s² between nearby bubbles
const CHARGE_RANGE = 430; // px; beyond this, bubbles ignore each other

interface BubbleBody {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  r: number;
  charge: 1 | -1;
  wobble: number;
  popProgress: number | null;
  respawnIn: number;
}

function hashId(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i += 1) {
    h = (h * 31 + id.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

interface QuizAnimatedBackgroundProps {
  participants?: SessionParticipants;
}

export function QuizAnimatedBackground({ participants }: QuizAnimatedBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const elementsRef = useRef(new Map<string, HTMLDivElement>());
  const bodiesRef = useRef(new Map<string, BubbleBody>());
  const nextBurstIdRef = useRef(0);
  const [bursts, setBursts] = useState<PopBurst[]>([]);

  function popBubble(studentId: string) {
    const body = bodiesRef.current.get(studentId);
    if (!body || body.popProgress !== null || body.respawnIn > 0) {
      return;
    }

    body.popProgress = 0;
    const style = BUBBLE_STYLES[hashId(studentId) % BUBBLE_STYLES.length];
    const burstId = (nextBurstIdRef.current += 1);
    setBursts((prev) => [...prev, { id: burstId, x: body.x, y: body.y, spark: style.spark }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((item) => item.id !== burstId));
    }, 360);
  }

  const entries = useMemo(
    () => (participants ? listParticipantEntries(participants).slice(0, MAX_BUBBLES) : []),
    [participants],
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container || entries.length === 0) {
      bodiesRef.current.clear();
      return;
    }

    const activeIds = new Set(entries.map((entry) => entry.studentId));
    for (const id of bodiesRef.current.keys()) {
      if (!activeIds.has(id)) {
        bodiesRef.current.delete(id);
      }
    }

    const { width, height } = container.getBoundingClientRect();

    for (const { studentId } of entries) {
      const el = elementsRef.current.get(studentId);
      const w = el?.offsetWidth || 96;
      const h = el?.offsetHeight || 38;
      const r = (w + h) / 4;
      const existing = bodiesRef.current.get(studentId);

      if (existing) {
        existing.w = w;
        existing.h = h;
        existing.r = r;
      } else {
        const hash = hashId(studentId);
        const angle = (hash % 360) * (Math.PI / 180);
        const speed = 60 + (hash % 50);
        bodiesRef.current.set(studentId, {
          x: Math.max(w / 2, Math.min(width - w / 2, ((hash % 80) + 10) * 0.01 * width)),
          y: Math.max(
            h / 2,
            Math.min(height - h / 2, (((hash >> 7) % 70) + 15) * 0.01 * height),
          ),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          w,
          h,
          r,
          charge: hash % 2 === 0 ? 1 : -1,
          wobble: 0,
          popProgress: null,
          respawnIn: 0,
        });
      }
    }
  }, [entries]);

  useEffect(() => {
    if (entries.length === 0) {
      return;
    }

    let frameId = 0;
    let lastTime = performance.now();

    function step(now: number) {
      const container = containerRef.current;
      if (!container) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const width = container.clientWidth;
      const height = container.clientHeight;
      const bodies = [...bodiesRef.current.entries()];
      const activeBodies = bodies.filter(([, b]) => b.popProgress === null && b.respawnIn <= 0);

      for (const [, b] of bodies) {
        if (b.popProgress !== null) {
          b.popProgress = Math.min(1, b.popProgress + dt / 0.18);
          if (b.popProgress >= 1) {
            b.popProgress = null;
            b.respawnIn = 3;
          }
          continue;
        }

        if (b.respawnIn > 0) {
          b.respawnIn = Math.max(0, b.respawnIn - dt);
          if (b.respawnIn === 0) {
            const angle = Math.random() * Math.PI * 2;
            b.x = b.w / 2 + Math.random() * Math.max(1, width - b.w);
            b.y = b.h / 2 + Math.random() * Math.max(1, height - b.h);
            b.vx = Math.cos(angle) * 65;
            b.vy = Math.sin(angle) * 65;
            b.wobble = 1;
          }
          continue;
        }

        // Very light damping, plus a gentle wander. A lone bubble wanders a lot
        // more, since it has nobody to be attracted to and would just stop.
        b.vx *= 1 - 0.08 * dt;
        b.vy *= 1 - 0.08 * dt;
        const wander = activeBodies.length === 1 ? 70 : 10;
        b.vx += (Math.random() - 0.5) * 2 * wander * dt;
        b.vy += (Math.random() - 0.5) * 2 * wander * dt;

        const currentSpeed = Math.hypot(b.vx, b.vy);
        if (currentSpeed < MIN_SPEED) {
          if (currentSpeed > 0.01) {
            b.vx = (b.vx / currentSpeed) * MIN_SPEED;
            b.vy = (b.vy / currentSpeed) * MIN_SPEED;
          } else {
            const angle = Math.random() * Math.PI * 2;
            b.vx = Math.cos(angle) * MIN_SPEED;
            b.vy = Math.sin(angle) * MIN_SPEED;
          }
        }

        // Cap speed so motion stays calm
        const speed = Math.hypot(b.vx, b.vy);
        if (speed > MAX_SPEED) {
          b.vx = (b.vx / speed) * MAX_SPEED;
          b.vy = (b.vy / speed) * MAX_SPEED;
        }

        b.x += b.vx * dt;
        b.y += b.vy * dt;

        // Ricochet off viewport edges
        const halfW = b.w / 2;
        const halfH = b.h / 2;
        if (b.x - halfW < 0) {
          b.x = halfW;
          b.vx = Math.abs(b.vx) * WALL_RESTITUTION;
          b.wobble = 1;
        } else if (b.x + halfW > width) {
          b.x = width - halfW;
          b.vx = -Math.abs(b.vx) * WALL_RESTITUTION;
          b.wobble = 1;
        }
        if (b.y - halfH < 0) {
          b.y = halfH;
          b.vy = Math.abs(b.vy) * WALL_RESTITUTION;
          b.wobble = 1;
        } else if (b.y + halfH > height) {
          b.y = height - halfH;
          b.vy = -Math.abs(b.vy) * WALL_RESTITUTION;
          b.wobble = 1;
        }

        b.wobble = Math.max(0, b.wobble - dt * 3.5);
      }

      // Pairwise charge forces (opposites attract, same charges repel) and elastic collisions
      for (let i = 0; i < activeBodies.length; i += 1) {
        const a = activeBodies[i][1];
        for (let j = i + 1; j < activeBodies.length; j += 1) {
          const b = activeBodies[j][1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.001;
          const overlapX = (a.w + b.w) / 2 - Math.abs(dx);
          const overlapY = (a.h + b.h) / 2 - Math.abs(dy);
          const colliding = overlapX > 0 && overlapY > 0;

          if (!colliding && dist < CHARGE_RANGE) {
            const nx = dx / dist;
            const ny = dy / dist;
            // Negative product (opposite charges) pulls together; positive pushes apart.
            const pull = -a.charge * b.charge * CHARGE_FORCE * (1 - dist / CHARGE_RANGE) * dt;
            a.vx += nx * pull;
            a.vy += ny * pull;
            b.vx -= nx * pull;
            b.vy -= ny * pull;
          }

          if (colliding) {
            const nx = overlapX < overlapY ? (dx < 0 ? -1 : 1) : 0;
            const ny = overlapX < overlapY ? 0 : dy < 0 ? -1 : 1;
            const push = (overlapX < overlapY ? overlapX : overlapY) / 2;
            a.x -= nx * push;
            a.y -= ny * push;
            b.x += nx * push;
            b.y += ny * push;

            const relVel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (relVel < 0) {
              const impulse = (-(1 + BUBBLE_RESTITUTION) * relVel) / 2;
              a.vx -= impulse * nx;
              a.vy -= impulse * ny;
              b.vx += impulse * nx;
              b.vy += impulse * ny;
              a.wobble = 1;
              b.wobble = 1;
            }
          }
        }
      }

      // Write transforms directly to DOM
      for (const [id, b] of bodies) {
        const el = elementsRef.current.get(id);
        if (!el) continue;
        if (b.popProgress !== null) {
          const scale = 1 + b.popProgress * 0.45;
          el.style.opacity = String(1 - b.popProgress);
          el.style.visibility = 'visible';
          el.style.transform = `translate3d(${b.x - b.w / 2}px, ${b.y - b.h / 2}px, 0) scale(${scale})`;
          continue;
        }
        if (b.respawnIn > 0) {
          el.style.visibility = 'hidden';
          continue;
        }
        el.style.visibility = 'visible';
        el.style.opacity = '1';
        const squash = Math.sin(b.wobble * Math.PI * 2) * b.wobble * 0.08;
        el.style.transform = `translate3d(${b.x - b.w / 2}px, ${b.y - b.h / 2}px, 0) scale(${1 + squash}, ${1 - squash})`;
      }

      frameId = window.requestAnimationFrame(step);
    }

    frameId = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [entries.length]);

  if (entries.length === 0) {
    return null;
  }

  return (
    <div ref={containerRef} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {entries.map(({ studentId, name }) => {
        const style = BUBBLE_STYLES[hashId(studentId) % BUBBLE_STYLES.length];
        return (
          <div
            key={studentId}
            ref={(el) => {
              if (el) {
                elementsRef.current.set(studentId, el);
              } else {
                elementsRef.current.delete(studentId);
              }
            }}
            onClick={() => popBubble(studentId)}
            className={`pointer-events-auto absolute top-0 left-0 select-none whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium shadow-sm will-change-transform ${style.pill}`}
          >
            {name}
          </div>
        );
      })}
      {bursts.map((burst) => (
        <div
          key={burst.id}
          className="pointer-events-none absolute"
          style={{ left: burst.x, top: burst.y }}
        >
          {SPARK_ANGLES.map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const dist = 34;
            return (
              <span
                key={deg}
                className={`absolute size-2 rounded-full ${burst.spark}`}
                style={
                  {
                    '--dx': `${Math.cos(rad) * dist}px`,
                    '--dy': `${Math.sin(rad) * dist}px`,
                    animation: 'bubble-spark 340ms ease-out forwards',
                  } as CSSProperties
                }
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
