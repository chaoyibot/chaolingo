/**
 * 页面分析引擎 - 分析页面文本并返回统计结果
 */
import { WordMatcher, PageWordAnalysis } from '../lexicon/matcher';
export declare class PageAnalyzer {
    private matcher;
    private lastAnalysis;
    constructor(matcher: WordMatcher);
    /**
     * 分析文本并返回统计结果
     */
    analyze(text: string): PageWordAnalysis;
    /**
     * 获取生词列表（可导入卡片游戏）
     */
    getUnknownForImport(): Array<{
        word: string;
        translation: string;
        level: string;
    }>;
    /**
     * 获取各级别分布
     */
    getLevelDistribution(): Record<string, number>;
    /**
     * 获取覆盖率百分比
     */
    getCoverage(): number;
    /**
     * 获取分析结果
     */
    getAnalysis(): PageWordAnalysis | null;
}
