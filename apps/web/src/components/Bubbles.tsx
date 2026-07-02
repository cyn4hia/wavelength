import { useMemo } from 'react';
import { motion } from 'framer-motion';

/** Slow-drifting background bubbles for the summery vibe. */
export function BackgroundBubbles() {
  const bubbles = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        left: (i * 137.5) % 100, // golden-angle spread, looks random enough
        size: 18 + ((i * 53) % 60),
        duration: 14 + ((i * 31) % 12),
        delay: -((i * 17) % 20),
        opacity: 0.25 + ((i * 7) % 10) / 40,
      })),
    [],
  );
  return (
    <div className="bg-bubbles" aria-hidden>
      {bubbles.map((b, i) => (
        <span
          key={i}
          className="bg-bubble"
          style={{
            left: `${b.left}%`,
            width: b.size,
            height: b.size,
            animationDuration: `${b.duration}s`,
            animationDelay: `${b.delay}s`,
            opacity: b.opacity,
          }}
        />
      ))}
    </div>
  );
}

/** One-shot burst of bubbles rising from the dial when the cover moves. */
export function BubbleBurst() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 12 }, () => ({
        x: (Math.random() - 0.5) * 420,
        y: -(120 + Math.random() * 260),
        size: 10 + Math.random() * 26,
        delay: Math.random() * 0.25,
        duration: 0.9 + Math.random() * 0.7,
      })),
    [],
  );
  return (
    <div className="burst-layer" aria-hidden>
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          className="burst-bubble"
          style={{ width: p.size, height: p.size }}
          initial={{ x: 0, y: 0, opacity: 0, scale: 0.3 }}
          animate={{ x: p.x, y: p.y, opacity: [0, 0.9, 0.9, 0], scale: [0.3, 1, 1, 1.4] }}
          transition={{ duration: p.duration, delay: p.delay, ease: 'easeOut' }}
        />
      ))}
    </div>
  );
}

const CONFETTI_COLORS = ['#FF7A59', '#FFC94D', '#5FB4D9', '#2EC4B6', '#FF6B81', '#B388EB'];

/** Confetti pop for great guesses. */
export function Confetti({ count = 28 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: (Math.random() - 0.5) * 560,
        y: -(80 + Math.random() * 380),
        rotate: (Math.random() - 0.5) * 720,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        delay: Math.random() * 0.2,
        duration: 1.1 + Math.random() * 0.8,
        round: Math.random() > 0.5,
      })),
    [count],
  );
  return (
    <div className="burst-layer" aria-hidden>
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          className="confetti-piece"
          style={{ background: p.color, borderRadius: p.round ? '50%' : 3 }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 1 }}
          animate={{ x: p.x, y: [0, p.y, p.y + 140], opacity: [1, 1, 0], rotate: p.rotate }}
          transition={{ duration: p.duration, delay: p.delay, ease: 'easeOut' }}
        />
      ))}
    </div>
  );
}
