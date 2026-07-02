import type { Action, CategoryPair, GameState } from './types.ts';
import { clampAngle, scoreForGuess, randomTarget, type Rng } from './scoring.ts';
import { CATEGORIES, categoryKey, drawCategory } from './categories.ts';

export const initialState: GameState = {
  phase: 'idle',
  round: 0,
  totalScore: 0,
  target: null,
  category: null,
  guess: 90,
  lastScore: null,
  deck: [...CATEGORIES],
  used: [],
};

/** Record a card as seen; when the whole deck has been seen, start a new cycle. */
function markUsed(state: GameState, category: CategoryPair): string[] {
  const key = categoryKey(category);
  let used = state.used.includes(key) ? state.used : [...state.used, key];
  if (used.length >= state.deck.length) used = [key];
  return used;
}

/**
 * Pure reducer — all randomness arrives inside the action payload so the
 * engine stays deterministic (replayable, testable, server-friendly).
 */
export function reduce(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'START_ROUND':
    case 'NEXT_ROUND':
      if (state.phase !== 'idle' && state.phase !== 'reveal') return state;
      return {
        ...state,
        phase: 'psychic',
        round: state.round + 1,
        target: action.target,
        category: action.category,
        used: markUsed(state, action.category),
        guess: 90,
        lastScore: null,
      };

    case 'SPIN_TARGET':
      if (state.phase !== 'psychic') return state;
      return { ...state, target: action.target };

    case 'NEW_CATEGORY':
      if (state.phase !== 'psychic') return state;
      return {
        ...state,
        category: action.category,
        used: markUsed(state, action.category),
      };

    case 'LOCK_CLUE':
      if (state.phase !== 'psychic') return state;
      return { ...state, phase: 'guessing' };

    case 'SET_GUESS':
      if (state.phase !== 'guessing') return state;
      return { ...state, guess: clampAngle(action.angle) };

    case 'LOCK_GUESS': {
      if (state.phase !== 'guessing' || state.target === null) return state;
      const points = scoreForGuess(state.target, state.guess);
      return {
        ...state,
        phase: 'reveal',
        lastScore: points,
        totalScore: state.totalScore + points,
      };
    }

    case 'SET_DECK': {
      const deck = action.deck.length > 0 ? action.deck : [...CATEGORIES];
      const keys = new Set(deck.map(categoryKey));
      return { ...state, deck, used: state.used.filter((k) => keys.has(k)) };
    }

    case 'RESET':
      // A new game forgets seen cards but keeps the configured deck.
      return { ...initialState, deck: state.deck };

    default:
      return state;
  }
}

/**
 * Action creators own the randomness, keeping `reduce` pure. Draw actions
 * need the current state so they never repeat a card already played.
 */
export const actions = {
  startRound: (state: GameState, rng: Rng = Math.random): Action => ({
    type: 'START_ROUND',
    target: randomTarget(rng),
    category: drawCategory(state, rng),
  }),
  nextRound: (state: GameState, rng: Rng = Math.random): Action => ({
    type: 'NEXT_ROUND',
    target: randomTarget(rng),
    category: drawCategory(state, rng),
  }),
  spinTarget: (rng: Rng = Math.random): Action => ({
    type: 'SPIN_TARGET',
    target: randomTarget(rng),
  }),
  newCategory: (state: GameState, rng: Rng = Math.random): Action => ({
    type: 'NEW_CATEGORY',
    category: drawCategory(state, rng),
  }),
  lockClue: (): Action => ({ type: 'LOCK_CLUE' }),
  setGuess: (angle: number): Action => ({ type: 'SET_GUESS', angle }),
  lockGuess: (): Action => ({ type: 'LOCK_GUESS' }),
  setDeck: (deck: CategoryPair[]): Action => ({ type: 'SET_DECK', deck }),
  reset: (): Action => ({ type: 'RESET' }),
};
