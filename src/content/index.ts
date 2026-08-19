/**
 * ChaoLingo - Content Script Entry Point
 * Fixed: MutationObserver no longer loops on self-modifications
 */
import { traverseTextNodes, extractWords, getPageWordFrequencies } from './dom-engine';
import {
  annotateBatch,
  removeAnnotations,
  toggleTranslation,
  isAnnotationEnabled,
} from './annotator';
import {
  injectToolbar,
  updateUnknownCount,
  updateLevel,
  setToggleState,
} from './toolbar';
import {
  injectSidebar,
  openSidebar,
  closeSidebar,
  updateSidebarWords,
} from './sidebar';

// ─── Global State ───────────────────────────────────────────────────────────

let currentLevel = 'B1';
let knownWords = new Set<string>();
let unknownWordMap = new Map<string, string>(); // word → translation
let pageUnknownWords: Array<{ word: string; translation: string }> = [];
let isInitialized = false;
let isAnalyzing = false;
let lastAnalysisHash = ''; // 防重复
let mutationObserver: MutationObserver | null = null;

// ─── Initialization ─────────────────────────────────────────────────────────

async function initialize(): Promise<void> {
  if (isInitialized) return;
  isInitialized = true;

  console.log('[ChaoLingo] Content script initializing...');

  try {
    const levelResponse = await sendMessage('GET_USER_LEVEL');
    if (levelResponse?.data) {
      currentLevel = levelResponse.data as string;
    }

    const knownResponse = await sendMessage('GET_KNOWN_WORDS');
    if (knownResponse?.data) {
      knownWords = new Set((knownResponse.data as string[]).map((w) => w.toLowerCase()));
    }

    await analyzePage();
    injectUI();
    // 等待侧边栏创建后再更新数据
    updateSidebarWords(pageUnknownWords, knownWords);
    setupMutationObserver();

    console.log('[ChaoLingo] Content script initialized successfully');
  } catch (err) {
    console.error('[ChaoLingo] Initialization error:', err);
  }
}

// ─── Page Analysis ──────────────────────────────────────────────────────────

/**
 * 计算页面文本的 hash，用于检测页面内容是否真的变了
 */
function computePageHash(): string {
  // 只取 body 中可见文本的前 200 字符作为 hash
  const nodes = traverseTextNodes(document.body);
  let text = '';
  for (const { text: t } of nodes) {
    text += t;
    if (text.length > 200) break;
  }
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    const chr = text.charCodeAt(i);
    hash = ((hash << 5) - hash) + chr;
    hash |= 0;
  }
  return String(hash);
}

async function analyzePage(): Promise<void> {
  if (isAnalyzing) return;
  isAnalyzing = true;

  try {
    const freqMap = getPageWordFrequencies(document.body);
    const allWords = Array.from(freqMap.keys());

    if (allWords.length === 0) {
      return;
    }

    const response = await sendMessage('ANALYZE_PAGE', { wordList: allWords });

    if (!response?.success) {
      console.warn('[ChaoLingo] Page analysis failed:', response?.error);
      return;
    }

    const data = response.data as {
      unknownWords: Array<{ word: string; translation: string }>;
      knownWords: string[];
      knownCount: number;
      unknownCount: number;
    };

    pageUnknownWords = data.unknownWords;
    unknownWordMap = new Map(
      data.unknownWords.map((w) => [w.word.toLowerCase(), w.translation])
    );

    // 工具栏徽章：用去重后且排除已知词的计数
    const uniqueUnknown = getUniqueUnknownCount(data.unknownWords, knownWords);
    updateUnknownCount(uniqueUnknown);

    // 把分析结果存到 storage 供 dashboard 读取
    chrome.storage.local.set({
      chaoPageAnalysis: {
        totalWords: allWords.length,
        uniqueWords: freqMap.size,
        knownWords: data.knownWords.length,
        unknownWords: data.unknownWords.length,
        suggestedLevel: currentLevel,
        coveragePercent: allWords.length > 0
          ? Math.round((data.knownWords.length / freqMap.size) * 100)
          : 100,
        distribution: {},
        words: [
          ...data.knownWords.map((w: string) => ({ word: w, meaning: '', level: '', isKnown: true, count: freqMap.get(w) || 1 })),
          ...data.unknownWords.map((w) => ({ word: w.word, meaning: w.translation, level: '', isKnown: false, count: freqMap.get(w.word) || 1 })),
        ],
      },
    });

    console.log(`[ChaoLingo] Page analyzed: ${data.knownCount} known, ${data.unknownCount} unknown`);

    // 修复：分析完成后统一刷新页面标注（覆盖首次加载/水平变化/页面内容变化三条路径）
    if (isAnnotationEnabled()) {
      applyAnnotations();
    }

    // 修复：分析+标注完成后，把 lastAnalysisHash 更新为“标注后”的页面 hash。
    // 否则标注动作本身（splitText/replaceWith）触发的 MutationObserver 会把
    // hash 与标注前的 H0 对比，误判为页面内容变化，导致反复重分析+重标注循环。
    lastAnalysisHash = computePageHash();
  } catch (err) {
    console.error('[ChaoLingo] analyzePage error:', err);
  } finally {
    isAnalyzing = false;
  }
}

function applyAnnotations(): void {
  // 修复：增量标注 —— 不再先 removeAnnotations() 全量删除再重建（那会导致
  // 页面在每次重分析时“一闪一闪/一跳一跳”）。已标注的节点由 annotatedNodes
  // WeakSet 保护，重复调用只补标新出现的文本节点。
  if (pageUnknownWords.length === 0) return;

  const textNodes = traverseTextNodes(document.body);
  const annotations: Array<{ node: Text; word: string; translation: string }> = [];

  for (const { node, text } of textNodes) {
    // 跳过已标注过的节点（annotator 内部用 WeakSet 兜底，这里先过滤减少无用遍历）
    const words = extractWords(text);
    const processed = new Set<string>();

    for (const word of words) {
      const lower = word.toLowerCase();
      if (processed.has(lower)) continue;
      processed.add(lower);

      if (!knownWords.has(lower) && unknownWordMap.has(lower)) {
        annotations.push({
          node,
          word,
          translation: unknownWordMap.get(lower) || '',
        });
      }
    }
  }

  annotateBatch(annotations);
}

// ─── UI Injection ───────────────────────────────────────────────────────────

function injectUI(): void {
  injectToolbar({
    onToggleTranslation: (enabled: boolean) => {
      toggleTranslation(enabled);
      if (enabled) {
        applyAnnotations();
      } else {
        removeAnnotations();
      }
    },
    onLevelChange: async (delta: number) => {
      const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
      const currentIdx = levels.indexOf(currentLevel);
      if (currentIdx === -1) return;

      const newIdx = Math.max(0, Math.min(levels.length - 1, currentIdx + delta));
      if (newIdx !== currentIdx) {
        currentLevel = levels[newIdx];
        await sendMessage('SET_USER_LEVEL', { level: currentLevel });
        updateLevel(currentLevel);
        await analyzePage(); // analyzePage 内部会统一刷新标注
      }
    },
    onOpenSidebar: () => {
      openSidebar();
    },
    onOpenSettings: () => {
      chrome.runtime.sendMessage({ type: 'OPEN_POPUP' });
    },
  });

  injectSidebar({
    onAddKnownWord: async (word: string) => {
      await sendMessage('ADD_KNOWN_WORD', { word });
      knownWords.add(word.toLowerCase());
      reannotatePage();
    },
    onRemoveKnownWord: async (word: string) => {
      knownWords.delete(word.toLowerCase());
      reannotatePage();
    },
    onClose: () => {
      closeSidebar();
    },
  });
  // 设置初始状态 - 与 annotator 默认值一致（默认开启翻译）
  updateLevel(currentLevel);
  setToggleState(true);
}

// ─── Mutation Observer (fixed) ─────────────────────────────────────────────

function setupMutationObserver(): void {
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;

  mutationObserver = new MutationObserver((mutations) => {
    // 关键修复：检测是否只是我们自己的标注元素的改动
    const onlyOurChanges = mutations.every((m) => {
      // 检查所有被改动的节点是否属于我们的注释元素
      const target = m.target;
      if (target instanceof Element) {
        if (target.closest('.cl-annotation, .cl-translation, .cl-ruby, .cl-toolbar, .cl-sidebar, .cl-sidebar-overlay')) {
          return true;
        }
      }
      if (target instanceof Text && target.parentElement) {
        if (target.parentElement.closest('.cl-annotation, .cl-translation, .cl-ruby')) {
          return true;
        }
      }
      // 检查新增的节点
      if (m.type === 'childList') {
        for (const node of m.addedNodes) {
          if (node instanceof Element) {
            if (!node.closest('.cl-annotation, .cl-translation, .cl-ruby, .cl-toolbar, .cl-sidebar, .cl-sidebar-overlay')) {
              // 有非我们的节点被添加，说明页面内容变了
              if (node.nodeType === Node.ELEMENT_NODE || node.nodeType === Node.TEXT_NODE) {
                // 检查是否真是新的文本内容
                if (node.textContent && node.textContent.trim().length > 0) {
                  return false;
                }
              }
            }
          } else if (node instanceof Text) {
            if (node.textContent && node.textContent.trim().length > 0) {
              return false;
            }
          }
        }
      }
      return true;
    });

    // 只有页面内容真的变了才重新分析（不是我们自己的标注改动）
    if (!onlyOurChanges) {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        // 再检查一次页面 hash 是否真的变了，防止因 normalization 等操作误触
        const currentHash = computePageHash();
        if (currentHash !== lastAnalysisHash) {
          lastAnalysisHash = currentHash;
          analyzePage();
        }
      }, 1500); // 加长 debounce 到 1.5s
    }
  });

  // 初始化页面 hash
  lastAnalysisHash = computePageHash();

  mutationObserver.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
  });
}

async function reannotatePage(): Promise<void> {
  if (isAnnotationEnabled()) {
    removeAnnotations();
    applyAnnotations();
  }
  updateSidebarWords(pageUnknownWords, knownWords);
  // 工具栏和侧边栏统一用同一个计数
  const uniqueCount = getUniqueUnknownCount(pageUnknownWords, knownWords);
  updateUnknownCount(uniqueCount);
}

/**
 * 计算去重后且排除已知词的生词数量（工具栏和侧边栏统一用这个）
 */
function getUniqueUnknownCount(
  words: Array<{ word: string; translation: string }>,
  known: Set<string>
): number {
  const seen = new Set<string>();
  for (const w of words) {
    const key = w.word.toLowerCase();
    if (!known.has(key) && !seen.has(key)) {
      seen.add(key);
    }
  }
  return seen.size;
}

// ─── Message Utilities ──────────────────────────────────────────────────────

function sendMessage(
  type: string,
  payload?: Record<string, unknown>
): Promise<{ success: boolean; data?: unknown; error?: string } | null> {
  return new Promise((resolve) => {
    try {
      chrome.runtime.sendMessage({ type, payload }, (response) => {
        if (chrome.runtime.lastError) {
          console.warn('[ChaoLingo] Message error:', chrome.runtime.lastError.message);
          resolve(null);
        } else {
          resolve(response);
        }
      });
    } catch (err) {
      console.warn('[ChaoLingo] Send message failed:', err);
      resolve(null);
    }
  });
}

// ─── Listen for Messages from Background ────────────────────────────────────

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  const { type, payload } = message;

  switch (type) {
    case 'PAGE_ANALYZE':
      analyzePage().then(() => sendResponse({ success: true }));
      return true;

    case 'PAGE_GET_ANALYSIS':
      // 直接返回当前页面分析数据（供 dashboard 使用）
      sendResponse({
        success: true,
        data: {
          unknownWords: pageUnknownWords,
          knownWords: Array.from(knownWords),
        },
      });
      break;

    case 'PAGE_REANNOTATE':
      reannotatePage();
      sendResponse({ success: true });
      break;

    case 'PAGE_TOGGLE_TRANSLATION': {
      const enabled = payload?.enabled as boolean | undefined;
      toggleTranslation(enabled !== undefined ? enabled : !isAnnotationEnabled());
      if (isAnnotationEnabled()) {
        applyAnnotations();
      } else {
        removeAnnotations();
      }
      setToggleState(isAnnotationEnabled());
      sendResponse({ success: true, data: isAnnotationEnabled() });
      break;
    }

    case 'PAGE_OPEN_SIDEBAR':
      openSidebar();
      sendResponse({ success: true });
      break;

    case 'PAGE_CLOSE_SIDEBAR':
      closeSidebar();
      sendResponse({ success: true });
      break;

    case 'PAGE_UPDATE_STATE': {
      const { known, level } = payload || {};
      if (known) knownWords = new Set((known as string[]).map((w: string) => w.toLowerCase()));
      if (level) currentLevel = level as string;
      updateLevel(currentLevel);
      reannotatePage().then(() => sendResponse({ success: true }));
      return true;
    }

    default:
      break;
  }
});

// ─── Boot ───────────────────────────────────────────────────────────────────

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initialize);
} else {
  initialize();
}

// 注意：移除了重复的 window.addEventListener('load', ...)，已经初始化过了
