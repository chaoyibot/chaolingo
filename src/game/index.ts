export {};

/* ==========================================================================
  ChaoLingo Card Game Script — Full card game engine & UI
  ========================================================================== */

import { CEFR_LEXICON, LEXICON_SIZE } from '../lexicon/cefr';

// --- Types ---
interface WordCard {
  word: string;
  meaning: string;
  example: string;
  level: string; // 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'
}

interface GameState {
  level: string;
  cards: WordCard[];
  currentIndex: number;
  consecutiveCorrect: number;
  totalCorrect: number;
  totalIncorrect: number;
  isFlipped: boolean;
  isComplete: boolean;
  mode: 'placement' | 'batch';
}

const LEVEL_NAMES = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

// 游戏词库直接复用 CEFR 分级词库（约 1393 词），不再使用内置 30 词小词库
const GAME_LEXICON_SIZE = LEXICON_SIZE;

// --- DOM References ---
const $ = (id: string) => document.getElementById(id)!;

const gameIntro = $('gameIntro') as HTMLElement;
const cardArea = $('cardArea') as HTMLElement;
const gameResult = $('gameResult') as HTMLElement;
const batchLearnArea = $('batchLearnArea') as HTMLElement;

const startBtn = $('startGame');
const currentCardEl = $('currentCard');
const totalCardsEl = $('totalCards');
const gameLevelEl = $('gameLevel');
const wordDisplay = $('wordDisplay');
const wordLevelBadge = $('wordLevelBadge');
const cardInner = $('cardInner') as HTMLElement;
const cardBack = $('cardBack') as HTMLElement;
const meaningDisplay = $('meaningDisplay');
const exampleDisplay = $('exampleDisplay');
const knownBtn = $('knownBtn');
const unknownBtn = $('unknownBtn');
const showMeaningBtn = $('showMeaningBtn');

const resultLevel = $('resultLevel');
const resultTotal = $('resultTotal');
const resultKnown = $('resultKnown');
const resultUnknown = $('resultUnknown');
const saveResult = $('saveResult');
const retryGame = $('retryGame');

const batchCount = $('batchCount');
const batchCurrent = $('batchCurrent');
const batchTotal = $('batchTotal');
const batchWord = $('batchWord');
const batchMeaning = $('batchMeaning');
const batchKnownBtn = $('batchKnownBtn');
const batchUnknownBtn = $('batchUnknownBtn');

// --- State ---
let state: GameState = {
  level: 'B1',
  cards: [],
  currentIndex: 0,
  consecutiveCorrect: 0,
  totalCorrect: 0,
  totalIncorrect: 0,
  isFlipped: false,
  isComplete: false,
  mode: 'placement',
};

let batchCards: WordCard[] = [];
let batchIndex = 0;
let animationInProgress = false;
// 记录已出过的词，避免升级补卡时重复
const usedGameWords = new Set<string>();

// --- Utility ---
function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getCardsForLevel(level: string, count: number = 30, excludeWords: Set<string> = new Set()): WordCard[] {
  const levelIndex = LEVEL_NAMES.indexOf(level);
  const pool: WordCard[] = [];
  const seen = new Set<string>(excludeWords);

  // 从 CEFR 词库收集当前级别 + 相邻级别的词（词库约 1393 词，远超 30 词需求）
  for (let i = Math.max(0, levelIndex - 1); i <= Math.min(LEVEL_NAMES.length - 1, levelIndex + 1); i++) {
    const lvl = LEVEL_NAMES[i];
    for (const entry of Object.values(CEFR_LEXICON)) {
      if (entry.level !== lvl) continue;
      if (seen.has(entry.word)) continue;
      seen.add(entry.word);
      pool.push({
        word: entry.word,
        meaning: entry.translation,
        example: entry.example || '',
        level: entry.level,
      });
      if (pool.length >= count) break;
    }
    if (pool.length >= count) break;
  }

  // 如果当前级别附近词不够，从其他级别补足
  if (pool.length < count) {
    for (const lvl of LEVEL_NAMES) {
      if (pool.length >= count) break;
      for (const entry of Object.values(CEFR_LEXICON)) {
        if (entry.level !== lvl) continue;
        if (seen.has(entry.word)) continue;
        seen.add(entry.word);
        pool.push({
          word: entry.word,
          meaning: entry.translation,
          example: entry.example || '',
          level: entry.level,
        });
        if (pool.length >= count) break;
      }
    }
  }

  return shuffleArray(pool).slice(0, count);
}

function getNextLevel(current: string, direction: 'up' | 'down'): string {
  const idx = LEVEL_NAMES.indexOf(current);
  if (direction === 'up' && idx < LEVEL_NAMES.length - 1) return LEVEL_NAMES[idx + 1];
  if (direction === 'down' && idx > 0) return LEVEL_NAMES[idx - 1];
  return current;
}

// --- Card Rendering ---
function renderCurrentCard(): void {
  if (state.cards.length === 0 || state.currentIndex >= state.cards.length) {
    showResult();
    return;
  }

  const card = state.cards[state.currentIndex];
  wordDisplay.textContent = card.word;
  wordLevelBadge.textContent = card.level;
  meaningDisplay.textContent = card.meaning;
  exampleDisplay.textContent = card.example;
  gameLevelEl.textContent = state.level;

  // Update progress
  currentCardEl.textContent = String(state.currentIndex + 1);
  totalCardsEl.textContent = String(state.cards.length);

  // Ensure card is not flipped
  cardInner.classList.remove('flipped');
  state.isFlipped = false;
  cardBack.style.display = 'block'; // ensure it's visible for flip

  // Update progress bar
  updateProgressBar();
}

function updateProgressBar(): void {
  let bar = document.querySelector('.game-progress-fill') as HTMLElement;
  if (!bar) {
    const container = document.querySelector('.game-progress-bar');
    if (!container) {
      // Create progress bar if it doesn't exist
      const header = document.querySelector('.game-header');
      if (header) {
        const barContainer = document.createElement('div');
        barContainer.className = 'game-progress-bar';
        bar = document.createElement('div');
        bar.className = 'game-progress-fill';
        barContainer.appendChild(bar);
        header.after(barContainer);
      }
    } else {
      bar = container.querySelector('.game-progress-fill') as HTMLElement;
    }
  }
  if (bar && state.cards.length > 0) {
    const pct = ((state.currentIndex + 1) / state.cards.length) * 100;
    bar.style.width = `${Math.min(100, pct)}%`;
  }
}

function resetCardView(): void {
  cardInner.classList.remove('flipped');
  state.isFlipped = false;
}

// --- Card Actions ---
function handleKnown(): void {
  if (state.isComplete || animationInProgress) return;
  animationInProgress = true;

  // 记录已出词
  const cur = state.cards[state.currentIndex];
  if (cur) usedGameWords.add(cur.word.toLowerCase());

  state.totalCorrect++;
  state.consecutiveCorrect++;

  // Level up after 3 consecutive correct
  if (state.consecutiveCorrect >= 3) {
    const newLevel = getNextLevel(state.level, 'up');
    if (newLevel !== state.level) {
      state.level = newLevel;
      state.consecutiveCorrect = 0;
      // Add more cards from new level（排除已出过的词，避免重复）
      const newCards = getCardsForLevel(state.level, 10, usedGameWords);
      state.cards.push(...newCards);
      totalCardsEl.textContent = String(state.cards.length);
    }
  }

  // Animate card exit
  const wrapper = cardInner.closest('.card-wrapper') as HTMLElement;
  if (wrapper) {
    wrapper.classList.add('card-exit-up');
  }

  setTimeout(() => {
    if (wrapper) wrapper.classList.remove('card-exit-up');
    nextCard();
    animationInProgress = false;
  }, 250);
}

function handleUnknown(): void {
  if (state.isComplete || animationInProgress) return;
  animationInProgress = true;

  // 记录已出词
  const cur = state.cards[state.currentIndex];
  if (cur) usedGameWords.add(cur.word.toLowerCase());

  state.totalIncorrect++;
  state.consecutiveCorrect = 0;

  // Level down
  const newLevel = getNextLevel(state.level, 'down');
  if (newLevel !== state.level && state.mode === 'placement') {
    state.level = newLevel;
    gameLevelEl.textContent = state.level;
  }

  // Animate card exit
  const wrapper = cardInner.closest('.card-wrapper') as HTMLElement;
  if (wrapper) {
    wrapper.classList.add('card-exit-down');
  }

  setTimeout(() => {
    if (wrapper) wrapper.classList.remove('card-exit-down');
    nextCard();
    animationInProgress = false;
  }, 250);
}

function handleShowMeaning(): void {
  if (state.isFlipped || state.isComplete) return;
  cardInner.classList.add('flipped');
  state.isFlipped = true;
}

function nextCard(): void {
  state.currentIndex++;

  // Check if game is complete
  const totalAnswered = state.totalCorrect + state.totalIncorrect;
  if (totalAnswered >= 30 || state.currentIndex >= state.cards.length) {
    showResult();
    return;
  }

  renderCurrentCard();
}

// --- Result Screen ---
function showResult(): void {
  state.isComplete = true;
  cardArea.style.display = 'none';
  gameResult.style.display = 'flex';

  resultLevel.textContent = state.level;
  resultTotal.textContent = String(state.totalCorrect + state.totalIncorrect);
  resultKnown.textContent = String(state.totalCorrect);
  resultUnknown.textContent = String(state.totalIncorrect);

  // Create confetti
  createConfetti();
}

function createConfetti(): void {
  const colors = ['#818cf8', '#4ade80', '#f87171', '#fbbf24', '#60a5fa', '#a78bfa', '#f472b6'];
  for (let i = 0; i < 40; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.width = `${4 + Math.random() * 6}px`;
    piece.style.height = `${4 + Math.random() * 6}px`;
    piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    piece.style.animationDuration = `${2 + Math.random() * 2}s`;
    piece.style.animationDelay = `${Math.random() * 0.8}s`;
    document.body.appendChild(piece);

    // Clean up after animation
    setTimeout(() => piece.remove(), 4000);
  }
}

// --- Save Result (定级模式) ---
function saveGameResult(): void {
  // 保存用户水平到后台
  chrome.runtime.sendMessage({
    type: 'SET_USER_LEVEL',
    payload: { level: state.level },
  }).catch(() => {});

  // 定级模式下学到的词，保存为熟词
  const answeredCards = state.cards.slice(0, state.currentIndex);
  // totalCorrect 是认识的数量，取前 totalCorrect 个词作为熟词
  const toSave = answeredCards.slice(0, state.totalCorrect);
  for (const card of toSave) {
    chrome.runtime.sendMessage({
      type: 'ADD_KNOWN_WORD',
      payload: { word: card.word },
    }).catch(() => {});
  }

  // 通知后台记录学习统计
  chrome.runtime.sendMessage({
    type: 'RECORD_LEARNED',
    payload: { count: state.totalCorrect },
  }).catch(() => {});

  // 关闭标签页
  if (state.mode === 'placement') {
    window.close();
  }
}

// --- Batch Learning ---
let batchHistory: number[] = []; // 记录浏览顺序，支持"上一个"

function startBatchLearning(words: WordCard[]): void {
  state.mode = 'batch';
  batchCards = shuffleArray(words);
  batchIndex = 0;
  batchHistory = [];

  gameIntro.style.display = 'none';
  cardArea.style.display = 'none';
  gameResult.style.display = 'none';
  batchLearnArea.style.display = 'flex';

  // 添加导航按钮（如果还没有的话）
  addBatchNavButtons();

  renderBatchCard();
}

function addBatchNavButtons(): void {
  // 移除旧的导航栏（如果有）
  const oldNav = document.getElementById('batchNavRow');
  if (oldNav) oldNav.remove();

  const actionArea = batchLearnArea.querySelector('.card-actions');
  if (!actionArea) return;

  // 清除原有按钮（认识/不认识在导航行里重新放）
  actionArea.innerHTML = '';

  const navDiv = document.createElement('div');
  navDiv.id = 'batchNavRow';
  navDiv.style.cssText = 'display:flex;gap:6px;justify-content:center;flex-wrap:wrap;';

  const btnStyle = 'flex:1;min-width:60px;padding:10px 8px;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;transition:all 0.15s;text-align:center;';

  // 上一个
  const prevBtn = document.createElement('button');
  prevBtn.id = 'batchPrevBtn';
  prevBtn.style.cssText = btnStyle + 'border:1px solid #d1d5db;background:white;color:#374151;';
  prevBtn.textContent = '⬅ 上一个';
  prevBtn.addEventListener('click', () => {
    if (batchHistory.length > 0) {
      batchIndex = batchHistory.pop()!;
      renderBatchCard();
    }
  });
  navDiv.appendChild(prevBtn);

  // 认识
  const knownBtn = document.createElement('button');
  knownBtn.id = 'batchKnownBtn2';
  knownBtn.style.cssText = btnStyle + 'border:none;background:#4ade80;color:white;';
  knownBtn.textContent = '😊 认识';
  knownBtn.addEventListener('click', () => {
    if (batchIndex < batchCards.length) {
      const word = batchCards[batchIndex].word;
      chrome.runtime.sendMessage({
        type: 'ADD_KNOWN_WORD',
        payload: { word },
      }).catch(() => {});
      batchHistory.push(batchIndex);
      batchIndex++;
      renderBatchCard();
    }
  });
  navDiv.appendChild(knownBtn);

  // 不认识
  const unknownBtn = document.createElement('button');
  unknownBtn.id = 'batchUnknownBtn2';
  unknownBtn.style.cssText = btnStyle + 'border:none;background:#f87171;color:white;';
  unknownBtn.textContent = '🤔 不认识';
  unknownBtn.addEventListener('click', () => {
    if (batchIndex < batchCards.length) {
      const card = batchCards[batchIndex];
      chrome.runtime.sendMessage({
        type: 'ADD_UNKNOWN_WORD',
        payload: { word: card.word, translation: card.meaning, level: card.level, page: 'batch' },
      }).catch(() => {});
      batchHistory.push(batchIndex);
      batchIndex++;
      renderBatchCard();
    }
  });
  navDiv.appendChild(unknownBtn);

  // 提示
  const hintBtn = document.createElement('button');
  hintBtn.id = 'batchHintBtn';
  hintBtn.style.cssText = btnStyle + 'border:1px solid #fbbf24;background:#fffbeb;color:#92400e;';
  hintBtn.textContent = '💡 提示';
  hintBtn.addEventListener('click', () => {
    // 显示释义 - 大号字体
    batchMeaning.style.display = 'block';
    batchMeaning.style.fontSize = '28px';
    batchMeaning.style.fontWeight = '700';
    batchMeaning.style.color = '#fbbf24';
    batchMeaning.style.background = 'rgba(251, 191, 36, 0.12)';
    batchMeaning.style.padding = '12px 20px';
    batchMeaning.style.borderRadius = '12px';
    batchMeaning.style.margin = '8px 0';
    batchMeaning.style.textAlign = 'center';
    // 5秒后恢复
    setTimeout(() => {
      batchMeaning.style.fontSize = '';
      batchMeaning.style.fontWeight = '';
      batchMeaning.style.color = '';
      batchMeaning.style.background = '';
      batchMeaning.style.padding = '';
      batchMeaning.style.borderRadius = '';
      batchMeaning.style.margin = '';
      batchMeaning.style.textAlign = '';
    }, 5000);
  });
  navDiv.appendChild(hintBtn);

  // 下一个
  const nextBtn = document.createElement('button');
  nextBtn.id = 'batchNextBtn';
  nextBtn.style.cssText = btnStyle + 'border:1px solid #d1d5db;background:white;color:#374151;';
  nextBtn.textContent = '下一个 ➡';
  nextBtn.addEventListener('click', () => {
    batchHistory.push(batchIndex);
    batchIndex++;
    renderBatchCard();
  });
  navDiv.appendChild(nextBtn);

  actionArea.appendChild(navDiv);
}

function renderBatchCard(): void {
  if (batchIndex >= batchCards.length) {
    showBatchResult();
    return;
  }

  const card = batchCards[batchIndex];
  batchWord.textContent = card.word;
  batchMeaning.textContent = card.meaning;
  // 释义默认隐藏，点"提示"才显示
  batchMeaning.style.display = 'none';
  batchMeaning.style.background = '';
  batchMeaning.style.padding = '';
  batchCurrent.textContent = String(batchIndex + 1);
  batchTotal.textContent = String(batchCards.length);
  batchCount.textContent = `共 ${batchCards.length} 个生词`;
}

function showBatchResult(): void {
  batchLearnArea.style.display = 'none';
  gameResult.style.display = 'flex';

  resultLevel.textContent = '📚 学习完成！';
  resultTotal.textContent = String(batchCards.length);
  // 由于 batchKnownBtn/batchUnknownBtn 已经逐词处理，没有全局计数器
  // 简化显示：显示完成
  resultKnown.textContent = '✅';
  resultUnknown.textContent = '✅';
  resultKnown.parentElement!.querySelector('span:first-child')!.textContent = '已处理';
  resultUnknown.parentElement!.querySelector('span:first-child')!.textContent = '已处理';

  // 保存结果通知
  chrome.runtime.sendMessage({
    type: 'RECORD_LEARNED',
    payload: { count: batchCards.length },
  }).catch(() => {});

  // 修改保存按钮文本
  saveResult.textContent = '🎉 完成，返回阅读';

  createConfetti();
}

// --- Event Listeners ---
startBtn.addEventListener('click', () => {
  // 从后台获取用户水平
  chrome.runtime.sendMessage(
    { type: 'GET_USER_LEVEL' },
    (response) => {
      state.level = (response?.data as string) || 'B1';
      // 清空已出词记录，开始新一局
      usedGameWords.clear();
      state.cards = getCardsForLevel(state.level, 30);
      for (const c of state.cards) usedGameWords.add(c.word.toLowerCase());
      state.currentIndex = 0;
      state.consecutiveCorrect = 0;
      state.totalCorrect = 0;
      state.totalIncorrect = 0;
      state.isFlipped = false;
      state.isComplete = false;
      state.mode = 'placement';

      gameIntro.style.display = 'none';
      cardArea.style.display = 'flex';
      gameResult.style.display = 'none';

      renderCurrentCard();
    });
  }
);

knownBtn.addEventListener('click', handleKnown);
unknownBtn.addEventListener('click', handleUnknown);
showMeaningBtn.addEventListener('click', handleShowMeaning);

saveResult.addEventListener('click', saveGameResult);
retryGame.addEventListener('click', () => {
  gameResult.style.display = 'none';
  gameIntro.style.display = 'flex';
  state = {
    level: state.level,
    cards: [],
    currentIndex: 0,
    consecutiveCorrect: 0,
    totalCorrect: 0,
    totalIncorrect: 0,
    isFlipped: false,
    isComplete: false,
    mode: 'placement',
  };
});

// Batch mode listeners (通过 addBatchNavButtons 动态创建)
// 旧按钮 batchKnownBtn/batchUnknownBtn 在 addBatchNavButtons 中被替换清除

// --- Listen for batch learning request ---
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'START_BATCH_LEARNING' && message.words) {
    const words: WordCard[] = message.words;
    startBatchLearning(words);
    sendResponse({ success: true });
    return true;
  }
  return false;
});

// --- Keyboard shortcuts ---
document.addEventListener('keydown', (e) => {
  if (state.isComplete) return;

  if (cardArea.style.display === 'flex' || cardArea.style.display === '') {
    if (e.key === 'k' || e.key === 'K' || e.key === '1') {
      e.preventDefault();
      handleKnown();
    } else if (e.key === 'u' || e.key === 'U' || e.key === '2') {
      e.preventDefault();
      handleUnknown();
    } else if (e.key === 'h' || e.key === 'H' || e.key === '3' || e.key === ' ') {
      e.preventDefault();
      handleShowMeaning();
    }
  }

  if (batchLearnArea.style.display === 'flex') {
    if (e.key === 'k' || e.key === 'K' || e.key === '1') {
      e.preventDefault();
      const btn = document.getElementById('batchKnownBtn2');
      if (btn) btn.click();
    } else if (e.key === 'u' || e.key === 'U' || e.key === '2') {
      e.preventDefault();
      const btn = document.getElementById('batchUnknownBtn2');
      if (btn) btn.click();
    } else if (e.key === 'ArrowLeft' || e.key === 'p' || e.key === 'P') {
      // 上一个
      e.preventDefault();
      const prevBtn = document.getElementById('batchPrevBtn');
      if (prevBtn) prevBtn.click();
    } else if (e.key === 'ArrowRight' || e.key === 'n' || e.key === 'N') {
      // 下一个
      e.preventDefault();
      const nextBtn = document.getElementById('batchNextBtn');
      if (nextBtn) nextBtn.click();
    } else if (e.key === 'h' || e.key === 'H' || e.key === '3' || e.key === ' ') {
      // 提示
      e.preventDefault();
      const hintBtn = document.getElementById('batchHintBtn');
      if (hintBtn) hintBtn.click();
    }
  }
});

// --- Initialize: Check for batch mode URL param ---
const urlParams = new URLSearchParams(window.location.search);
if (urlParams.get('mode') === 'batch') {
  // Try to get words from storage
  chrome.storage.local.get(['batchWords'], (result) => {
    if (result.batchWords && Array.isArray(result.batchWords) && result.batchWords.length > 0) {
      startBatchLearning(result.batchWords);
      // Clear batch words from storage
      chrome.storage.local.remove('batchWords');
    } else {
      // Fall back to placement mode
      gameIntro.style.display = 'flex';
    }
  });
} else {
  gameIntro.style.display = 'flex';
}
