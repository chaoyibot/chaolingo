/**
 * ChaoLingo - Learning Statistics Storage
 * Manages user learning statistics and level settings
 */
/**
 * Record that the user learned words today
 */
export declare function recordLearnedToday(count: number): Promise<void>;
/**
 * Get the number of words learned today
 */
export declare function getTodayLearned(): Promise<number>;
/**
 * Get the total number of words learned (lifetime)
 */
export declare function getTotalLearned(): Promise<number>;
/**
 * Get the user's current vocabulary level
 * Levels: A1, A2, B1, B2, C1, C2
 */
export declare function getLevel(): Promise<string>;
/**
 * Set the user's vocabulary level
 */
export declare function setLevel(level: string): Promise<void>;
