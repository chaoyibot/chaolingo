/**
 * ChaoLingo - Sidebar Panel
 * A slide-in panel from the right side of the page, displaying unknown words
 * found on the current page with their translations.
 * Uses Shadow DOM to avoid style conflicts.
 */

const SIDEBAR_HOST_ID = 'cl-sidebar-host';
const SIDEBAR_WIDTH = 360;
const SIDEBAR_ANIMATION_DURATION = 250; // ms

let sidebarHost: HTMLElement | null = null;
let sidebarRoot: ShadowRoot | null = null;
let sidebarPanel: HTMLElement | null = null;
let isSidebarOpen = false;
let sidebarWords: Array<{ word: string; translation: string }> = [];
let knownWords: Set<string> = new Set();

interface SidebarCallbacks {
  onAddKnownWord: (word: string) => void;
  onRemoveKnownWord: (word: string) => void;
  onClose: () => void;
}

// ─── CSS ─────────────────────────────────────────────────────────────────────

const SIDEBAR_CSS = `
:host {
  all: initial;
  display: block;
  position: fixed;
  top: 0;
  right: 0;
  z-index: 2147483646;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  font-size: 14px;
  line-height: 1.5;
  color: #333;
}

.cl-sidebar-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.3);
  opacity: 0;
  transition: opacity ${SIDEBAR_ANIMATION_DURATION}ms ease;
  pointer-events: none;
  z-index: 1;
}

.cl-sidebar-overlay.open {
  opacity: 1;
  pointer-events: auto;
}

.cl-sidebar {
  position: fixed;
  top: 0;
  right: -${SIDEBAR_WIDTH}px;
  width: ${SIDEBAR_WIDTH}px;
  height: 100%;
  background: white;
  box-shadow: -4px 0 24px rgba(0, 0, 0, 0.15);
  transition: right ${SIDEBAR_ANIMATION_DURATION}ms cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  z-index: 2;
}

.cl-sidebar.open {
  right: 0;
}

.cl-sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e5e7eb;
  background: #f9fafb;
  flex-shrink: 0;
}

.cl-sidebar-title {
  font-size: 16px;
  font-weight: 700;
  color: #111827;
  margin: 0;
}

.cl-sidebar-close {
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  border-radius: 6px;
  cursor: pointer;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
  transition: background 0.15s;
}

.cl-sidebar-close:hover {
  background: rgba(0, 0, 0, 0.06);
}

.cl-sidebar-stats {
  display: flex;
  gap: 12px;
  padding: 12px 20px;
  background: #f3f4f6;
  border-bottom: 1px solid #e5e7eb;
  flex-shrink: 0;
}

.cl-sidebar-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
}

.cl-sidebar-stat-value {
  font-size: 18px;
  font-weight: 700;
  color: #2563eb;
}

.cl-sidebar-stat-label {
  font-size: 11px;
  color: #6b7280;
  margin-top: 2px;
}

.cl-sidebar-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px 0;
}

.cl-sidebar-list::-webkit-scrollbar {
  width: 6px;
}

.cl-sidebar-list::-webkit-scrollbar-thumb {
  background: #d1d5db;
  border-radius: 3px;
}

.cl-sidebar-list::-webkit-scrollbar-track {
  background: transparent;
}

.cl-sidebar-empty {
  padding: 40px 20px;
  text-align: center;
  color: #9ca3af;
  font-size: 14px;
}

.cl-word-item {
  display: flex;
  align-items: center;
  padding: 10px 20px;
  gap: 10px;
  border-bottom: 1px solid #f3f4f6;
  transition: background 0.15s;
}

.cl-word-item:hover {
  background: #f9fafb;
}

.cl-word-item.removing {
  opacity: 0;
  transform: translateX(30px);
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.cl-word-text {
  flex: 1;
  min-width: 0;
}

.cl-word-main {
  font-weight: 600;
  font-size: 14px;
  color: #111827;
}

.cl-word-translation {
  font-size: 12px;
  color: #6b7280;
  margin-top: 2px;
}

.cl-word-actions {
  display: flex;
  gap: 4px;
  flex-shrink: 0;
}

.cl-word-btn {
  padding: 4px 10px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background: white;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.15s;
  color: #374151;
  white-space: nowrap;
}

.cl-word-btn:hover {
  background: #f3f4f6;
  border-color: #9ca3af;
}

.cl-word-btn.known {
  background: #dbeafe;
  border-color: #93c5fd;
  color: #2563eb;
}

.cl-word-btn.known:hover {
  background: #bfdbfe;
}

.cl-word-btn.unknown {
  background: #fef2f2;
  border-color: #fca5a5;
  color: #dc2626;
}

.cl-sidebar-footer {
  padding: 12px 20px;
  border-top: 1px solid #e5e7eb;
  background: #f9fafb;
  flex-shrink: 0;
}

.cl-sidebar-footer-btn {
  width: 100%;
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  background: #2563eb;
  color: white;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
  text-align: center;
}

.cl-sidebar-footer-btn:hover {
  background: #1d4ed8;
}

.cl-sidebar-footer-btn.secondary {
  background: transparent;
  color: #6b7280;
  border: 1px solid #d1d5db;
  margin-top: 6px;
}

.cl-sidebar-footer-btn.secondary:hover {
  background: #f3f4f6;
}
`;

// ─── Initialization ─────────────────────────────────────────────────────────

/**
 * Initialize and inject the sidebar into the page.
 */
export function injectSidebar(callbacks: SidebarCallbacks): HTMLElement {
  // Remove existing sidebar
  removeSidebar();

  // Create overlay
  const overlay = document.createElement('div');
  overlay.className = 'cl-sidebar-overlay';

  // Create host
  sidebarHost = document.createElement('div');
  sidebarHost.id = SIDEBAR_HOST_ID;
  document.body.appendChild(sidebarHost);

  sidebarRoot = sidebarHost.attachShadow({ mode: 'closed' });

  // Inject styles
  const style = document.createElement('style');
  style.textContent = SIDEBAR_CSS;
  sidebarRoot.appendChild(style);

  // Create sidebar panel
  sidebarPanel = document.createElement('div');
  sidebarPanel.className = 'cl-sidebar';
  sidebarRoot.appendChild(sidebarPanel);

  // Overlay click to close
  overlay.addEventListener('click', () => {
    closeSidebar();
    callbacks.onClose();
  });
  sidebarRoot.appendChild(overlay);

  // Build sidebar content
  buildSidebarUI(sidebarPanel, callbacks);

  return sidebarPanel;
}

/**
 * Remove the sidebar from the DOM.
 */
export function removeSidebar(): void {
  const existing = document.getElementById(SIDEBAR_HOST_ID);
  if (existing) {
    existing.remove();
  }
  sidebarHost = null;
  sidebarRoot = null;
  sidebarPanel = null;
  isSidebarOpen = false;
}

/**
 * Open the sidebar with a slide-in animation.
 */
export function openSidebar(): void {
  if (isSidebarOpen || !sidebarPanel) return;
  isSidebarOpen = true;

  sidebarPanel.classList.add('open');

  const overlay = sidebarRoot?.querySelector('.cl-sidebar-overlay');
  if (overlay) {
    overlay.classList.add('open');
  }
}

/**
 * Close the sidebar with a slide-out animation.
 */
export function closeSidebar(): void {
  if (!isSidebarOpen || !sidebarPanel) return;
  isSidebarOpen = false;

  sidebarPanel.classList.remove('open');

  const overlay = sidebarRoot?.querySelector('.cl-sidebar-overlay');
  if (overlay) {
    overlay.classList.remove('open');
  }
}

/**
 * Toggle sidebar open/close.
 */
export function toggleSidebar(): void {
  if (isSidebarOpen) {
    closeSidebar();
  } else {
    openSidebar();
  }
}

/**
 * Update the word list displayed in the sidebar.
 */
export function updateSidebarWords(
  words: Array<{ word: string; translation: string }>,
  known: Set<string>
): void {
  sidebarWords = words;
  knownWords = known;

  if (!sidebarPanel) return;

  // Update list
  const list = sidebarPanel.querySelector('.cl-sidebar-list');
  if (list) {
    list.innerHTML = '';
    renderWordList(list);
  }

  // Update stats
  updateStats();
}

/**
 * Update the known words set and refresh the word list display.
 */
export function setKnownWords(known: Set<string>): void {
  knownWords = known;
  if (!sidebarPanel) return;

  const list = sidebarPanel.querySelector('.cl-sidebar-list');
  if (list) {
    list.innerHTML = '';
    renderWordList(list);
  }
  updateStats();
}

// ─── Internal State ─────────────────────────────────────────────────────────

let sidebarCallbacks: SidebarCallbacks = {
  onAddKnownWord: () => {},
  onRemoveKnownWord: () => {},
  onClose: () => {},
};

// ─── Internal UI ────────────────────────────────────────────────────────────

function buildSidebarUI(panel: HTMLElement, callbacks: SidebarCallbacks): void {
  sidebarCallbacks = callbacks;
  // Header
  const header = document.createElement('div');
  header.className = 'cl-sidebar-header';
  header.innerHTML = `
    <h2 class="cl-sidebar-title">📖 本页生词</h2>
    <button class="cl-sidebar-close" title="关闭侧边栏">✕</button>
  `;
  header.querySelector('.cl-sidebar-close')!.addEventListener('click', () => {
    closeSidebar();
    callbacks.onClose();
  });
  panel.appendChild(header);

  // Stats bar
  const stats = document.createElement('div');
  stats.className = 'cl-sidebar-stats';
  stats.innerHTML = `
    <div class="cl-sidebar-stat">
      <span class="cl-sidebar-stat-value" id="cl-stat-unknown">0</span>
      <span class="cl-sidebar-stat-label">生词</span>
    </div>
    <div class="cl-sidebar-stat">
      <span class="cl-sidebar-stat-value" id="cl-stat-known">0</span>
      <span class="cl-sidebar-stat-label">熟词</span>
    </div>
    <div class="cl-sidebar-stat">
      <span class="cl-sidebar-stat-value" id="cl-stat-total">0</span>
      <span class="cl-sidebar-stat-label">合计</span>
    </div>
  `;
  panel.appendChild(stats);

  // Word list
  const list = document.createElement('div');
  list.className = 'cl-sidebar-list';
  panel.appendChild(list);

  // Footer
  const footer = document.createElement('div');
  footer.className = 'cl-sidebar-footer';
  footer.innerHTML = `
    <button class="cl-sidebar-footer-btn" id="cl-sidebar-export">📤 导出生词</button>
    <button class="cl-sidebar-footer-btn secondary" id="cl-sidebar-import-game">🎴 导入到游戏</button>
  `;
  footer.querySelector('#cl-sidebar-export')?.addEventListener('click', () => {
    exportWords();
  });
  footer.querySelector('#cl-sidebar-import-game')?.addEventListener('click', () => {
    importToGame();
  });
  panel.appendChild(footer);
}

function renderWordList(list: Element): void {
  if (sidebarWords.length === 0) {
    list.innerHTML = '<div class="cl-sidebar-empty">🎉 本页没有生词</div>';
    return;
  }

  // 去重：同一个词只显示一次
  const seen = new Set<string>();
  const uniqueWords: Array<{ word: string; translation: string }> = [];
  for (const w of sidebarWords) {
    const key = w.word.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      uniqueWords.push(w);
    }
  }

  for (const { word, translation } of uniqueWords) {
    // 熟词不显示在生词列表里
    if (knownWords.has(word.toLowerCase())) continue;

    const item = document.createElement('div');
    item.className = 'cl-word-item';

    const wordHtml = `
      <div class="cl-word-text">
        <div class="cl-word-main">${escapeHtml(word)}</div>
        <div class="cl-word-translation">${escapeHtml(translation)}</div>
      </div>
      <div class="cl-word-actions">
        <button class="cl-word-btn" data-word="${word}">➕ 熟词</button>
      </div>
    `;
    item.innerHTML = wordHtml;

    // Add button handler
    const btn = item.querySelector('.cl-word-btn') as HTMLElement;
    btn?.addEventListener('click', () => {
      // 加入熟词库
      knownWords.add(word.toLowerCase());
      if (typeof sidebarCallbacks?.onAddKnownWord === 'function') {
        sidebarCallbacks.onAddKnownWord(word.toLowerCase());
      }
      // 从列表中移除该项
      item.classList.add('removing');
      setTimeout(() => {
        item.remove();
        updateStats();
      }, 200);
    });

    list.appendChild(item);
  }
}

function updateStats(): void {
  if (!sidebarPanel) return;

  const unknownEl = sidebarRoot?.getElementById('cl-stat-unknown');
  const knownEl = sidebarRoot?.getElementById('cl-stat-known');
  const totalEl = sidebarRoot?.getElementById('cl-stat-total');

  // 统计去重后的生词数量
  const seen = new Set<string>();
  for (const w of sidebarWords) {
    seen.add(w.word.toLowerCase());
  }
  const uniqueUnknown = seen.size;

  if (unknownEl) unknownEl.textContent = String(uniqueUnknown);
  if (knownEl) knownEl.textContent = String(knownWords.size);
  if (totalEl) totalEl.textContent = String(uniqueUnknown + knownWords.size);
}



function exportWords(): void {
  if (sidebarWords.length === 0) return;

  const text = sidebarWords
    .map((w) => `${w.word}\t${w.translation}`)
    .join('\n');

  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `chaolingo-words-${new Date().toISOString().slice(0, 10)}.tsv`;
  a.click();
  URL.revokeObjectURL(url);
}

function importToGame(): void {
  if (sidebarWords.length === 0) return;

  // 去重后发送给后台打开游戏
  const seen = new Set<string>();
  const words: Array<{ word: string; meaning: string; example: string; level: string }> = [];
  for (const w of sidebarWords) {
    const key = w.word.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      words.push({
        word: w.word,
        meaning: w.translation,
        example: '',
        level: 'B1',
      });
    }
  }

  // 通过后台打开游戏（content script 没有 tabs.create 权限）
  chrome.runtime.sendMessage({
    type: 'OPEN_BATCH_GAME',
    payload: { words },
  });
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
