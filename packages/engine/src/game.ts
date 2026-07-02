import type { Action, GameState } from './types.ts';
import { clampAngle, scoreForGuess, randomTarget, type Rng } from './scoring.ts';
import { randomCategory } from './categories.ts';

export const initialState: GameState = {
  phase: 'idle',
  round: 0,
  totalScore: 0,
  target: null,
  category: null,
  guess: 90,
  lastScore: null,
};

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
        guess: 90,
        lastScore: null,
      };

    case 'SPIN_TARGET':
      if (state.phase !== 'psychic') return state;
      return { ...state, target: action.target };

    case 'NEW_CATEGORY':
      if (state.phase !== 'psychic') return state;
      return { ...state, category: action.category };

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

    case 'RESET':
      return initialState;

    default:
      return state;
  }
}

/** Action creators that own the randomness, keeping `reduce` pure. */
export const actions = {
  startRound: (rng: Rng = Math.random): Action => ({
    type: 'START_ROUND',
    target: randomTarget(rng),
    category: randomCategory(rng),
  }),
  nextRound: (rng: Rng = Math.random, exclude?: GameState['category']): Action => ({
    type: 'NEXT_ROUND',
    target: randomTarget(rng),
    category: randomCategory(rng, exclude),
  }),
  spinTarget: (rng: Rng = Math.random): Action => ({
    type: 'SPIN_TARGET',
    target: randomTarget(rng),
  }),
  newCategory: (rng: Rng = Math.random, exclude?: GameState['category']): Action => ({
    type: 'NEW_CATEGORY',
    category: randomCategory(rng, exclude),
  }),
  lockClue: (): Action => ({ type: 'LOCK_CLUE' }),
  setGuess: (angle: number): Action => ({ type: 'SET_GUESS', angle }),
  lockGuess: (): Action => ({ type: 'LOCK_GUESS' }),
  reset: (): Action => ({ type: 'RESET' }),
};
