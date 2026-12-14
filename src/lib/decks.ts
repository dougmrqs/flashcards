import { CATEGORIES, parseDeck, type Deck } from './parse.ts';

const sources = import.meta.glob('../decks/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const rank = (deck: Deck) => CATEGORIES.indexOf(deck.category);

// Grouped by category, then by each deck's own order.
export const decks: Deck[] = Object.entries(sources)
  .map(([path, source]) => parseDeck(path.split('/').pop()!.replace(/\.md$/, ''), source))
  .sort((a, b) => rank(a) - rank(b) || a.order - b.order || a.title.localeCompare(b.title));
