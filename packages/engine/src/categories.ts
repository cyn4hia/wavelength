import type { CategoryPair } from './types.ts';
import type { Rng } from './scoring.ts';

export const CATEGORIES: readonly CategoryPair[] = [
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
  { left: 'Book was better', right: 'Movie was better' },
  { left: 'Salty', right: 'Sweet' },
  { left: 'Forgettable', right: 'Iconic' },
  { left: 'Comfort food', right: 'Fancy food' },
  { left: 'Slow', right: 'Fast' },
  { left: 'Boring', right: 'Fascinating' },
  { left: 'Fictional crush', right: 'Real crush' },
  { left: 'Karaoke song', right: 'Shower song' },
  { left: 'Needs ketchup', right: 'Ruined by ketchup' },
  { left: 'Summer', right: 'Winter' },
  { left: 'Art', right: 'Science' },
  { left: 'Group activity', right: 'Solo activity' },
  { left: 'Overdressed', right: 'Underdressed' },
  { left: 'Optional', right: 'Mandatory' },
  { left: 'Rewatchable', right: 'One and done' },
  { left: 'Toy', right: 'Tool' },
  { left: 'Bad tattoo idea', right: 'Great tattoo idea' },
  { left: 'Early 2000s', right: 'Timeless' },
  { left: 'Sandwich', right: 'Not a sandwich' },
  { left: 'Worth the hype', right: 'All hype' },
  { left: 'Roadtrip song', right: 'Study song' },
  { left: 'Common fear', right: 'Rare fear' },
  { left: 'Kid movie', right: 'Adult movie' },
  { left: 'Talent', right: 'Skill' },
  { left: 'Spicy take', right: 'Safe take' },
  { left: 'Breakfast food', right: 'Dinner food' },
  { left: 'Green flag', right: 'Red flag' },
  { left: 'Would survive a horror movie', right: 'First to go' },
  { left: 'Meme', right: 'Masterpiece' },
  { left: 'Nostalgic', right: 'Cringe' },
  { left: 'Beach read', right: 'Literature' },
  { left: 'Party trick', right: 'Life skill' },
  { left: 'Overpacked', right: 'Underpacked' },
];

/**
 * Pick a random category. Pass `exclude` to guarantee the reroll button
 * actually changes the card.
 */
export function randomCategory(
  rng: Rng = Math.random,
  exclude?: CategoryPair | null,
): CategoryPair {
  const pool = exclude
    ? CATEGORIES.filter((c) => c.left !== exclude.left || c.right !== exclude.right)
    : CATEGORIES;
  return pool[Math.floor(rng() * pool.length)];
}
