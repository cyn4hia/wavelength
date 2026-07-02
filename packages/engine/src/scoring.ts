/**
 * Scoring geometry, mirroring the physical game: five adjacent bands
 * (2 | 3 | 4 | 3 | 2) centered on the target. Anything outside scores 0.
 */

/** Width of a single scoring band, in degrees of the 180° dial. */
export const BAND_WIDTH = 9;

/** Total width of the scoring window (five bands). */
export const TARGET_SPAN = BAND_WIDTH * 5;

/** Needle can't be dragged into the very corners of the dial. */
export const MIN_ANGLE = 2;
export const MAX_ANGLE = 178;

/** Targets are placed so the whole 5-band window stays on the dial. */
export const MIN_TARGET = TARGET_SPAN / 2;
export const MAX_TARGET = 180 - TARGET_SPAN / 2;

export const clampAngle = (angle: number): number =>
  Math.min(MAX_ANGLE, Math.max(MIN_ANGLE, angle));

export function scoreForGuess(target: number, guess: number): number {
  const distance = Math.abs(target - guess);
  if (distance <= BAND_WIDTH / 2) return 4;
  if (distance <= BAND_WIDTH * 1.5) return 3;
  if (distance <= BAND_WIDTH * 2.5) return 2;
  return 0;
}

/** Random number source, injectable for deterministic tests/servers. */
export type Rng = () => number;

export function randomTarget(rng: Rng = Math.random): number {
  return MIN_TARGET + rng() * (MAX_TARGET - MIN_TARGET);
}
