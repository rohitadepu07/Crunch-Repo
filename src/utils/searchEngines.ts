import type { SearchEngine } from '../types';

export const SEARCH_ENGINES: SearchEngine[] = [
  {
    id: 'google',
    name: 'Google',
    shortcut: 'g',
    url: 'https://www.google.com/search?q=',
    icon: 'G',
    color: '#4285f4',
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    shortcut: 'ai',
    url: 'https://chatgpt.com/?q=',
    icon: '✦',
    color: '#10a37f',
  },
  {
    id: 'github',
    name: 'GitHub',
    shortcut: 'gh',
    url: 'https://github.com/search?q=',
    icon: '⌥',
    color: '#f0f6fc',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    shortcut: 'yt',
    url: 'https://www.youtube.com/results?search_query=',
    icon: '▶',
    color: '#ff0000',
  },
  {
    id: 'stackoverflow',
    name: 'Stack Overflow',
    shortcut: 'so',
    url: 'https://stackoverflow.com/search?q=',
    icon: '⟨⟩',
    color: '#f48024',
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    shortcut: 'px',
    url: 'https://www.perplexity.ai/search?q=',
    icon: '◎',
    color: '#5b4ff8',
  },
  {
    id: 'reddit',
    name: 'Reddit',
    shortcut: 'r',
    url: 'https://www.reddit.com/search/?q=',
    icon: '⊕',
    color: '#ff4500',
  },
  {
    id: 'duckduckgo',
    name: 'DuckDuckGo',
    shortcut: 'dd',
    url: 'https://duckduckgo.com/?q=',
    icon: '⬡',
    color: '#de5833',
  },
];

export function parseSearchQuery(input: string): { engine: SearchEngine; query: string } {
  const trimmed = input.trim();
  const spaceIdx = trimmed.indexOf(' ');

  if (spaceIdx > 0) {
    const shortcut = trimmed.slice(0, spaceIdx).toLowerCase();
    const query = trimmed.slice(spaceIdx + 1);
    const engine = SEARCH_ENGINES.find((e) => e.shortcut === shortcut);
    if (engine) return { engine, query };
  }

  return { engine: SEARCH_ENGINES[0], query: trimmed };
}

export function buildSearchUrl(engine: SearchEngine, query: string): string {
  return engine.url + encodeURIComponent(query);
}
