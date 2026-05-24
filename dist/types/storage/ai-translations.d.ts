/**
 * ChaoLingo - AI Translation Cache
 * Caches AI-translated words in chrome.storage.local to avoid redundant API calls.
 */
/**
 * Get translations for a batch of words.
 * Returns only cached ones.
 */
export declare function getCachedTranslations(words: string[]): Promise<Map<string, string>>;
/**
 * Save translated words to cache.
 */
export declare function saveTranslations(translations: Record<string, string>): Promise<void>;
/**
 * Get all cached translations (for debugging/stats).
 */
export declare function getCacheSize(): Promise<number>;
