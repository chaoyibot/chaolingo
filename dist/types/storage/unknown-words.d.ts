/**
 * ChaoLingo - Unknown Words Storage
 * Manages the user's unknown vocabulary stored in chrome.storage.local
 */
export interface WordEntry {
    word: string;
    translation: string;
    level?: string;
    page?: string;
    timestamp?: number;
    source?: string;
}
/**
 * Get all unknown words, optionally filtered by page
 */
export declare function getUnknownWords(page?: string): Promise<WordEntry[]>;
/**
 * Add a word to the unknown words list
 */
export declare function addUnknownWord(word: string, translation: string, level?: string, page?: string): Promise<void>;
/**
 * Remove a word from the unknown words list
 */
export declare function removeUnknownWord(word: string): Promise<void>;
/**
 * Get the count of unknown words
 */
export declare function getUnknownCount(): Promise<number>;
/**
 * Import a batch of words (e.g., from page analysis)
 */
export declare function importPageWords(words: WordEntry[]): Promise<void>;
