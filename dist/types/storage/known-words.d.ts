/**
 * ChaoLingo - Known Words Storage
 * Manages the user's known vocabulary stored in chrome.storage.local
 */
/**
 * Get all known words as a Set
 */
export declare function getKnownWords(): Promise<Set<string>>;
/**
 * Add a word to the known words list
 */
export declare function addKnownWord(word: string): Promise<void>;
/**
 * Remove a word from the known words list
 */
export declare function removeKnownWord(word: string): Promise<void>;
/**
 * Check if a word is in the known words list
 */
export declare function isKnown(word: string): Promise<boolean>;
/**
 * Get the count of known words
 */
export declare function getKnownCount(): Promise<number>;
