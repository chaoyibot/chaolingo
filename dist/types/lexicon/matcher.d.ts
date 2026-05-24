import type { WordEntry } from './cefr';
export interface PageWordAnalysis {
    totalWords: number;
    uniqueWords: number;
    knownWords: number;
    unknownWords: number;
    unknownWordList: Array<{
        word: string;
        lemma: string;
        translation: string;
        level: string;
    }>;
    knownWordList: string[];
    levelDistribution: Record<string, number>;
    coverage: number;
    suggestedLevel: string;
}
export declare class WordMatcher {
    private userLevel;
    private userLevelIndex;
    private knownWords;
    constructor(userLevel: string, knownWords?: string[]);
    /**
     * 判断一个词是否应该被标注翻译
     * 标注条件：单词不在熟词库中，且级别 >= 用户水平+2 级别
     */
    shouldAnnotate(word: string): boolean;
    /**
     * 获取单词信息（词形还原后）
     */
    getWordInfo(word: string): {
        lemma: string;
        entry?: WordEntry;
        level?: string;
        translation?: string;
    };
    /** 判断单词是否在熟词库中 */
    isKnown(word: string): boolean;
    /**
     * 分析整段文本
     */
    analyzeText(text: string): PageWordAnalysis;
    /**
     * 获取当前页面的生词（可导入卡片游戏）
     */
    getUnknownForImport(analysis: PageWordAnalysis): Array<{
        word: string;
        translation: string;
        level: string;
    }>;
    /**
     * 获取覆盖率
     */
    getCoverage(analysis: PageWordAnalysis): number;
    /**
     * 获取建议水平
     */
    getSuggestedLevel(analysis: PageWordAnalysis): string;
    /** 获取用户水平索引 */
    getUserLevelIndex(): number;
    /** 更新熟词库 */
    addKnownWord(word: string): void;
    private estimateSuggestedLevel;
}
