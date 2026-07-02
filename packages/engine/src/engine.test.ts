import assert from 'node:assert/strict';
import { initialState, reduce, actions } from './game.ts';
import { scoreForGuess, randomTarget, MIN_TARGET, MAX_TARGET, BAND_WIDTH } from './scoring.ts';
import { drawCategory, categoryKey, CATEGORIES } from './categories.ts';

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

// --- full round walkthrough ---
let state = initialState;
state = reduce(state, { type: 'START_ROUND', target: 100, category: CATEGORIES[0] });
assert.equal(state.phase, 'psychic');
assert.equal(state.round, 1);
assert.deepEqual(state.used, [categoryKey(CATEGORIES[0])], 'card marked as seen');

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

// --- no category repeats within a game ---
{
  let s = initialState;
  const seen = new Set<string>();
  for (let round = 0; round < CATEGORIES.length; round++) {
    s = reduce(s, round === 0 ? actions.startRound(s) : actions.nextRound(s));
    const key = categoryKey(s.category!);
    assert.ok(!seen.has(key), `round ${round + 1} repeated card ${key}`);
    seen.add(key);
    s = reduce(s, actions.lockClue());
    s = reduce(s, actions.lockGuess());
  }
  assert.equal(seen.size, CATEGORIES.length, 'every card dealt exactly once per cycle');
  // deck exhausted — the next draw starts a fresh cycle without crashing
  s = reduce(s, actions.nextRound(s));
  assert.ok(s.category, 'draws keep working after the deck runs dry');
}

// --- rerolls never repeat seen cards either ---
{
  let s = initialState;
  s = reduce(s, actions.startRound(s));
  const seen = new Set([categoryKey(s.category!)]);
  for (let i = 0; i < 30; i++) {
    s = reduce(s, actions.newCategory(s));
    const key = categoryKey(s.category!);
    assert.ok(!seen.has(key), `reroll ${i} repeated card ${key}`);
    seen.add(key);
  }
}

// --- custom decks ---
{
  const custom = [
    { left: 'Bug', right: 'Feature' },
    { left: 'Tabs', right: 'Spaces' },
    { left: 'Frontend', right: 'Backend' },
  ];
  let s = reduce(initialState, actions.setDeck(custom));
  assert.equal(s.deck.length, 3);
  for (let round = 0; round < 6; round++) {
    s = reduce(s, round === 0 ? actions.startRound(s) : actions.nextRound(s));
    assert.ok(
      custom.some((c) => categoryKey(c) === categoryKey(s.category!)),
      'only custom cards are dealt',
    );
    s = reduce(s, actions.lockClue());
    s = reduce(s, actions.lockGuess());
  }
  // empty deck falls back to built-ins
  const fallback = reduce(initialState, actions.setDeck([]));
  assert.equal(fallback.deck.length, CATEGORIES.length);
  // reset keeps the configured deck but forgets seen cards
  const afterReset = reduce(s, actions.reset());
  assert.equal(afterReset.deck.length, 3);
  assert.equal(afterReset.used.length, 0);
}

// --- drawCategory with a single-card deck doesn't loop forever ---
{
  const single = { left: 'Solo', right: 'Card' };
  const drawn = drawCategory({ deck: [single], used: [categoryKey(single)], category: single });
  assert.deepEqual(drawn, single);
}

console.log('engine tests passed ✓');
