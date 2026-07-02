import type { CategoryPair, GameState } from './types.ts';
import type { Rng } from './scoring.ts';

export const CATEGORIES: readonly CategoryPair[] = [
  // classics
  { left: 'Hot', right: 'Cold' },
  { left: 'Underrated', right: 'Overrated' },
  { left: 'Guilty pleasure', right: 'Actually good' },
  { left: 'Round', right: 'Pointy' },
  { left: 'Smells bad', right: 'Smells good' },
  { left: 'Villain', right: 'Hero' },
  { left: 'Dry', right: 'Wet' },
  { left: 'Cheap', right: 'Expensive' },
  { left: 'Beach vibes', right: 'Mountain vibes' },
  { left: 'Introvert', right: 'Extrovert' },
  { left: 'Cat person', right: 'Dog person' },
  { left: 'Sweet', right: 'Savory' },
  { left: 'Old school', right: 'Cutting edge' },
  { left: 'Chaotic', right: 'Orderly' },
  { left: 'Useless superpower', right: 'Useful superpower' },
  { left: 'Snack', right: 'Meal' },
  { left: 'Weird', right: 'Normal' },
  { left: 'Fantasy', right: 'Sci-fi' },
  { left: 'Morning person', right: 'Night owl' },
  { left: 'Quiet', right: 'Loud' },
  { left: 'Soft', right: 'Crunchy' },
  { left: 'Bad habit', right: 'Good habit' },
  { left: 'Casual', right: 'Formal' },
  { left: 'Small talk', right: 'Deep conversation' },
  { left: 'Fad', right: 'Classic' },
  { left: 'Scary', right: 'Cute' },
  { left: 'Low effort', right: 'High effort' },
  { left: 'Salty', right: 'Sweet' },
  { left: 'Forgettable', right: 'Iconic' },
  { left: 'Comfort food', right: 'Fancy food' },
  { left: 'Slow', right: 'Fast' },
  { left: 'Boring', right: 'Fascinating' },
  { left: 'Needs ketchup', right: 'Ruined by ketchup' },
  { left: 'Summer', right: 'Winter' },
  { left: 'Art', right: 'Science' },
  { left: 'Group activity', right: 'Solo activity' },
  { left: 'Overdressed', right: 'Underdressed' },
  { left: 'Optional', right: 'Mandatory' },
  { left: 'Toy', right: 'Tool' },
  { left: 'Bad tattoo idea', right: 'Great tattoo idea' },
  { left: 'Sandwich', right: 'Not a sandwich' },
  { left: 'Roadtrip song', right: 'Study song' },
  { left: 'Common fear', right: 'Rare fear' },
  { left: 'Talent', right: 'Skill' },
  { left: 'Spicy take', right: 'Safe take' },
  { left: 'Breakfast food', right: 'Dinner food' },
  { left: 'Green flag', right: 'Red flag' },
  { left: 'Party trick', right: 'Life skill' },
  { left: 'Overpacked', right: 'Underpacked' },
  // pop culture
  { left: 'Book was better', right: 'Movie was better' },
  { left: 'Rewatchable', right: 'One and done' },
  { left: 'Early 2000s', right: 'Timeless' },
  { left: 'Worth the hype', right: 'All hype' },
  { left: 'Kid movie', right: 'Adult movie' },
  { left: 'Fictional crush', right: 'Real crush' },
  { left: 'Karaoke song', right: 'Shower song' },
  { left: 'Would survive a horror movie', right: 'First to go' },
  { left: 'Meme', right: 'Masterpiece' },
  { left: 'Nostalgic', right: 'Cringe' },
  { left: 'Beach read', right: 'Literature' },
  { left: 'Blockbuster', right: 'Indie film' },
  { left: 'One-hit wonder', right: 'Music legend' },
  { left: 'Reality TV', right: 'Prestige drama' },
  { left: 'Main character energy', right: 'Sidekick energy' },
  { left: 'Superhero', right: 'Supervillain' },
  { left: 'Boy band', right: 'Garage band' },
  { left: 'Pop anthem', right: 'Sad girl music' },
  { left: 'Oscar bait', right: 'Popcorn flick' },
  { left: 'A-list celebrity', right: 'Wait, who?' },
  { left: 'Canceled', right: 'Beloved' },
  { left: 'Plot twist', right: 'Saw it coming' },
  { left: 'Binge-worthy', right: 'Background noise' },
  { left: 'Movie theater movie', right: 'Laptop movie' },
  { left: 'Aged well', right: 'Aged badly' },
  { left: 'Deserved the sequel', right: 'Should have stopped at one' },
  { left: 'Radio hit', right: 'Hidden gem' },
  { left: 'Marvel energy', right: 'DC energy' },
  { left: 'Sitcom character', right: 'Drama character' },
  { left: 'Concert worth $500', right: 'Wouldn’t go for free' },
  { left: 'Internet famous', right: 'Actually famous' },
  { left: 'Fan favorite', right: 'Critic favorite' },
  { left: 'Quotable movie', right: 'Forgettable movie' },
  { left: 'Video game hero', right: 'Video game NPC' },
  { left: 'Broadway', right: 'TikTok' },
  { left: 'Cartoon for kids', right: 'Cartoon for adults' },
  { left: 'Red carpet look', right: 'Sweatpants look' },
  { left: 'Album to cry to', right: 'Album to dance to' },
  { left: 'Overplayed song', right: 'Never gets old' },
  { left: 'Reboot it', right: 'Leave it alone' },
];

/** Stable identity for a card (used for no-repeat tracking). */
export const categoryKey = (c: CategoryPair): string => `${c.left}|${c.right}`;

/**
 * Draw a card that hasn't been played yet this game. When the whole deck
 * has been seen, everything except the card currently on the table becomes
 * fair game again.
 */
export function drawCategory(
  state: Pick<GameState, 'deck' | 'used' | 'category'>,
  rng: Rng = Math.random,
): CategoryPair {
  const used = new Set(state.used);
  const currentKey = state.category ? categoryKey(state.category) : null;
  let pool = state.deck.filter(
    (c) => !used.has(categoryKey(c)) && categoryKey(c) !== currentKey,
  );
  if (pool.length === 0) {
    pool = state.deck.filter((c) => categoryKey(c) !== currentKey);
  }
  if (pool.length === 0) pool = [...state.deck];
  return pool[Math.floor(rng() * pool.length)];
}
