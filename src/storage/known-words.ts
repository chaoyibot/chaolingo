/**
 * ChaoLingo - Known Words Storage
 * Manages the user's known vocabulary stored in chrome.storage.local
 */

const STORAGE_KEY = 'chaolingo_known_words';

async function getStorage(): Promise<chrome.storage.StorageArea> {
  return chrome.storage.local;
}

/**
 * Get all known words as a Set
 */
export async function getKnownWords(): Promise<Set<string>> {
  const storage = await getStorage();
  const result = await storage.get(STORAGE_KEY);
  const words: string[] = result[STORAGE_KEY] || [];
  return new Set(words.map((w: string) => w.toLowerCase().trim()));
}

/**
 * Add a word to the known words list
 */
export async function addKnownWord(word: string): Promise<void> {
  const storage = await getStorage();
  const result = await storage.get(STORAGE_KEY);
  const words: string[] = result[STORAGE_KEY] || [];
  const normalized = word.toLowerCase().trim();
  if (!words.includes(normalized)) {
    words.push(normalized);
    await storage.set({ [STORAGE_KEY]: words });
  }
}

/**
 * Remove a word from the known words list
 */
export async function removeKnownWord(word: string): Promise<void> {
  const storage = await getStorage();
  const result = await storage.get(STORAGE_KEY);
  const words: string[] = result[STORAGE_KEY] || [];
  const normalized = word.toLowerCase().trim();
  const filtered = words.filter((w: string) => w !== normalized);
  if (filtered.length !== words.length) {
    await storage.set({ [STORAGE_KEY]: filtered });
  }
}

/**
 * Check if a word is in the known words list
 */
export async function isKnown(word: string): Promise<boolean> {
  const known = await getKnownWords();
  return known.has(word.toLowerCase().trim());
}

/**
 * Get the count of known words
 */
export async function getKnownCount(): Promise<number> {
  const storage = await getStorage();
  const result = await storage.get(STORAGE_KEY);
  const words: string[] = result[STORAGE_KEY] || [];
  return words.length;
}
