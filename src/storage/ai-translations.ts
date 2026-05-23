/**
 * ChaoLingo - AI Translation Cache
 * Caches AI-translated words in chrome.storage.local to avoid redundant API calls.
 */

const CACHE_KEY = 'chaolingo_ai_translations';

interface AiTranslationEntry {
  word: string;
  translation: string;
  timestamp: number;
}

/**
 * Get translations for a batch of words.
 * Returns only cached ones.
 */
export async function getCachedTranslations(words: string[]): Promise<Map<string, string>> {
  const result = await chrome.storage.local.get(CACHE_KEY);
  const cache: Record<string, AiTranslationEntry> = result[CACHE_KEY] || {};
  const map = new Map<string, string>();
  for (const word of words) {
    const entry = cache[word.toLowerCase().trim()];
    if (entry?.translation) {
      map.set(word.toLowerCase().trim(), entry.translation);
    }
  }
  return map;
}

/**
 * Save translated words to cache.
 */
export async function saveTranslations(translations: Record<string, string>): Promise<void> {
  const result = await chrome.storage.local.get(CACHE_KEY);
  const cache: Record<string, AiTranslationEntry> = result[CACHE_KEY] || {};
  const now = Date.now();
  for (const [word, translation] of Object.entries(translations)) {
    const key = word.toLowerCase().trim();
    cache[key] = { word: key, translation, timestamp: now };
  }
  await chrome.storage.local.set({ [CACHE_KEY]: cache });
}

/**
 * Get all cached translations (for debugging/stats).
 */
export async function getCacheSize(): Promise<number> {
  const result = await chrome.storage.local.get(CACHE_KEY);
  const cache: Record<string, AiTranslationEntry> = result[CACHE_KEY] || {};
  return Object.keys(cache).length;
}
