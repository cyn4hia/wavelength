/** One spectrum card: the two opposing concepts on either end of the dial. */
export interface CategoryPair {
  left: string;
  right: string;
}

/**
 * Round lifecycle:
 *  idle     — before the first round starts
 *  psychic  — target visible; psychic may spin the target / reroll category,
 *             then locks in their clue
 *  guessing — cover closed; guesser rotates the dial and locks a guess
 *  reveal   — cover open; score for the round is available
 */
export type Phase = 'idle' | 'psychic' | 'guessing' | 'reveal';

/** Angles are degrees along the semicircle: 0 = far left, 180 = far right. */
export interface GameState {
  phase: Phase;
  round: number;
  totalScore: number;
  /** Center of the 4-point band. Null until a round starts. */
  target: number | null;
  category: CategoryPair | null;
  /** Current needle position of the guesser. */
  guess: number;
  /** Points earned in the most recently revealed round. */
  lastScore: number | null;
  /** The card pool for this game (built-in and/or custom cards). */
  deck: CategoryPair[];
  /** Keys of cards already seen this game — no repeats until the deck runs dry. */
  used: string[];
}

export type Action =
  | { type: 'START_ROUND'; target: number; category: CategoryPair }
  | { type: 'SPIN_TARGET'; target: number }
  | { type: 'NEW_CATEGORY'; category: CategoryPair }
  | { type: 'LOCK_CLUE' }
  | { type: 'SET_GUESS'; angle: number }
  | { type: 'LOCK_GUESS' }
  | { type: 'NEXT_ROUND'; target: number; category: CategoryPair }
  | { type: 'SET_DECK'; deck: CategoryPair[] }
  | { type: 'RESET' };
