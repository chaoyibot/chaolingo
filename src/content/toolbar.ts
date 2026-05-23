/**
 * ChaoLingo - Floating Toolbar
 * A draggable, semi-transparent floating toolbar that mounts in Shadow DOM.
 * Provides controls for translation toggle, level adjustment, and statistics.
 */

import { toggleTranslation, isAnnotationEnabled } from './annotator';

const TOOLBAR_ID = 'cl-toolbar-container';
const TOOLBAR_SHADOW_HOST_ID = 'cl-toolbar-host';

let shadowHost: HTMLElement | null = null;
let shadowRoot: ShadowRoot | null = null;
let toolbarElement: HTMLElement | null = null;
let isDragging = false;
let dragOffsetX = 0;
let dragOffsetY = 0;
let toolbarState = {
  x: 20,
  y: 80,
  expanded: false,
};

interface ToolbarCallbacks {
  onToggleTranslation: (enabled: boolean) => void;
  onLevelChange: (delta: number) => void;
  onOpenSidebar: () => void;
  onOpenSettings: () => void;
}

// ─── CSS (inlined for Shadow DOM isolation) ─────────────────────────────────

const TOOLBAR_CSS = `
:host {
  all: initial;
  display: block;
  position: fixed;
  z-index: 2147483647;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  font-size: 14px;
  line-height: 1.4;
  color: #333;
  user-select: none;
  -webkit-user-select: none;
}

.cl-toolbar {
  display: flex;
  flex-direction: column;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border-radius: 12px;
  padding: 6px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12), 0 1px 4px rgba(0, 0, 0, 0.08);
  border: 1px solid rgba(0, 0, 0, 0.06);
  cursor: grab;
  transition: width 0.2s ease, opacity 0.2s ease;
  min-width: 40px;
  align-items: center;
  gap: 2px;
}

.cl-toolbar:active {
  cursor: grabbing;
}

.cl-toolbar:hover {
  background: rgba(255, 255, 255, 0.98);
}

.cl-toolbar-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: none;
  background: transparent;
  border-radius: 8px;
  cursor: pointer;
  font-size: 16px;
  transition: background 0.15s ease, transform 0.1s ease;
  color: #555;
  position: relative;
}

.cl-toolbar-btn:hover {
  background: rgba(0, 0, 0, 0.06);
  transform: scale(1.05);
}

.cl-toolbar-btn:active {
  transform: scale(0.95);
}

.cl-toolbar-btn.active {
  background: rgba(59, 130, 246, 0.12);
  color: #2563eb;
}

.cl-toolbar-btn .cl-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  background: #ef4444;
  color: white;
  font-size: 10px;
  font-weight: 600;
  min-width: 16px;
  height: 16px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
  line-height: 1;
}

.cl-toolbar-divider {
  width: 24px;
  height: 1px;
  background: rgba(0, 0, 0, 0.08);
  margin: 2px 0;
}

.cl-toolbar-label {
  font-size: 10px;
  color: #999;
  text-align: center;
  padding: 2px 0;
}

.cl-toolbar .cl-tooltip {
  display: none;
  position: absolute;
  left: calc(100% + 8px);
  top: 50%;
  transform: translateY(-50%);
  background: rgba(0, 0, 0, 0.8);
  color: white;
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 4px;
  white-space: nowrap;
  pointer-events: none;
  z-index: 1;
}

.cl-toolbar-btn:hover .cl-tooltip {
  display: block;
}

/* Minimized state */
.cl-toolbar.minimized .cl-toolbar-btn:not(.cl-drag-handle) {
  display: none;
}

.cl-toolbar.minimized {
  padding: 4px;
  min-width: 32px;
}

.cl-toolbar.minimized .cl-toolbar-divider {
  display: none;
}

/* Level display */
.cl-level-display {
  font-size: 11px;
  font-weight: 700;
  color: #2563eb;
  text-align: center;
  line-height: 1;
  padding: 2px 0;
}

/* Count display */
.cl-unknown-count {
  font-size: 11px;
  font-weight: 600;
  color: #ef4444;
  text-align: center;
}
`;

// ─── Initialization ─────────────────────────────────────────────────────────

/**
 * Initialize and inject the floating toolbar into the page.
 */
export function injectToolbar(callbacks: ToolbarCallbacks): HTMLElement {
  // Remove existing toolbar if any
  removeToolbar();

  // Create shadow DOM host
  shadowHost = document.createElement('div');
  shadowHost.id = TOOLBAR_SHADOW_HOST_ID;
  document.body.appendChild(shadowHost);

  shadowRoot = shadowHost.attachShadow({ mode: 'closed' });

  // Inject styles
  const style = document.createElement('style');
  style.textContent = TOOLBAR_CSS;
  shadowRoot.appendChild(style);

  // Create toolbar element
  toolbarElement = document.createElement('div');
  toolbarElement.className = 'cl-toolbar';
  toolbarElement.style.position = 'fixed';
  toolbarElement.style.left = `${toolbarState.x}px`;
  toolbarElement.style.top = `${toolbarState.y}px`;
  shadowRoot.appendChild(toolbarElement);

  // Build toolbar UI
  buildToolbarUI(toolbarElement, callbacks);

  // Restore saved position from localStorage
  restorePosition();

  // Setup drag behavior
  setupDragBehavior(toolbarElement);

  // Auto-avoid fixed navigation bars at top
  autoAvoidFixedNav(toolbarElement);

  return toolbarElement;
}

/**
 * Remove the toolbar from the DOM.
 */
export function removeToolbar(): void {
  const existing = document.getElementById(TOOLBAR_SHADOW_HOST_ID);
  if (existing) {
    existing.remove();
  }
  shadowHost = null;
  shadowRoot = null;
  toolbarElement = null;
}

/**
 * Update the unknown word count badge on the toolbar.
 */
export function updateUnknownCount(count: number): void {
  if (!toolbarElement) return;
  const badge = toolbarElement.querySelector('.cl-badge');
  if (badge) {
    badge.textContent = String(count);
    (badge as HTMLElement).style.display = count > 0 ? 'flex' : 'none';
  }

  const countDisplay = toolbarElement.querySelector('.cl-unknown-count');
  if (countDisplay) {
    countDisplay.textContent = `生词 ${count}`;
  }
}

/**
 * Update the displayed level.
 */
export function updateLevel(level: string): void {
  if (!toolbarElement) return;
  const levelDisplay = toolbarElement.querySelector('.cl-level-display');
  if (levelDisplay) {
    levelDisplay.textContent = level;
  }
}

/**
 * Set the translation toggle state.
 */
export function setToggleState(enabled: boolean): void {
  if (!toolbarElement) return;
  const toggleBtn = toolbarElement.querySelector('.cl-toggle-btn');
  if (toggleBtn) {
    toggleBtn.classList.toggle('active', enabled);
    toggleBtn.setAttribute('data-enabled', String(enabled));
  }
}

// ─── Internal UI Building ───────────────────────────────────────────────────

function buildToolbarUI(container: HTMLElement, callbacks: ToolbarCallbacks): void {
  // Minimize button (drag handle area)
  const minimizeBtn = createButton('📌', '收起/展开');
  minimizeBtn.classList.add('cl-drag-handle');
  container.appendChild(minimizeBtn);

  container.appendChild(createDivider());

  // Translation toggle
  const toggleBtn = createButton('🔤', '翻译开关');
  toggleBtn.classList.add('cl-toggle-btn', 'active');
  toggleBtn.setAttribute('data-enabled', 'true');
  toggleBtn.addEventListener('click', () => {
    const enabled = toggleBtn.getAttribute('data-enabled') === 'true' ? false : true;
    toggleBtn.classList.toggle('active', enabled);
    toggleBtn.setAttribute('data-enabled', String(enabled));
    callbacks.onToggleTranslation(enabled);
  });
  container.appendChild(toggleBtn);

  container.appendChild(createDivider());

  // Level down
  const levelDownBtn = createButton('➖', '降低水平');
  levelDownBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    callbacks.onLevelChange(-1);
  });
  container.appendChild(levelDownBtn);

  // Level display
  const levelDisplay = document.createElement('div');
  levelDisplay.className = 'cl-level-display';
  levelDisplay.textContent = 'B1';
  levelDisplay.title = '当前词汇水平';
  container.appendChild(levelDisplay);

  // Level up
  const levelUpBtn = createButton('➕', '提高水平');
  levelUpBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    callbacks.onLevelChange(1);
  });
  container.appendChild(levelUpBtn);

  container.appendChild(createDivider());

  // Unknown word count
  const countDisplay = document.createElement('div');
  countDisplay.className = 'cl-unknown-count';
  countDisplay.textContent = '生词 0';
  countDisplay.style.cursor = 'pointer';
  countDisplay.title = '本页生词数';
  countDisplay.addEventListener('click', () => {
    callbacks.onOpenSidebar();
  });
  container.appendChild(countDisplay);

  // Badge overlay on the count area
  const badge = document.createElement('span');
  badge.className = 'cl-badge';
  badge.textContent = '0';
  badge.style.display = 'none';
  container.appendChild(badge);

  container.appendChild(createDivider());

  // Open sidebar button
  const sidebarBtn = createButton('📋', '打开侧边栏');
  sidebarBtn.addEventListener('click', () => {
    callbacks.onOpenSidebar();
  });
  container.appendChild(sidebarBtn);

  // Settings button
  const settingsBtn = createButton('⚙️', '设置');
  settingsBtn.addEventListener('click', () => {
    callbacks.onOpenSettings();
  });
  container.appendChild(settingsBtn);
}

function createButton(icon: string, tooltip: string): HTMLElement {
  const btn = document.createElement('button');
  btn.className = 'cl-toolbar-btn';
  btn.textContent = icon;
  btn.title = tooltip;

  const tip = document.createElement('span');
  tip.className = 'cl-tooltip';
  tip.textContent = tooltip;
  btn.appendChild(tip);

  return btn;
}

function createDivider(): HTMLElement {
  const div = document.createElement('div');
  div.className = 'cl-toolbar-divider';
  return div;
}

// ─── Drag Behavior ──────────────────────────────────────────────────────────

function setupDragBehavior(el: HTMLElement): void {
  const dragHandle = el.querySelector('.cl-drag-handle') as HTMLElement;
  if (!dragHandle) {
    // Use the whole toolbar as drag handle
    el.addEventListener('mousedown', onDragStart);
  } else {
    dragHandle.addEventListener('mousedown', onDragStart);
  }

  function onDragStart(e: MouseEvent) {
    if (!toolbarElement) return;
    isDragging = true;
    dragOffsetX = e.clientX - toolbarElement.getBoundingClientRect().left;
    dragOffsetY = e.clientY - toolbarElement.getBoundingClientRect().top;

    document.addEventListener('mousemove', onDragMove);
    document.addEventListener('mouseup', onDragEnd);
    e.preventDefault();
  }

  function onDragMove(e: MouseEvent) {
    if (!isDragging || !toolbarElement) return;

    let x = e.clientX - dragOffsetX;
    let y = e.clientY - dragOffsetY;

    // Keep within viewport
    const rect = toolbarElement.getBoundingClientRect();
    const maxX = window.innerWidth - rect.width;
    const maxY = window.innerHeight - rect.height;
    x = Math.max(0, Math.min(x, maxX));
    y = Math.max(0, Math.min(y, maxY));

    toolbarElement.style.left = `${x}px`;
    toolbarElement.style.top = `${y}px`;

    // Save position
    toolbarState.x = x;
    toolbarState.y = y;
    savePosition();
  }

  function onDragEnd() {
    isDragging = false;
    document.removeEventListener('mousemove', onDragMove);
    document.removeEventListener('mouseup', onDragEnd);
  }
}

// ─── Position Persistence ───────────────────────────────────────────────────

const POSITION_KEY = 'cl-toolbar-position';

function savePosition(): void {
  try {
    localStorage.setItem(POSITION_KEY, JSON.stringify({
      x: toolbarState.x,
      y: toolbarState.y,
    }));
  } catch {
    // localStorage may not be available
  }
}

function restorePosition(): void {
  try {
    const saved = localStorage.getItem(POSITION_KEY);
    if (saved) {
      const pos = JSON.parse(saved);
      toolbarState.x = pos.x ?? toolbarState.x;
      toolbarState.y = pos.y ?? toolbarState.y;
    }
  } catch {
    // Ignore parse errors
  }
}

// ─── Auto-avoid Fixed Navigation ────────────────────────────────────────────

function autoAvoidFixedNav(el: HTMLElement): void {
  // Find fixed-position elements at the top of the page
  const fixedElements = document.querySelectorAll('*');
  let maxBottom = 0;

  for (const element of fixedElements) {
    if (element instanceof HTMLElement) {
      const style = window.getComputedStyle(element);
      if (style.position === 'fixed' || style.position === 'sticky') {
        const rect = element.getBoundingClientRect();
        if (rect.top === 0 && rect.bottom > 0 && rect.bottom < 200) {
          maxBottom = Math.max(maxBottom, rect.bottom);
        }
      }
    }
  }

  if (maxBottom > 0) {
    // Offset toolbar below the fixed nav
    const currentY = parseInt(el.style.top, 10) || toolbarState.y;
    if (currentY < maxBottom + 10) {
      const newY = maxBottom + 10;
      el.style.top = `${newY}px`;
      toolbarState.y = newY;
      savePosition();
    }
  }
}
