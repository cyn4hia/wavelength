export type { CategoryPair, Phase, GameState, Action } from './types.ts';
export {
  BAND_WIDTH,
  TARGET_SPAN,
  MIN_ANGLE,
  MAX_ANGLE,
  MIN_TARGET,
  MAX_TARGET,
  clampAngle,
  scoreForGuess,
  randomTarget,
  type Rng,
} from './scoring.ts';
export { CATEGORIES, categoryKey, drawCategory } from './categories.ts';
export { initialState, reduce, actions } from './game.ts';
