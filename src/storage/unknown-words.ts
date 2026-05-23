/**
 * ChaoLingo - Unknown Words Storage
 * Manages the user's unknown vocabulary stored in chrome.storage.local
 */

const STORAGE_KEY = 'chaolingo_unknown_words';

export interface WordEntry {
  word: string;
  translation: string;
  level?: string;
  page?: string;
  timestamp?: number;
  source?: string;
}

async function getStorage(): Promise<chrome.storage.StorageArea> {
  return chrome.storage.local;
}

/**
 * Get all unknown words, optionally filtered by page
 */
export async function getUnknownWords(page?: string): Promise<WordEntry[]> {
  const storage = await getStorage();
  const result = await storage.get(STORAGE_KEY);
  const words: WordEntry[] = result[STORAGE_KEY] || [];
  if (page) {
    return words.filter((entry: WordEntry) => entry.page === page);
  }
  return words;
}

/**
 * Add a word to the unknown words list
 */
export async function addUnknownWord(
  word: string,
  translation: string,
  level?: string,
  page?: string
): Promise<void> {
  const storage = await getStorage();
  const result = await storage.get(STORAGE_KEY);
  const words: WordEntry[] = result[STORAGE_KEY] || [];
  const normalized = word.toLowerCase().trim();

  // Check if word already exists
  const exists = words.some((entry: WordEntry) => entry.word === normalized);
  if (!exists) {
    words.push({
      word: normalized,
      translation,
      level: level || 'B1',
      page: page || window?.location?.href || '',
      timestamp: Date.now(),
      source: 'reading',
    });
    await storage.set({ [STORAGE_KEY]: words });
  }
}

/**
 * Remove a word from the unknown words list
 */
export async function removeUnknownWord(word: string): Promise<void> {
  const storage = await getStorage();
  const result = await storage.get(STORAGE_KEY);
  const words: WordEntry[] = result[STORAGE_KEY] || [];
  const normalized = word.toLowerCase().trim();
  const filtered = words.filter((entry: WordEntry) => entry.word !== normalized);
  if (filtered.length !== words.length) {
    await storage.set({ [STORAGE_KEY]: filtered });
  }
}

/**
 * Get the count of unknown words
 */
export async function getUnknownCount(): Promise<number> {
  const storage = await getStorage();
  const result = await storage.get(STORAGE_KEY);
  const words: WordEntry[] = result[STORAGE_KEY] || [];
  return words.length;
}

/**
 * Import a batch of words (e.g., from page analysis)
 */
export async function importPageWords(words: WordEntry[]): Promise<void> {
  const storage = await getStorage();
  const result = await storage.get(STORAGE_KEY);
  const existing: WordEntry[] = result[STORAGE_KEY] || [];
  const existingSet = new Set(existing.map((e: WordEntry) => e.word));

  const newWords: WordEntry[] = [];
  for (const entry of words) {
    const normalized = entry.word.toLowerCase().trim();
    if (!existingSet.has(normalized)) {
      newWords.push({
        ...entry,
        word: normalized,
        timestamp: entry.timestamp || Date.now(),
        source: entry.source || 'reading',
      });
      existingSet.add(normalized);
    }
  }

  if (newWords.length > 0) {
    await storage.set({ [STORAGE_KEY]: [...existing, ...newWords] });
  }
}
