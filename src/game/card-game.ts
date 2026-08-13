/**
 * 自适应卡片游戏引擎 - 核心算法
 * 支持两种模式：
 * 1. 定级模式 (Assessment) - 按 CEFR 级别自适应出题，确定用户水平
 * 2. 批量学习模式 (WordPool) - 用指定词库出题，学习本页生词
 */
import { CEFR_LEXICON, getWordEntry } from '../lexicon/cefr';
import type { WordEntry } from '../lexicon/cefr';
import { lemmatize } from '../lexicon/lemmatizer';

const LEVEL_ORDER = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
type Level = typeof LEVEL_ORDER[number];

export interface GameCard {
  word: string;
  level: string;
  translation: string;
  example?: string;
}

export interface GameProgress {
  current: number;
  total: number;
  currentLevel: string;
  correctStreak: number;
}

export interface GameFinalResult {
  finalLevel: string;
  totalAnswered: number;
  knownCount: number;
  unknownCount: number;
  knownWords: string[];
  unknownWords: string[];
  newKnownWords: string[];
}

export class CardGameEngine {
  private mode: 'assessment' | 'pool' = 'assessment';

  // 定级模式状态
  private currentLevel: number = 0; // LEVEL_ORDER index
  private correctStreak: number = 0;
  private levelOscillations: number = 0;
  private lastLevelChange: 'up' | 'down' | 'none' = 'none';

  // 通用状态
  private queue: GameCard[] = [];
  private currentIndex: number = 0;
  private maxCards: number = 50;
  private minCards: number = 20;
  private converged: boolean = false;

  // 结果记录
  private knownWords: string[] = [];
  private unknownWords: string[] = [];
  private newKnownWords: string[] = [];
  private totalAnswered: number = 0;
  private knownCount: number = 0;
  private unknownCount: number = 0;

  // 已出过的单词 (防止重复)
  private usedWords: Set<string> = new Set();

  constructor(initialLevel?: string) {
    if (initialLevel) {
      const idx = LEVEL_ORDER.indexOf(initialLevel as Level);
      this.currentLevel = idx >= 0 ? idx : 3; // default B1
    } else {
      this.currentLevel = 0; // start from A1
    }
  }

  /**
   * 定级模式：按 CEFR 级别自适应出题
   */
  startAssessment(): void {
    this.mode = 'assessment';
    this.resetState();
    this.generateAssessmentQueue();
  }

  /**
   * 批量学习模式：用指定词库出题
   */
  startWordPool(words: GameCard[]): void {
    this.mode = 'pool';
    this.resetState();
    this.queue = [...words];
    this.shuffleArray(this.queue);
    this.maxCards = words.length;
    this.minCards = 1;
    // 批量模式不需要收敛判断
    this.converged = true;
  }

  /**
   * 获取下一张卡片
   */
  nextCard(): GameCard | null {
    if (this.isDone()) return null;

    // 如果是定级模式，可能需要动态生成更多卡片
    if (this.mode === 'assessment' && this.currentIndex >= this.queue.length - 3) {
      this.generateMoreCards();
    }

    const card = this.queue[this.currentIndex];
    if (card) {
      this.usedWords.add(lemmatize(card.word));
    }
    return card || null;
  }

  /**
   * 回答
   */
  answer(isKnown: boolean): { correctStreak: number; level: string; done: boolean; showMeaning: boolean } {
    const currentCard = this.queue[this.currentIndex];
    // 修复：防御 —— 游戏已结束或索引越界时调用 answer 不再崩溃
    if (!currentCard || this.isDone()) {
      return {
        correctStreak: this.correctStreak,
        level: LEVEL_ORDER[this.currentLevel],
        done: true,
        showMeaning: false,
      };
    }
    this.totalAnswered++;

    if (isKnown) {
      this.knownCount++;
      this.knownWords.push(currentCard.word);
      if (this.mode === 'assessment') {
        this.newKnownWords.push(currentCard.word);
      }
    } else {
      this.unknownCount++;
      this.unknownWords.push(currentCard.word);
    }

    if (this.mode === 'assessment') {
      this.updateLevel(isKnown);
    }

    this.currentIndex++;

    const done = this.isDone();

    return {
      correctStreak: this.correctStreak,
      level: LEVEL_ORDER[this.currentLevel],
      done,
      showMeaning: !isKnown,
    };
  }

  /**
   * 获取结果
   */
  getResults(): GameFinalResult {
    return {
      finalLevel: LEVEL_ORDER[this.currentLevel],
      totalAnswered: this.totalAnswered,
      knownCount: this.knownCount,
      unknownCount: this.unknownCount,
      knownWords: [...this.knownWords],
      unknownWords: [...this.unknownWords],
      newKnownWords: [...this.newKnownWords],
    };
  }

  getCurrentLevel(): string {
    return LEVEL_ORDER[this.currentLevel];
  }

  getProgress(): GameProgress {
    return {
      current: this.currentIndex,
      total: this.queue.length,
      currentLevel: LEVEL_ORDER[this.currentLevel],
      correctStreak: this.correctStreak,
    };
  }

  isAssessmentMode(): boolean {
    return this.mode === 'assessment';
  }

  isDone(): boolean {
    if (this.converged && this.totalAnswered >= this.minCards) {
      return this.currentIndex >= this.queue.length;
    }
    if (this.totalAnswered >= this.maxCards) return true;
    return this.currentIndex >= this.queue.length && this.queue.length > 0;
  }

  /**
   * 获取当前卡片的索引
   */
  getCurrentIndex(): number {
    return this.currentIndex;
  }

  /**
   * 获取总卡片数
   */
  getTotalCards(): number {
    return this.queue.length;
  }

  /** 重置所有状态 */
  private resetState(): void {
    this.queue = [];
    this.currentIndex = 0;
    this.knownWords = [];
    this.unknownWords = [];
    this.newKnownWords = [];
    this.totalAnswered = 0;
    this.knownCount = 0;
    this.unknownCount = 0;
    this.usedWords = new Set();
    this.correctStreak = 0;
    this.levelOscillations = 0;
    this.lastLevelChange = 'none';
    this.converged = false;
  }

  /** 生成定级模式的初始出题队列 */
  private generateAssessmentQueue(): void {
    this.queue = [];

    // 从当前级别开始，每个级别取 4-6 个词
    const startLevel = Math.max(0, this.currentLevel - 1);
    const endLevel = Math.min(LEVEL_ORDER.length - 1, this.currentLevel + 1);

    for (let i = startLevel; i <= endLevel; i++) {
      const cards = this.getLevelCards(LEVEL_ORDER[i], 5);
      this.queue.push(...cards);
    }

    this.shuffleArray(this.queue);
  }

  /** 动态生成更多卡片 */
  private generateMoreCards(): void {
    const level = LEVEL_ORDER[this.currentLevel];
    const newCards = this.getLevelCards(level, 4);
    this.queue.push(...newCards);

    // 也加一点前后级别的词
    if (this.currentLevel > 0) {
      const prevCards = this.getLevelCards(LEVEL_ORDER[this.currentLevel - 1], 2);
      this.queue.push(...prevCards);
    }
    if (this.currentLevel < LEVEL_ORDER.length - 1) {
      const nextCards = this.getLevelCards(LEVEL_ORDER[this.currentLevel + 1], 2);
      this.queue.push(...nextCards);
    }

    this.shuffleArray(this.queue.slice(this.currentIndex));
  }

  /** 获取某级别的卡片 */
  private getLevelCards(level: string, count: number): GameCard[] {
    const cards: GameCard[] = [];
    const entries: WordEntry[] = [];

    // 从 CEFR 词库中筛选
    for (const [, entry] of Object.entries(CEFR_LEXICON)) {
      if (entry.level === level && !this.usedWords.has(lemmatize(entry.word))) {
        entries.push(entry);
      }
    }

    this.shuffleArray(entries);

    for (let i = 0; i < Math.min(count, entries.length); i++) {
      cards.push({
        word: entries[i].word,
        level: entries[i].level,
        translation: entries[i].translation,
        example: entries[i].example,
      });
    }

    return cards;
  }

  /** 自适应算法：更新当前水平 */
  private updateLevel(isKnown: boolean): void {
    if (isKnown) {
      this.correctStreak++;
      if (this.correctStreak >= 3 && this.currentLevel < LEVEL_ORDER.length - 1) {
        // 连对 3 个 → 升级
        this.currentLevel++;
        this.correctStreak = 0;
        this.lastLevelChange = 'up';
      }
    } else {
      this.correctStreak = 0;
      if (this.currentLevel > 0) {
        // 答错 → 降级
        this.currentLevel--;
        this.lastLevelChange = 'down';
      }
    }

    // 收敛检测：在同一个级别来回波动
    if (this.lastLevelChange === 'up') {
      // 如果刚升级，检查之前是否有降级记录
      // 简单检测：如果已回答足够多题且趋势不明显
    }

    // 震荡检测：如果用户在同一个级别反复上下
    if (this.totalAnswered >= 12) {
      // 获取最近的 8 次回答
      const recentWindow = 8;
      const ups = this.countRecentLevelChanges('up', recentWindow);
      const downs = this.countRecentLevelChanges('down', recentWindow);
      if (ups >= 2 && downs >= 2) {
        this.levelOscillations++;
        if (this.levelOscillations >= 3) {
          // 震荡 3 次以上 → 收敛，认为当前级别合适
          this.converged = true;
        }
      } else {
        this.levelOscillations = Math.max(0, this.levelOscillations - 1);
      }
    }

    // 如果已经从 A1 升到 C2 以上 → 收敛
    if (this.currentLevel >= LEVEL_ORDER.length - 1) {
      this.converged = true;
    }

    // 已答足够多题且波动较小 → 收敛
    if (this.totalAnswered >= this.minCards &&
        this.currentLevel >= 2 && this.currentLevel <= 4 &&
        this.lastLevelChange === 'none') {
      this.converged = true;
    }
  }

  /** 记录最近 N 次中某类变化的次数 (简化版) */
  private levelChangesHistory: ('up' | 'down' | 'none')[] = [];
  private countRecentLevelChanges(type: 'up' | 'down', window: number): number {
    this.levelChangesHistory.push(this.lastLevelChange);
    if (this.levelChangesHistory.length > window * 2) {
      this.levelChangesHistory = this.levelChangesHistory.slice(-window * 2);
    }
    const recent = this.levelChangesHistory.slice(-window);
    return recent.filter(c => c === type).length;
  }

  /** Fisher-Yates 洗牌 */
  private shuffleArray<T>(arr: T[]): void {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }
}
