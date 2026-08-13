/**
 * 匹配器 - 核心业务逻辑：根据用户水平和词库判断哪些单词需要标注
 */
import { lemmatize } from './lemmatizer';
import { getWordEntry } from './cefr';
import type { WordEntry } from './cefr';

export interface PageWordAnalysis {
  totalWords: number;
  uniqueWords: number;
  knownWords: number;
  unknownWords: number;
  unknownWordList: Array<{ word: string; lemma: string; translation: string; level: string }>;
  knownWordList: string[];
  levelDistribution: Record<string, number>;
  coverage: number;
  suggestedLevel: string;
}

const LEVEL_ORDER = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const LEVEL_THRESHOLDS: Record<string, number> = {
  'A1': 0.10,  'A2': 0.25,  'B1': 0.45,  'B2': 0.65,  'C1': 0.80,  'C2': 1.00
};

export class WordMatcher {
  private userLevel: string;
  private userLevelIndex: number;
  private knownWords: Set<string>;

  constructor(userLevel: string, knownWords: string[] = []) {
    this.userLevel = userLevel || 'B1';
    this.userLevelIndex = LEVEL_ORDER.indexOf(this.userLevel);
    if (this.userLevelIndex < 0) this.userLevelIndex = 3; // default B1
    this.knownWords = new Set(knownWords.map(w => w.toLowerCase()));
    // 为已知词添加词形还原后的形式
    const lemmas = knownWords.map(w => lemmatize(w.toLowerCase()));
    lemmas.forEach(l => this.knownWords.add(l));
  }

  /**
   * 判断一个词是否应该被标注翻译
   * 标注条件：单词不在熟词库中，且级别 >= 用户水平+2 级别
   */
  shouldAnnotate(word: string): boolean {
    const cleaned = word.replace(/[^a-zA-Z'-]/g, '').toLowerCase();
    if (!cleaned || cleaned.length <= 1) return false;

    const lemma = lemmatize(cleaned);

    // 如果在熟词库中 → 不标注
    if (this.knownWords.has(cleaned) || this.knownWords.has(lemma)) {
      return false;
    }

    // 如果在 CEFR 词库中（词形还原查不到时，回退查原词，如 writer→writ 失败时查 writer）
    const entry = getWordEntry(lemma) || getWordEntry(cleaned);
    if (!entry) {
      // 不在词库中的词 → 默认不标注（可能是专有名词、缩写等）
      return false;
    }

    // 只在单词级别高于用户水平至少 2 级时才标注
    const wordLevelIndex = LEVEL_ORDER.indexOf(entry.level);
    if (wordLevelIndex < 0) return false;

    return wordLevelIndex >= this.userLevelIndex + 2;
  }

  /**
   * 获取单词信息（词形还原后）
   */
  getWordInfo(word: string): { lemma: string; entry?: WordEntry; level?: string; translation?: string } {
    const cleaned = word.replace(/[^a-zA-Z'-]/g, '').toLowerCase();
    if (!cleaned) return { lemma: word };

    const lemma = lemmatize(cleaned);
    const entry = getWordEntry(lemma) || getWordEntry(cleaned);

    return {
      lemma,
      entry,
      level: entry?.level,
      translation: entry?.translation,
    };
  }

  /** 判断单词是否在熟词库中 */
  isKnown(word: string): boolean {
    const cleaned = word.replace(/[^a-zA-Z'-]/g, '').toLowerCase();
    if (!cleaned) return true;
    const lemma = lemmatize(cleaned);
    return this.knownWords.has(cleaned) || this.knownWords.has(lemma);
  }

  /**
   * 分析整段文本
   */
  analyzeText(text: string): PageWordAnalysis {
    // 提取英文单词
    const words = text
      .toLowerCase()
      .split(/[^a-zA-Z'-]+/)
      .filter(w => w.length > 1 && /[a-z]/.test(w));

    const wordSet = new Map<string, { count: number; lemma: string; translation?: string; level?: string }>();

    for (const w of words) {
      const lemma = lemmatize(w);
      const existing = wordSet.get(lemma);
      if (existing) {
        existing.count++;
      } else {
        const entry = getWordEntry(lemma);
        wordSet.set(lemma, {
          count: 1,
          lemma,
          translation: entry?.translation,
          level: entry?.level,
        });
      }
    }

    const totalWords = words.length;
    const uniqueWords = wordSet.size;

    const unknownList: Array<{ word: string; lemma: string; translation: string; level: string }> = [];
    const knownList: string[] = [];
    const levelDistribution: Record<string, number> = { 'A1': 0, 'A2': 0, 'B1': 0, 'B2': 0, 'C1': 0, 'C2': 0, 'unknown': 0 };

    for (const [lemma, info] of wordSet) {
      const isKnown = this.knownWords.has(lemma);

      // 水平分布
      const level = info.level || 'unknown';
      if (level in levelDistribution) {
        levelDistribution[level]++;
      } else {
        levelDistribution['unknown']++;
      }

      if (isKnown) {
        knownList.push(lemma);
      } else if (info.level) {
        unknownList.push({
          word: lemma,
          lemma,
          translation: info.translation || '',
          level: info.level,
        });
      }
      // 不在词库中的词不计入生词
    }

    const unknownWords = unknownList.length;
    const knownWords = knownList.length;
    // 修复：coverage 分母只统计"已识别"的词（熟词+生词），
    // 旧实现用 uniqueWords（含大量不在词库的专有名词/缩写）导致覆盖率严重失真
    const recognized = knownWords + unknownWords;
    const coverage = recognized > 0 ? Math.round((knownWords / recognized) * 100) : 100;

    // 根据生词/熟词分布推断建议水平
    const suggestedLevel = this.estimateSuggestedLevel(levelDistribution, knownWords, uniqueWords);

    return {
      totalWords,
      uniqueWords,
      knownWords,
      unknownWords,
      unknownWordList: unknownList,
      knownWordList: knownList,
      levelDistribution,
      coverage,
      suggestedLevel,
    };
  }

  /**
   * 获取当前页面的生词（可导入卡片游戏）
   */
  getUnknownForImport(analysis: PageWordAnalysis): Array<{ word: string; translation: string; level: string }> {
    return analysis.unknownWordList.map(u => ({
      word: u.word,
      translation: u.translation,
      level: u.level,
    }));
  }

  /**
   * 获取覆盖率
   */
  getCoverage(analysis: PageWordAnalysis): number {
    return analysis.coverage;
  }

  /**
   * 获取建议水平
   */
  getSuggestedLevel(analysis: PageWordAnalysis): string {
    return analysis.suggestedLevel;
  }

  /** 获取用户水平索引 */
  getUserLevelIndex(): number {
    return this.userLevelIndex;
  }

  /** 更新熟词库 */
  addKnownWord(word: string): void {
    this.knownWords.add(word.toLowerCase());
    this.knownWords.add(lemmatize(word));
  }

  private estimateSuggestedLevel(
    distribution: Record<string, number>,
    knownWords: number,
    uniqueWords: number
  ): string {
    if (uniqueWords === 0) return this.userLevel;

    // 计算加权平均难度
    let totalWeight = 0;
    let weightedSum = 0;

    for (let i = 0; i < LEVEL_ORDER.length; i++) {
      const level = LEVEL_ORDER[i];
      const count = distribution[level] || 0;
      weightedSum += count * (i + 1);
      totalWeight += count;
    }

    if (totalWeight === 0) return this.userLevel;

    const avgLevel = weightedSum / totalWeight;
    const knownRatio = knownWords / uniqueWords;

    // 覆盖率低 → 降建议水平
    if (knownRatio < 0.5) return 'A2';
    if (knownRatio < 0.65) return 'B1';
    if (knownRatio < 0.8) return 'B2';

    const suggestedIdx = Math.min(Math.round(avgLevel) - 1, LEVEL_ORDER.length - 1);
    return LEVEL_ORDER[Math.max(0, suggestedIdx)];
  }
}
