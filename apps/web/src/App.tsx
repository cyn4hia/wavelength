import { useEffect, useReducer, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  initialState,
  reduce,
  actions,
  CATEGORIES,
  type CategoryPair,
  type Phase,
} from '@wavelength/engine';
import Dial from './components/Dial.tsx';
import DeckEditor from './components/DeckEditor.tsx';
import { BackgroundBubbles, BubbleBurst, Confetti } from './components/Bubbles.tsx';
import { sounds } from './sounds.ts';

const CUSTOM_CARDS_KEY = 'wavelength-custom-cards';
const INCLUDE_BUILTIN_KEY = 'wavelength-include-builtin';

function loadCustomCards(): CategoryPair[] {
  try {
    const raw = localStorage.getItem(CUSTOM_CARDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (c): c is CategoryPair =>
        c && typeof c.left === 'string' && typeof c.right === 'string',
    );
  } catch {
    return [];
  }
}

const SCORE_MESSAGES: Record<number, { text: string; emoji: string }> = {
  4: { text: 'BULLSEYE! Same wavelength!', emoji: '🌊💙' },
  3: { text: 'Sooo close!', emoji: '🧡✨' },
  2: { text: 'Not bad at all!', emoji: '💛' },
  0: { text: 'Off the wavelength…', emoji: '🫠' },
};

const pop = { type: 'spring', stiffness: 500, damping: 18 } as const;

export default function App() {
  const [state, dispatch] = useReducer(reduce, initialState);
  const [peeked, setPeeked] = useState(false);
  const [turns, setTurns] = useState(0);
  const [muted, setMuted] = useState(false);
  const [burst, setBurst] = useState(0);
  const [showScore, setShowScore] = useState(false);
  const [deckOpen, setDeckOpen] = useState(false);
  const [customCards, setCustomCards] = useState<CategoryPair[]>(loadCustomCards);
  const [includeBuiltIn, setIncludeBuiltIn] = useState(
    () => localStorage.getItem(INCLUDE_BUILTIN_KEY) !== 'false',
  );
  const lastTickRef = useRef(90);

  // Keep the engine's deck in sync with the user's deck settings.
  useEffect(() => {
    localStorage.setItem(CUSTOM_CARDS_KEY, JSON.stringify(customCards));
    localStorage.setItem(INCLUDE_BUILTIN_KEY, String(includeBuiltIn));
    const deck = includeBuiltIn ? [...CATEGORIES, ...customCards] : customCards;
    dispatch(actions.setDeck(deck));
  }, [customCards, includeBuiltIn]);

  const { phase, round, totalScore, target, category, guess, lastScore } = state;

  const play = (fn: () => void) => {
    if (!muted) fn();
  };

  const coverClosed = !((phase === 'psychic' && peeked) || phase === 'reveal');
  const wheelRotation = (target ?? 90) - 90 + turns * 360;

  // Bubble burst + pop sound every time the cover slides (skip initial mount).
  const prevCover = useRef(coverClosed);
  useEffect(() => {
    if (prevCover.current !== coverClosed) {
      prevCover.current = coverClosed;
      setBurst((b) => b + 1);
      play(sounds.pop);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coverClosed]);

  // Score pop + jingle after the cover finishes sliding open on reveal.
  useEffect(() => {
    if (phase !== 'reveal') {
      setShowScore(false);
      return;
    }
    const t = setTimeout(() => {
      setShowScore(true);
      play(() => sounds.reveal(lastScore ?? 0));
    }, 850);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, lastScore]);

  // Arrow keys nudge the needle while guessing.
  useEffect(() => {
    if (phase !== 'guessing') return;
    const onKey = (e: KeyboardEvent) => {
      const step = e.shiftKey ? 5 : 1;
      if (e.key === 'ArrowLeft') handleGuess(stateRef.current.guess - step);
      if (e.key === 'ArrowRight') handleGuess(stateRef.current.guess + step);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);
  const stateRef = useRef(state);
  stateRef.current = state;

  const handleGuess = (angle: number) => {
    dispatch(actions.setGuess(angle));
    if (Math.abs(angle - lastTickRef.current) >= 3) {
      lastTickRef.current = angle;
      play(sounds.tick);
    }
  };

  const startRound = () => {
    setTurns((t) => t + 2);
    setPeeked(false);
    lastTickRef.current = 90;
    dispatch(phase === 'idle' ? actions.startRound(state) : actions.nextRound(state));
    play(sounds.click);
  };

  const spinTarget = () => {
    setTurns((t) => t + 2);
    dispatch(actions.spinTarget());
    play(sounds.spin);
  };

  const rerollCategory = () => {
    dispatch(actions.newCategory(state));
    play(sounds.click);
  };

  const lockClue = () => {
    dispatch(actions.lockClue());
    setPeeked(false);
    play(sounds.click);
  };

  const lockGuess = () => {
    dispatch(actions.lockGuess());
    play(sounds.click);
  };

  const peek = () => {
    setPeeked(true);
    play(sounds.click);
  };

  const resetGame = () => {
    dispatch(actions.reset());
    setPeeked(false);
    setTurns(0);
  };

  const banner: Record<Phase, string> = {
    idle: 'Are you on the same wavelength? 🌊',
    psychic: peeked
      ? 'Psst — spin it, then think of a clue on this spectrum 🤫'
      : 'Pass the screen to the Psychic 🔮 (no peeking, guessers!)',
    guessing: 'Guessers: where does the clue land? Dial it in! 🎯',
    reveal: '',
  };

  return (
    <div className="app">
      <BackgroundBubbles />

      <header className="header">
        <motion.h1
          className="title"
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={pop}
        >
          wavelength
        </motion.h1>
        <p className="tagline">the telepathic party game ☀️</p>
        <div className="chips">
          <span className="chip">round {Math.max(round, 1)}</span>
          <span className="chip chip--score">⭐ {totalScore} pts</span>
          <button
            className="chip chip--button"
            onClick={() => setDeckOpen(true)}
            aria-label="Edit deck"
          >
            🃏
          </button>
          <button
            className="chip chip--button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
          >
            {muted ? '🔇' : '🔊'}
          </button>
          {round > 0 && (
            <button className="chip chip--button" onClick={resetGame} aria-label="Restart game">
              ↺
            </button>
          )}
        </div>
      </header>

      <main className="stage">
        <AnimatePresence mode="wait">
          {banner[phase] && (
            <motion.p
              key={banner[phase]}
              className="banner"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={pop}
            >
              {banner[phase]}
            </motion.p>
          )}
        </AnimatePresence>

        <div className="dial-wrap">
          <Dial
            guess={guess}
            wheelRotation={wheelRotation}
            coverClosed={coverClosed}
            draggable={phase === 'guessing'}
            onGuessChange={handleGuess}
          />

          {burst > 0 && <BubbleBurst key={burst} />}
          {showScore && (lastScore ?? 0) >= 3 && <Confetti />}

          <AnimatePresence>
            {showScore && lastScore !== null && (
              <motion.div
                className={`score-pop score-pop--${lastScore}`}
                initial={{ scale: 0, rotate: -8 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={pop}
              >
                <span className="score-pop__points">
                  {lastScore > 0 ? `+${lastScore}` : '0'}
                </span>
                <span className="score-pop__text">
                  {SCORE_MESSAGES[lastScore].text} {SCORE_MESSAGES[lastScore].emoji}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="category-row">
          <AnimatePresence mode="wait">
            <motion.div
              key={category ? `${category.left}-${category.right}` : 'none'}
              className="category-pills"
              initial={{ y: 24, opacity: 0, scale: 0.9 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -16, opacity: 0, scale: 0.95 }}
              transition={pop}
            >
              <span className="pill pill--left">⟵ {category?.left ?? '???'}</span>
              <span className="pill pill--right">{category?.right ?? '???'} ⟶</span>
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <section className="controls">
        {phase === 'idle' && (
          <PopButton className="btn btn--primary" onClick={startRound}>
            start the game ☀️
          </PopButton>
        )}

        {phase === 'psychic' && !peeked && (
          <PopButton className="btn btn--primary" onClick={peek}>
            I&apos;m the psychic — peek 👀
          </PopButton>
        )}

        {phase === 'psychic' && peeked && (
          <>
            <PopButton className="btn btn--spin" onClick={spinTarget}>
              🌀 spin the wavelength
            </PopButton>
            <PopButton className="btn btn--soft" onClick={rerollCategory}>
              🔀 new category
            </PopButton>
            <PopButton className="btn btn--primary" onClick={lockClue}>
              💬 clue ready — hide it!
            </PopButton>
          </>
        )}

        {phase === 'guessing' && (
          <PopButton className="btn btn--lock" onClick={lockGuess}>
            🔒 lock it in
          </PopButton>
        )}

        {phase === 'reveal' && showScore && (
          <PopButton className="btn btn--primary" onClick={startRound}>
            ☀️ next round
          </PopButton>
        )}
      </section>

      <DeckEditor
        open={deckOpen}
        onClose={() => setDeckOpen(false)}
        customCards={customCards}
        onChangeCustomCards={setCustomCards}
        includeBuiltIn={includeBuiltIn}
        onChangeIncludeBuiltIn={setIncludeBuiltIn}
      />

      <footer className="footer">
        {phase === 'guessing'
          ? 'drag the dial (or use ← → keys), then lock it in'
          : 'psychic peeks & gives a clue · guessers dial it in · closer = more points'}
      </footer>
    </div>
  );
}

function PopButton({
  children,
  className,
  onClick,
}: {
  children: React.ReactNode;
  className: string;
  onClick: () => void;
}) {
  return (
    <motion.button
      className={className}
      onClick={onClick}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.07, rotate: -1 }}
      whileTap={{ scale: 0.92 }}
      transition={pop}
    >
      {children}
    </motion.button>
  );
}
