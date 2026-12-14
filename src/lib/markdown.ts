// Renders deck Markdown. Shared by the app and scripts/validate-decks.ts, so it
// must stay free of browser/Vite APIs (the KaTeX stylesheet is imported in main.ts).
import { Marked } from 'marked';
import markedKatex from 'marked-katex-extension';

// Deck content is authored in this repo, so rendering it as HTML is safe.
// `$…$` is inline math and `$$` fences are display math. Invalid LaTeX throws,
// which the validator reports before anything is built.
const marked = new Marked(markedKatex({ throwOnError: true }));

export function renderMarkdown(source: string): string {
  return marked.parse(source, { async: false });
}

/** For titles: `code` and **bold**, no wrapping <p>. */
export function renderInline(source: string): string {
  return marked.parseInline(source, { async: false });
}

/** Plain text for search queries and labels. */
export function stripInline(source: string): string {
  return source.replace(/[`*_]/g, '');
}
