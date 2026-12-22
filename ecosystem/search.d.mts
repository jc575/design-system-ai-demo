/** t title, u address, p place, d summary, x page text. Written by scripts/build-search.mjs. */
export interface SearchItem { t: string; u: string; p: string; d: string; x?: string }
export interface SearchIndex { ok: boolean; items: SearchItem[]; note: string }
export const PROMPTS: string;
export const LABEL: string;
export function loadIndex(mainUrl: string): Promise<SearchIndex>;
export function wordsOf(text: string): string[];
export function rank(items: SearchItem[], text: string): SearchItem[];
export function summary(count: number, text: string, note: string): string;
