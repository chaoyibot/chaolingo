/**
 * ChaoLingo - Floating Toolbar
 * A draggable floating toolbar in Shadow DOM.
 * Fixed: expand/collapse toggle + proper drag-to-any-position
 */

import { toggleTranslation, isAnnotationEnabled } from './annotator';

const TOOLBAR_SHADOW_HOST_ID = 'cl-toolbar-host';

let shadowHost: HTMLElement | null = null;
let shadowRoot: ShadowRoot | null = null;
let toolbarEl: HTMLElement | null = null;
let isDragging = false;
let dragOffX = 0;
let dragOffY = 0;
let isMinimized = false;

// ─── Saved Position ──────────────────────────────────────────────────────────
const POS_KEY = 'cl-toolbar-pos';
interface Pos { x: number; y: number; }
function loadPos(): Pos {
  try {
    const s = localStorage.getItem(POS_KEY);
    if (s) return JSON.parse(s);
  } catch {}
  return { x: 20, y: 80 };
}
function savePos(p: Pos) {
  try { localStorage.setItem(POS_KEY, JSON.stringify(p)); } catch {}
}

// ─── CSS ─────────────────────────────────────────────────────────────────────
const CSS = `
:host {
  all: initial;
  display: block;
  position: fixed !important;
  z-index: 2147483647;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  user-select: none;
  -webkit-user-select: none;
  pointer-events: none;
}

.cl-wrap {
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  background: rgba(255,255,255,0.92);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border-radius: 12px;
  padding: 6px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.12), 0 1px 4px rgba(0,0,0,0.08);
  border: 1px solid rgba(0,0,0,0.06);
  min-width: 40px;
  align-items: center;
  gap: 2px;
  transition: padding 0.15s, min-width 0.15s;
}

/* Minimized — only drag handle visible */
.cl-wrap.mini .cl-hide-when-mini {
  display: none !important;
}
.cl-wrap.mini {
  padding: 4px;
  min-width: 32px;
}

/* Drag handle — the ONLY draggable area */
.cl-drag {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  border-radius: 8px;
  cursor: grab;
  font-size: 16px;
  transition: background 0.15s;
}
.cl-drag:hover { background: rgba(0,0,0,0.06); }
.cl-drag:active { cursor: grabbing; }

.cl-btn {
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
  transition: background 0.15s, transform 0.1s;
  color: #555;
  position: relative;
}
.cl-btn:hover { background: rgba(0,0,0,0.06); transform: scale(1.05); }
.cl-btn:active { transform: scale(0.95); }
.cl-btn.on { background: rgba(59,130,246,0.12); color: #2563eb; }

.cl-div { width: 24px; height: 1px; background: rgba(0,0,0,0.08); margin: 2px 0; }
.cl-lbl { font-size: 10px; color: #999; text-align: center; padding: 2px 0; }
.cl-lvl {
  font-size: 11px; font-weight: 700; color: #2563eb;
  text-align: center; line-height: 1; padding: 2px 0;
}
.cl-cnt {
  font-size: 11px; font-weight: 600; color: #ef4444;
  text-align: center; cursor: pointer;
}

.cl-bdg {
  position: absolute; top: -4px; right: -4px;
  background: #ef4444; color: white;
  font-size: 10px; font-weight: 600;
  min-width: 16px; height: 16px; border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  padding: 0 4px; line-height: 1;
}

/* Tooltip — 默认隐藏，悬浮才显示 */
.cl-tooltip {
  display: none;
  position: absolute;
  left: calc(100% + 8px);
  top: 50%;
  transform: translateY(-50%);
  background: rgba(0,0,0,0.8);
  color: white;
  font-size: 11px;
  padding: 3px 8px;
  border-radius: 4px;
  white-space: nowrap;
  pointer-events: none;
  z-index: 1;
}
.cl-btn:hover .cl-tooltip,
.cl-drag:hover .cl-tooltip {
  display: block;
}
`;

interface CB {
  onToggleTranslation: (v: boolean) => void;
  onLevelChange: (d: number) => void;
  onOpenSidebar: () => void;
  onOpenSettings: () => void;
}

// ─── Inject ──────────────────────────────────────────────────────────────────

export function injectToolbar(cb: CB): HTMLElement {
  removeToolbar();

  const pos = loadPos();
  shadowHost = document.createElement('div');
  shadowHost.id = TOOLBAR_SHADOW_HOST_ID;
  // position is set by :host in CSS
  shadowHost.style.left = pos.x + 'px';
  shadowHost.style.top = pos.y + 'px';
  document.body.appendChild(shadowHost);

  shadowRoot = shadowHost.attachShadow({ mode: 'closed' });
  const style = document.createElement('style');
  style.textContent = CSS;
  shadowRoot.appendChild(style);

  toolbarEl = document.createElement('div');
  toolbarEl.className = 'cl-wrap';
  shadowRoot.appendChild(toolbarEl);

  buildUI(toolbarEl, cb, shadowHost);
  setupDrag(shadowHost, toolbarEl);
  avoidNav(shadowHost);
  return shadowHost;
}

export function removeToolbar() {
  const e = document.getElementById(TOOLBAR_SHADOW_HOST_ID);
  if (e) e.remove();
  shadowHost = null;
  shadowRoot = null;
  toolbarEl = null;
}

export function updateUnknownCount(n: number) {
  if (!toolbarEl) return;
  const b = toolbarEl.querySelector('.cl-bdg');
  if (b) { (b as HTMLElement).textContent = String(n); (b as HTMLElement).style.display = n > 0 ? 'flex' : 'none'; }
  const c = toolbarEl.querySelector('.cl-cnt');
  if (c) c.textContent = `生词 ${n}`;
}

export function updateLevel(lv: string) {
  if (!toolbarEl) return;
  const e = toolbarEl.querySelector('.cl-lvl');
  if (e) e.textContent = lv;
}

export function setToggleState(v: boolean) {
  if (!toolbarEl) return;
  const b = toolbarEl.querySelector('.cl-toggle');
  if (b) { b.classList.toggle('on', v); b.setAttribute('data-on', String(v)); }
}

// ─── UI ──────────────────────────────────────────────────────────────────────

function btn(icon: string, title: string, cls = 'cl-btn'): HTMLElement {
  const b = document.createElement('button');
  b.className = cls;
  b.textContent = icon;
  b.title = title;
  const tip = document.createElement('span');
  tip.className = 'cl-tooltip';
  tip.textContent = title;
  b.appendChild(tip);
  return b;
}
function divr(): HTMLElement {
  const d = document.createElement('div');
  d.className = 'cl-div';
  return d;
}

function buildUI(wrap: HTMLElement, cb: CB, host: HTMLElement) {
  // ── Drag handle + toggle ──
  const dragBtn = document.createElement('button');
  dragBtn.className = 'cl-drag';
  dragBtn.textContent = '☰';
  dragBtn.title = '拖拽移动 · 点击折叠';
  const dragTip = document.createElement('span');
  dragTip.className = 'cl-tooltip';
  dragTip.textContent = '拖拽移动 · 点击折叠';
  dragBtn.appendChild(dragTip);
  // Click to toggle expand/collapse
  dragBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    isMinimized = !isMinimized;
    wrap.classList.toggle('mini', isMinimized);
    dragBtn.textContent = isMinimized ? '☰' : '☰';
  });
  wrap.appendChild(dragBtn);

  wrap.appendChild(divr());

  // ── Translation toggle ──
  const tog = btn('🔤', '翻译开关', 'cl-btn cl-toggle on');
  tog.setAttribute('data-on', 'true');
  tog.addEventListener('click', () => {
    const on = tog.getAttribute('data-on') === 'true' ? false : true;
    tog.classList.toggle('on', on);
    tog.setAttribute('data-on', String(on));
    cb.onToggleTranslation(on);
  });
  wrap.appendChild(tog);

  wrap.appendChild(divr());

  // ── Level controls ──
  const ld = btn('➖', '降低水平');
  ld.addEventListener('click', (e) => { e.stopPropagation(); cb.onLevelChange(-1); });
  wrap.appendChild(ld);

  const lv = document.createElement('div');
  lv.className = 'cl-lvl';
  lv.textContent = 'B1';
  wrap.appendChild(lv);

  const lu = btn('➕', '提高水平');
  lu.addEventListener('click', (e) => { e.stopPropagation(); cb.onLevelChange(1); });
  wrap.appendChild(lu);

  wrap.appendChild(divr());

  // ── Count ──
  const cnt = document.createElement('div');
  cnt.className = 'cl-cnt';
  cnt.textContent = '生词 0';
  cnt.addEventListener('click', () => cb.onOpenSidebar());
  wrap.appendChild(cnt);

  const bdg = document.createElement('span');
  bdg.className = 'cl-bdg';
  bdg.textContent = '0';
  bdg.style.display = 'none';
  wrap.appendChild(bdg);

  wrap.appendChild(divr());

  // ── Sidebar + Settings ──
  const sb = btn('📋', '侧边栏');
  sb.addEventListener('click', () => cb.onOpenSidebar());
  wrap.appendChild(sb);

  const st = btn('⚙️', '设置');
  st.addEventListener('click', () => cb.onOpenSettings());
  wrap.appendChild(st);

  // Mark all non-drag items as hide-able
  wrap.querySelectorAll('.cl-btn, .cl-div, .cl-lvl, .cl-cnt, .cl-bdg').forEach(el => {
    (el as HTMLElement).classList.add('cl-hide-when-mini');
  });
}

// ─── Drag ────────────────────────────────────────────────────────────────────

function setupDrag(host: HTMLElement, wrap: HTMLElement) {
  // Find the drag handle inside shadow root
  const handle = wrap.querySelector('.cl-drag') as HTMLElement;
  if (!handle) return;

  handle.addEventListener('mousedown', (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = host.getBoundingClientRect();
    dragOffX = e.clientX - rect.left;
    dragOffY = e.clientY - rect.top;
    isDragging = true;

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  });

  function onMove(e: MouseEvent) {
    if (!isDragging || !host) return;
    let x = e.clientX - dragOffX;
    let y = e.clientY - dragOffY;
    // Clamp to viewport
    const w = host.offsetWidth;
    const h = host.offsetHeight;
    x = Math.max(0, Math.min(x, window.innerWidth - w));
    y = Math.max(0, Math.min(y, window.innerHeight - h));
    host.style.left = x + 'px';
    host.style.top = y + 'px';
    savePos({ x, y });
  }

  function onUp() {
    isDragging = false;
    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('mouseup', onUp);
  }
}

// ─── Nav avoidance ──────────────────────────────────────────────────────────
function avoidNav(host: HTMLElement) {
  let max = 0;
  for (const el of document.querySelectorAll('*')) {
    if (el instanceof HTMLElement) {
      const s = window.getComputedStyle(el);
      if ((s.position === 'fixed' || s.position === 'sticky') && el.getBoundingClientRect().top === 0) {
        const b = el.getBoundingClientRect().bottom;
        if (b > 0 && b < 200) max = Math.max(max, b);
      }
    }
  }
  if (max > 0) {
    const cur = parseInt(host.style.top, 10) || 0;
    if (cur < max + 10) {
      host.style.top = (max + 10) + 'px';
      savePos({ x: parseInt(host.style.left, 10) || 20, y: max + 10 });
    }
  }
}
