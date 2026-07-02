import assert from 'node:assert/strict';
import { initialState, reduce, actions } from './game.ts';
import { scoreForGuess, randomTarget, MIN_TARGET, MAX_TARGET, BAND_WIDTH } from './scoring.ts';
import { randomCategory, CATEGORIES } from './categories.ts';

// --- scoring bands ---
assert.equal(scoreForGuess(90, 90), 4, 'dead center scores 4');
assert.equal(scoreForGuess(90, 90 + BAND_WIDTH / 2), 4, 'edge of center band scores 4');
assert.equal(scoreForGuess(90, 90 + BAND_WIDTH), 3, 'middle of 3-band scores 3');
assert.equal(scoreForGuess(90, 90 - BAND_WIDTH * 2), 2, 'middle of 2-band scores 2');
assert.equal(scoreForGuess(90, 90 + BAND_WIDTH * 3), 0, 'outside window scores 0');

// --- target placement always keeps all five bands on the dial ---
for (let i = 0; i < 1000; i++) {
  const t = randomTarget();
  assert.ok(t >= MIN_TARGET && t <= MAX_TARGET, `target ${t} within bounds`);
}

// --- category reroll never repeats the excluded card ---
const first = CATEGORIES[0];
for (let i = 0; i < 200; i++) {
  const next = randomCategory(Math.random, first);
  assert.notDeepEqual(next, first, 'reroll changes category');
}

// --- full round walkthrough ---
let state = initialState;
state = reduce(state, { type: 'START_ROUND', target: 100, category: CATEGORIES[0] });
assert.equal(state.phase, 'psychic');
assert.equal(state.round, 1);

state = reduce(state, { type: 'SPIN_TARGET', target: 60 });
assert.equal(state.target, 60);

state = reduce(state, actions.lockClue());
assert.equal(state.phase, 'guessing');

// spinning after clue is locked must be ignored
const frozen = reduce(state, { type: 'SPIN_TARGET', target: 10 });
assert.equal(frozen.target, 60, 'target frozen during guessing');

state = reduce(state, actions.setGuess(64));
state = reduce(state, actions.lockGuess());
assert.equal(state.phase, 'reveal');
assert.equal(state.lastScore, 4);
assert.equal(state.totalScore, 4);

state = reduce(state, { type: 'NEXT_ROUND', target: 40, category: CATEGORIES[1] });
assert.equal(state.round, 2);
assert.equal(state.totalScore, 4, 'score carries across rounds');
assert.equal(state.phase, 'psychic');

// guesses are clamped to the dial
state = reduce(state, actions.lockClue());
state = reduce(state, actions.setGuess(500));
assert.equal(state.guess, 178);

console.log('engine tests passed ✓');
