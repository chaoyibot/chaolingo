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
export declare class CardGameEngine {
    private mode;
    private currentLevel;
    private correctStreak;
    private levelOscillations;
    private lastLevelChange;
    private queue;
    private currentIndex;
    private maxCards;
    private minCards;
    private converged;
    private knownWords;
    private unknownWords;
    private newKnownWords;
    private totalAnswered;
    private knownCount;
    private unknownCount;
    private usedWords;
    constructor(initialLevel?: string);
    /**
     * 定级模式：按 CEFR 级别自适应出题
     */
    startAssessment(): void;
    /**
     * 批量学习模式：用指定词库出题
     */
    startWordPool(words: GameCard[]): void;
    /**
     * 获取下一张卡片
     */
    nextCard(): GameCard | null;
    /**
     * 回答
     */
    answer(isKnown: boolean): {
        correctStreak: number;
        level: string;
        done: boolean;
        showMeaning: boolean;
    };
    /**
     * 获取结果
     */
    getResults(): GameFinalResult;
    getCurrentLevel(): string;
    getProgress(): GameProgress;
    isAssessmentMode(): boolean;
    isDone(): boolean;
    /**
     * 获取当前卡片的索引
     */
    getCurrentIndex(): number;
    /**
     * 获取总卡片数
     */
    getTotalCards(): number;
    /** 重置所有状态 */
    private resetState;
    /** 生成定级模式的初始出题队列 */
    private generateAssessmentQueue;
    /** 动态生成更多卡片 */
    private generateMoreCards;
    /** 获取某级别的卡片 */
    private getLevelCards;
    /** 自适应算法：更新当前水平 */
    private updateLevel;
    /** 记录最近 N 次中某类变化的次数 (简化版) */
    private levelChangesHistory;
    private countRecentLevelChanges;
    /** Fisher-Yates 洗牌 */
    private shuffleArray;
}
