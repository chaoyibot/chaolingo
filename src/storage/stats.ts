/**
 * ChaoLingo - Learning Statistics Storage
 * Manages user learning statistics and level settings
 */

const STATS_KEY = 'chaolingo_stats';
const LEVEL_KEY = 'chaolingo_level';

interface StatsData {
  todayLearned: number;
  todayDate: string; // ISO date string (YYYY-MM-DD)
  totalLearned: number;
}

async function getStorage(): Promise<chrome.storage.StorageArea> {
  return chrome.storage.local;
}

function getTodayDate(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

async function getStats(): Promise<StatsData> {
  const storage = await getStorage();
  const result = await storage.get(STATS_KEY);
  const stats: StatsData | undefined = result[STATS_KEY];
  const today = getTodayDate();

  if (stats && stats.todayDate === today) {
    return stats;
  }

  // Reset daily counter if it's a new day
  return {
    todayLearned: 0,
    todayDate: today,
    totalLearned: stats?.totalLearned || 0,
  };
}

/**
 * Record that the user learned words today
 */
export async function recordLearnedToday(count: number): Promise<void> {
  const storage = await getStorage();
  const stats = await getStats();
  stats.todayLearned += count;
  stats.totalLearned += count;
  await storage.set({ [STATS_KEY]: stats });
}

/**
 * Get the number of words learned today
 */
export async function getTodayLearned(): Promise<number> {
  const stats = await getStats();
  return stats.todayLearned;
}

/**
 * Get the total number of words learned (lifetime)
 */
export async function getTotalLearned(): Promise<number> {
  const stats = await getStats();
  return stats.totalLearned;
}

/**
 * Get the user's current vocabulary level
 * Levels: A1, A2, B1, B2, C1, C2
 */
export async function getLevel(): Promise<string> {
  const storage = await getStorage();
  const result = await storage.get(LEVEL_KEY);
  return result[LEVEL_KEY] || 'B1';
}

/**
 * Set the user's vocabulary level
 */
export async function setLevel(level: string): Promise<void> {
  const validLevels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const normalized = level.toUpperCase().trim();
  if (validLevels.includes(normalized)) {
    const storage = await getStorage();
    await storage.set({ [LEVEL_KEY]: normalized });
  } else {
    throw new Error(`Invalid level: ${level}. Must be one of: ${validLevels.join(', ')}`);
  }
}
