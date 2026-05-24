/**
 * CEFR 分级词库 - 含中文翻译
 * 使用数组 + 运行时 Map 构建，避免大型对象字面量
 */
export interface WordEntry {
    word: string;
    level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
    translation: string;
    definition?: string;
    example?: string;
}
export declare const CEFR_LEXICON: Record<string, WordEntry>;
/**
 * 获取单词的 CEFR 条目
 */
export declare function getWordEntry(word: string): WordEntry | undefined;
/**
 * 获取水平标签
 */
export declare function getLevelLabel(level: string): string;
/**
 * 获取指定级别的所有单词
 */
export declare function getWordsByLevel(level: string): WordEntry[];
/**
 * 从已知/未知词汇比例估算用户水平
 */
export declare function estimateLevelFromRatio(knownRatio: number): string;
export declare const LEXICON_SIZE: number;
