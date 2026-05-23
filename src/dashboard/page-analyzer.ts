/**
 * 页面分析引擎 - 分析页面文本并返回统计结果
 */
import { WordMatcher, PageWordAnalysis } from '../lexicon/matcher';

export class PageAnalyzer {
  private matcher: WordMatcher;
  private lastAnalysis: PageWordAnalysis | null = null;

  constructor(matcher: WordMatcher) {
    this.matcher = matcher;
  }

  /**
   * 分析文本并返回统计结果
   */
  analyze(text: string): PageWordAnalysis {
    this.lastAnalysis = this.matcher.analyzeText(text);
    return this.lastAnalysis;
  }

  /**
   * 获取生词列表（可导入卡片游戏）
   */
  getUnknownForImport(): Array<{ word: string; translation: string; level: string }> {
    if (!this.lastAnalysis) return [];
    return this.matcher.getUnknownForImport(this.lastAnalysis);
  }

  /**
   * 获取各级别分布
   */
  getLevelDistribution(): Record<string, number> {
    if (!this.lastAnalysis) return {};
    return { ...this.lastAnalysis.levelDistribution };
  }

  /**
   * 获取覆盖率百分比
   */
  getCoverage(): number {
    if (!this.lastAnalysis) return 100;
    return this.lastAnalysis.coverage;
  }

  /**
   * 获取分析结果
   */
  getAnalysis(): PageWordAnalysis | null {
    return this.lastAnalysis;
  }
}
