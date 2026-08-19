(function () {
    'use strict';

    /**
     * ChaoLingo - DOM Traversal Engine
     * Recursively traverses text nodes, skipping non-visible and irrelevant elements.
     */
    // Elements to skip entirely
    const SKIP_TAGS = new Set([
        'SCRIPT',
        'STYLE',
        'SVG',
        'META',
        'LINK',
        'NOSCRIPT',
        'IFRAME',
        'CANVAS',
        'VIDEO',
        'AUDIO',
        'SOURCE',
        'IMG',
        'INPUT',
        'TEXTAREA',
        'SELECT',
        'BUTTON',
        'OPTION',
        'CODE',
        'PRE',
    ]);
    const SKIP_CLASSES = [
        'cl-annotation',
        'cl-translation',
        'cl-toolbar',
        'cl-sidebar',
        'cl-sidebar-overlay',
    ];
    /**
     * Check if an element is visually visible on the page.
     */
    function isVisibleElement(el) {
        if (!(el instanceof HTMLElement))
            return true;
        const style = window.getComputedStyle(el);
        // Hidden via display or visibility
        if (style.display === 'none')
            return false;
        if (style.visibility === 'hidden')
            return false;
        if (style.opacity === '0')
            return false;
        // Zero dimensions
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0)
            return false;
        return true;
    }
    /**
     * Build a simple CSS selector path for a given element.
     */
    function buildElementPath(el) {
        const parts = [];
        let current = el instanceof HTMLElement ? el : el.parentElement;
        while (current && current !== document.body && current !== document.documentElement) {
            const tag = current.tagName.toLowerCase();
            let selector = tag;
            if (current.id) {
                selector = `#${current.id}`;
                parts.unshift(selector);
                break;
            }
            const parent = current.parentElement;
            if (parent) {
                const siblings = Array.from(parent.children).filter((child) => child.tagName === current.tagName);
                if (siblings.length > 1) {
                    const index = siblings.indexOf(current) + 1;
                    selector += `:nth-of-type(${index})`;
                }
            }
            parts.unshift(selector);
            current = current.parentElement;
        }
        return parts.join(' > ') || 'unknown';
    }
    /**
     * Recursively traverse all visible text nodes under the given root.
     * Handles Shadow DOM (open mode).
     */
    function traverseTextNodes(root) {
        const results = [];
        let nodeIndex = 0;
        function walk(node) {
            // Skip non-element nodes that aren't text
            if (node.nodeType === Node.ELEMENT_NODE) {
                const el = node;
                // Skip tags we don't want to process
                if (SKIP_TAGS.has(el.tagName))
                    return;
                // Skip our own annotation/injected elements
                if (el instanceof HTMLElement) {
                    for (const cls of SKIP_CLASSES) {
                        if (el.classList.contains(cls))
                            return;
                    }
                }
                // Skip invisible elements
                if (!isVisibleElement(el))
                    return;
                // Handle Shadow DOM (open mode)
                if (el.shadowRoot && el.shadowRoot.mode === 'open') {
                    walk(el.shadowRoot);
                    // 修复：不 return —— 有 shadowRoot 的元素（如自定义组件）的
                    // light DOM 子节点里也可能有可见文本，必须继续遍历
                }
            }
            // Process text nodes
            if (node.nodeType === Node.TEXT_NODE) {
                const textNode = node;
                const text = textNode.textContent?.trim() || '';
                if (text.length === 0)
                    return;
                // Skip if parent is a script/style child
                const parent = textNode.parentElement;
                if (parent && SKIP_TAGS.has(parent.tagName))
                    return;
                results.push({
                    node: textNode,
                    text,
                    parentElement: parent,
                    position: {
                        nodeIndex: nodeIndex++,
                        parentPath: parent ? buildElementPath(parent) : '',
                    },
                });
                return;
            }
            // Skip document fragment boundaries we don't own
            if (node.nodeType === Node.DOCUMENT_FRAGMENT_NODE && !(node instanceof ShadowRoot)) {
                return;
            }
            // Recurse into child nodes
            let child = node.firstChild;
            while (child) {
                walk(child);
                child = child.nextSibling;
            }
        }
        walk(root);
        return results;
    }
    /**
     * Extract unique words from a text string (splitting on non-alpha boundaries).
     */
    function extractWords(text) {
        // Match sequences of 2+ alphabetic characters, optionally with apostrophes for contractions
        const matches = text.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g);
        if (!matches)
            return [];
        // Filter out single chars and pure numbers
        return matches.filter((w) => w.length >= 2);
    }
    /**
     * Get all unique words from the page, with frequency counts.
     */
    function getPageWordFrequencies(root = document.body) {
        const freq = new Map();
        const nodes = traverseTextNodes(root);
        for (const { text } of nodes) {
            const words = extractWords(text);
            for (const word of words) {
                freq.set(word, (freq.get(word) || 0) + 1);
            }
        }
        return freq;
    }

    /**
     * ChaoLingo - Annotation Engine
     * Annotates unknown words in the DOM with their Chinese translations.
     */
    const ANNOTATION_CLASS = 'cl-annotation';
    const RUBY_CLASS = 'cl-ruby';
    const ANNOTATION_DATA_ATTR = 'data-cl-word';
    let annotationEnabled = true;
    // Cache of annotation wrapper elements to avoid clobbering
    const annotatedNodes = new WeakSet();
    /**
     * Check if the annotation system is currently enabled.
     */
    function isAnnotationEnabled() {
        return annotationEnabled;
    }
    /**
     * Toggle annotations on or off globally.
     * When disabled, all cl-annotation spans are hidden.
     * When re-enabled, they become visible again.
     */
    function toggleTranslation(enabled) {
        annotationEnabled = enabled;
        const annotations = document.querySelectorAll(`.${ANNOTATION_CLASS}`);
        for (const el of annotations) {
            if (enabled) {
                el.style.display = '';
            }
            else {
                el.style.display = 'none';
            }
        }
        // Also toggle ruby annotations
        const rubies = document.querySelectorAll(`.${RUBY_CLASS}`);
        for (const el of rubies) {
            if (enabled) {
                el.style.display = '';
            }
            else {
                el.style.display = 'none';
            }
        }
    }
    /**
     * 转义正则特殊字符
     */
    function escapeRegExp(s) {
        return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
    /**
     * 标注单个文本节点中的多个词（一次扫描，支持同一节点的多个生词）。
     *
     * 关键修复：
     * 1. 单词边界匹配：用 (?<![a-z'])(?![a-z']) 确保 "cat" 不会误标进 "scatter"
     * 2. 多词一次处理：同一文本节点内的所有词在同一轮完成，避免旧实现
     *    里"第一个词替换节点后，后续词因 annotatedNodes 保护被跳过"的问题
     * 3. 重叠匹配取更长词优先（如 "run" 与 "running" 同时出现时）
     */
    function annotateTextNode(textNode, words) {
        if (!annotationEnabled)
            return;
        if (annotatedNodes.has(textNode))
            return;
        const text = textNode.textContent || '';
        if (!text)
            return;
        const parent = textNode.parentElement;
        if (!parent)
            return;
        if (isInsideAnnotation(textNode))
            return;
        // 收集所有匹配（带单词边界）
        const matches = [];
        const seenSpans = new Set();
        for (const { word, translation } of words) {
            if (!word || !translation)
                continue;
            const lowerWord = word.toLowerCase();
            // 防止重复词（同一节点同一词只处理一次）
            const spanKey = `${lowerWord}::${translation}`;
            if (seenSpans.has(spanKey))
                continue;
            seenSpans.add(spanKey);
            const re = new RegExp(`(?<![a-z'])(?:${escapeRegExp(lowerWord)})(?![a-z'])`, 'gi');
            let m;
            while ((m = re.exec(text)) !== null) {
                matches.push({
                    start: m.index,
                    end: m.index + m[0].length,
                    word: m[0],
                    translation,
                });
                // 防止零宽度匹配死循环（这里不可能，但保持防御）
                if (re.lastIndex === m.index)
                    re.lastIndex++;
            }
        }
        if (matches.length === 0)
            return;
        // 排序：先按位置，长词优先（保证 "running" 优先于 "run"）
        matches.sort((a, b) => a.start - b.start || b.end - a.end);
        // 去重叠：保留第一个匹配，跳过与其重叠的后续匹配
        const nonOverlap = [];
        let lastEnd = -1;
        for (const m of matches) {
            if (m.start >= lastEnd) {
                nonOverlap.push(m);
                lastEnd = m.end;
            }
        }
        // 从后往前替换，保证前面的索引不受影响
        for (let i = nonOverlap.length - 1; i >= 0; i--) {
            const m = nonOverlap[i];
            // 用 splitText 精确定位，避免破坏相邻文本
            let node = textNode;
            if (m.end < node.textContent.length) {
                // splitText 返回的新节点（后缀）也标记为已处理，防止下次遍历再次分裂
                const suffix = node.splitText(m.end);
                annotatedNodes.add(suffix);
            }
            if (m.start > 0) {
                node = node.splitText(m.start);
            }
            // 此时 node 正好是匹配词本身
            const annotationSpan = document.createElement('span');
            annotationSpan.className = ANNOTATION_CLASS;
            annotationSpan.setAttribute(ANNOTATION_DATA_ATTR, m.word.toLowerCase());
            annotationSpan.textContent = m.word;
            annotationSpan.title = m.translation;
            const transSpan = document.createElement('span');
            transSpan.className = 'cl-translation';
            transSpan.textContent = `(${m.translation})`;
            node.replaceWith(annotationSpan, transSpan);
        }
        // 标记原节点（可能已被 split 成前缀留在 DOM 中）
        annotatedNodes.add(textNode);
    }
    /**
     * Check if a text node is already inside an annotated span.
     */
    function isInsideAnnotation(node) {
        let current = node.parentElement;
        while (current) {
            if (current instanceof HTMLElement && current.classList.contains(ANNOTATION_CLASS)) {
                return true;
            }
            current = current.parentElement;
        }
        return false;
    }
    /**
     * Process a batch of word annotations on a page.
     * @param annotations Array of {node, word, translation} to annotate
     */
    function annotateBatch(annotations) {
        // Group annotations by parent text node to avoid conflicts
        const nodeMap = new Map();
        for (const { node, word, translation } of annotations) {
            if (!nodeMap.has(node)) {
                nodeMap.set(node, []);
            }
            nodeMap.get(node).push({ word, translation });
        }
        for (const [node, words] of nodeMap) {
            // 一次处理该节点上的所有词（修复：旧实现循环调用 annotateWord，
            // 第一个词替换节点后，后续词因 annotatedNodes 保护被跳过）
            annotateTextNode(node, words);
        }
    }
    /**
     * Remove all annotation elements from the DOM tree.
     * - .cl-annotation / .cl-ruby: restored as raw text (the original word).
     * - .cl-translation: removed COMPLETELY — its text "(翻译)" must NOT leak
     *   into the DOM, otherwise the next applyAnnotations() re-finds the word
     *   in the merged text and adds a duplicate translation (the bug).
     */
    function removeAnnotations(root = document) {
        const rootEl = root instanceof Document ? root.body : root;
        if (!rootEl)
            return;
        // Step 1: Remove .cl-translation elements entirely (no text preservation)
        for (const el of rootEl.querySelectorAll('.cl-translation')) {
            el.remove();
        }
        // Step 2: Restore .cl-annotation / .cl-ruby spans to plain text
        for (const selector of [`.${ANNOTATION_CLASS}`, `.${RUBY_CLASS}`]) {
            for (const el of rootEl.querySelectorAll(selector)) {
                const parent = el.parentNode;
                if (parent) {
                    const textNode = document.createTextNode(el.textContent || '');
                    parent.replaceChild(textNode, el);
                }
            }
        }
        // Step 3: Normalize to merge adjacent text nodes back together
        rootEl.normalize();
        // Reset tracking
        // (can't clear WeakSet, but old references will be GC'd)
    }

    /**
     * ChaoLingo - Floating Toolbar
     * A draggable floating toolbar in Shadow DOM.
     * Fixed: expand/collapse toggle + proper drag-to-any-position
     */
    const TOOLBAR_SHADOW_HOST_ID = 'cl-toolbar-host';
    let shadowHost = null;
    let shadowRoot = null;
    let toolbarEl = null;
    let isDragging = false;
    let dragOffX = 0;
    let dragOffY = 0;
    let isMinimized = false;
    // ─── Saved Position ──────────────────────────────────────────────────────────
    const POS_KEY = 'cl-toolbar-pos';
    function loadPos() {
        try {
            const s = localStorage.getItem(POS_KEY);
            if (s)
                return JSON.parse(s);
        }
        catch { }
        return { x: 20, y: 80 };
    }
    function savePos(p) {
        try {
            localStorage.setItem(POS_KEY, JSON.stringify(p));
        }
        catch { }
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
    // ─── Inject ──────────────────────────────────────────────────────────────────
    function injectToolbar(cb) {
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
        buildUI(toolbarEl, cb);
        setupDrag(shadowHost, toolbarEl);
        avoidNav(shadowHost);
        return shadowHost;
    }
    function removeToolbar() {
        const e = document.getElementById(TOOLBAR_SHADOW_HOST_ID);
        if (e)
            e.remove();
        shadowHost = null;
        shadowRoot = null;
        toolbarEl = null;
    }
    function updateUnknownCount(n) {
        if (!toolbarEl)
            return;
        const b = toolbarEl.querySelector('.cl-bdg');
        if (b) {
            b.textContent = String(n);
            b.style.display = n > 0 ? 'flex' : 'none';
        }
        const c = toolbarEl.querySelector('.cl-cnt');
        if (c)
            c.textContent = `生词 ${n}`;
    }
    function updateLevel(lv) {
        if (!toolbarEl)
            return;
        const e = toolbarEl.querySelector('.cl-lvl');
        if (e)
            e.textContent = lv;
    }
    function setToggleState(v) {
        if (!toolbarEl)
            return;
        const b = toolbarEl.querySelector('.cl-toggle');
        if (b) {
            b.classList.toggle('on', v);
            b.setAttribute('data-on', String(v));
        }
    }
    // ─── UI ──────────────────────────────────────────────────────────────────────
    function btn(icon, title, cls = 'cl-btn') {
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
    function divr() {
        const d = document.createElement('div');
        d.className = 'cl-div';
        return d;
    }
    function buildUI(wrap, cb, host) {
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
            el.classList.add('cl-hide-when-mini');
        });
    }
    // ─── Drag ────────────────────────────────────────────────────────────────────
    function setupDrag(host, wrap) {
        // Find the drag handle inside shadow root
        const handle = wrap.querySelector('.cl-drag');
        if (!handle)
            return;
        handle.addEventListener('mousedown', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const rect = host.getBoundingClientRect();
            dragOffX = e.clientX - rect.left;
            dragOffY = e.clientY - rect.top;
            isDragging = true;
            document.addEventListener('mousemove', onMove);
            document.addEventListener('mouseup', onUp);
        });
        function onMove(e) {
            if (!isDragging || !host)
                return;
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
    function avoidNav(host) {
        let max = 0;
        for (const el of document.querySelectorAll('*')) {
            if (el instanceof HTMLElement) {
                const s = window.getComputedStyle(el);
                if ((s.position === 'fixed' || s.position === 'sticky') && el.getBoundingClientRect().top === 0) {
                    const b = el.getBoundingClientRect().bottom;
                    if (b > 0 && b < 200)
                        max = Math.max(max, b);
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

    /**
     * ChaoLingo - Sidebar Panel
     * A slide-in panel from the right side of the page, displaying unknown words
     * found on the current page with their translations.
     * Uses Shadow DOM to avoid style conflicts.
     */
    const SIDEBAR_HOST_ID = 'cl-sidebar-host';
    const SIDEBAR_WIDTH = 360;
    const SIDEBAR_ANIMATION_DURATION = 250; // ms
    let sidebarHost = null;
    let sidebarRoot = null;
    let sidebarPanel = null;
    let isSidebarOpen = false;
    let sidebarWords = [];
    let knownWords$1 = new Set();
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
    function injectSidebar(callbacks) {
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
    function removeSidebar() {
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
    function openSidebar() {
        if (isSidebarOpen || !sidebarPanel)
            return;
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
    function closeSidebar() {
        if (!isSidebarOpen || !sidebarPanel)
            return;
        isSidebarOpen = false;
        sidebarPanel.classList.remove('open');
        const overlay = sidebarRoot?.querySelector('.cl-sidebar-overlay');
        if (overlay) {
            overlay.classList.remove('open');
        }
    }
    /**
     * Update the word list displayed in the sidebar.
     */
    function updateSidebarWords(words, known) {
        sidebarWords = words;
        knownWords$1 = known;
        if (!sidebarPanel)
            return;
        // Update list
        const list = sidebarPanel.querySelector('.cl-sidebar-list');
        if (list) {
            list.innerHTML = '';
            renderWordList(list);
        }
        // Update stats
        updateStats();
    }
    // ─── Internal State ─────────────────────────────────────────────────────────
    let sidebarCallbacks = {
        onAddKnownWord: () => { },
        onRemoveKnownWord: () => { },
        onClose: () => { },
    };
    // ─── Internal UI ────────────────────────────────────────────────────────────
    function buildSidebarUI(panel, callbacks) {
        sidebarCallbacks = callbacks;
        // Header
        const header = document.createElement('div');
        header.className = 'cl-sidebar-header';
        header.innerHTML = `
    <h2 class="cl-sidebar-title">📖 本页生词</h2>
    <button class="cl-sidebar-close" title="关闭侧边栏">✕</button>
  `;
        header.querySelector('.cl-sidebar-close').addEventListener('click', () => {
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
    function renderWordList(list) {
        if (sidebarWords.length === 0) {
            list.innerHTML = '<div class="cl-sidebar-empty">🎉 本页没有生词</div>';
            return;
        }
        // 去重：同一个词只显示一次
        const seen = new Set();
        const uniqueWords = [];
        for (const w of sidebarWords) {
            const key = w.word.toLowerCase();
            if (!seen.has(key)) {
                seen.add(key);
                uniqueWords.push(w);
            }
        }
        for (const { word, translation } of uniqueWords) {
            // 熟词不显示在生词列表里
            if (knownWords$1.has(word.toLowerCase()))
                continue;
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
            const btn = item.querySelector('.cl-word-btn');
            btn?.addEventListener('click', () => {
                // 加入熟词库
                knownWords$1.add(word.toLowerCase());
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
    function updateStats() {
        if (!sidebarPanel)
            return;
        const unknownEl = sidebarRoot?.getElementById('cl-stat-unknown');
        const knownEl = sidebarRoot?.getElementById('cl-stat-known');
        const totalEl = sidebarRoot?.getElementById('cl-stat-total');
        // 统计去重后的生词数量
        const seen = new Set();
        for (const w of sidebarWords) {
            seen.add(w.word.toLowerCase());
        }
        const uniqueUnknown = seen.size;
        if (unknownEl)
            unknownEl.textContent = String(uniqueUnknown);
        if (knownEl)
            knownEl.textContent = String(knownWords$1.size);
        if (totalEl)
            totalEl.textContent = String(uniqueUnknown + knownWords$1.size);
    }
    function exportWords() {
        if (sidebarWords.length === 0)
            return;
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
    function importToGame() {
        if (sidebarWords.length === 0)
            return;
        // 去重后发送给后台打开游戏
        const seen = new Set();
        const words = [];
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
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * ChaoLingo - Content Script Entry Point
     * Fixed: MutationObserver no longer loops on self-modifications
     */
    // ─── Global State ───────────────────────────────────────────────────────────
    let currentLevel = 'B1';
    let knownWords = new Set();
    let unknownWordMap = new Map(); // word → translation
    let pageUnknownWords = [];
    let isInitialized = false;
    let isAnalyzing = false;
    let lastAnalysisHash = ''; // 防重复
    let mutationObserver = null;
    // ─── Initialization ─────────────────────────────────────────────────────────
    async function initialize() {
        if (isInitialized)
            return;
        isInitialized = true;
        console.log('[ChaoLingo] Content script initializing...');
        try {
            const levelResponse = await sendMessage('GET_USER_LEVEL');
            if (levelResponse?.data) {
                currentLevel = levelResponse.data;
            }
            const knownResponse = await sendMessage('GET_KNOWN_WORDS');
            if (knownResponse?.data) {
                knownWords = new Set(knownResponse.data.map((w) => w.toLowerCase()));
            }
            await analyzePage();
            injectUI();
            // 等待侧边栏创建后再更新数据
            updateSidebarWords(pageUnknownWords, knownWords);
            setupMutationObserver();
            console.log('[ChaoLingo] Content script initialized successfully');
        }
        catch (err) {
            console.error('[ChaoLingo] Initialization error:', err);
        }
    }
    // ─── Page Analysis ──────────────────────────────────────────────────────────
    /**
     * 计算页面文本的 hash，用于检测页面内容是否真的变了
     */
    function computePageHash() {
        // 只取 body 中可见文本的前 200 字符作为 hash
        const nodes = traverseTextNodes(document.body);
        let text = '';
        for (const { text: t } of nodes) {
            text += t;
            if (text.length > 200)
                break;
        }
        let hash = 0;
        for (let i = 0; i < text.length; i++) {
            const chr = text.charCodeAt(i);
            hash = ((hash << 5) - hash) + chr;
            hash |= 0;
        }
        return String(hash);
    }
    async function analyzePage() {
        if (isAnalyzing)
            return;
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
            const data = response.data;
            pageUnknownWords = data.unknownWords;
            unknownWordMap = new Map(data.unknownWords.map((w) => [w.word.toLowerCase(), w.translation]));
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
                        ...data.knownWords.map((w) => ({ word: w, meaning: '', level: '', isKnown: true, count: freqMap.get(w) || 1 })),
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
        }
        catch (err) {
            console.error('[ChaoLingo] analyzePage error:', err);
        }
        finally {
            isAnalyzing = false;
        }
    }
    function applyAnnotations() {
        // 修复：增量标注 —— 不再先 removeAnnotations() 全量删除再重建（那会导致
        // 页面在每次重分析时“一闪一闪/一跳一跳”）。已标注的节点由 annotatedNodes
        // WeakSet 保护，重复调用只补标新出现的文本节点。
        if (pageUnknownWords.length === 0)
            return;
        const textNodes = traverseTextNodes(document.body);
        const annotations = [];
        for (const { node, text } of textNodes) {
            // 跳过已标注过的节点（annotator 内部用 WeakSet 兜底，这里先过滤减少无用遍历）
            const words = extractWords(text);
            const processed = new Set();
            for (const word of words) {
                const lower = word.toLowerCase();
                if (processed.has(lower))
                    continue;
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
    function injectUI() {
        injectToolbar({
            onToggleTranslation: (enabled) => {
                toggleTranslation(enabled);
                if (enabled) {
                    applyAnnotations();
                }
                else {
                    removeAnnotations();
                }
            },
            onLevelChange: async (delta) => {
                const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
                const currentIdx = levels.indexOf(currentLevel);
                if (currentIdx === -1)
                    return;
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
            onAddKnownWord: async (word) => {
                await sendMessage('ADD_KNOWN_WORD', { word });
                knownWords.add(word.toLowerCase());
                reannotatePage();
            },
            onRemoveKnownWord: async (word) => {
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
    function setupMutationObserver() {
        let debounceTimer = null;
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
                        }
                        else if (node instanceof Text) {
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
                if (debounceTimer)
                    clearTimeout(debounceTimer);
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
    async function reannotatePage() {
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
    function getUniqueUnknownCount(words, known) {
        const seen = new Set();
        for (const w of words) {
            const key = w.word.toLowerCase();
            if (!known.has(key) && !seen.has(key)) {
                seen.add(key);
            }
        }
        return seen.size;
    }
    // ─── Message Utilities ──────────────────────────────────────────────────────
    function sendMessage(type, payload) {
        return new Promise((resolve) => {
            try {
                chrome.runtime.sendMessage({ type, payload }, (response) => {
                    if (chrome.runtime.lastError) {
                        console.warn('[ChaoLingo] Message error:', chrome.runtime.lastError.message);
                        resolve(null);
                    }
                    else {
                        resolve(response);
                    }
                });
            }
            catch (err) {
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
                const enabled = payload?.enabled;
                toggleTranslation(enabled !== undefined ? enabled : !isAnnotationEnabled());
                if (isAnnotationEnabled()) {
                    applyAnnotations();
                }
                else {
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
                if (known)
                    knownWords = new Set(known.map((w) => w.toLowerCase()));
                if (level)
                    currentLevel = level;
                updateLevel(currentLevel);
                reannotatePage().then(() => sendResponse({ success: true }));
                return true;
            }
        }
    });
    // ─── Boot ───────────────────────────────────────────────────────────────────
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initialize);
    }
    else {
        initialize();
    }
    // 注意：移除了重复的 window.addEventListener('load', ...)，已经初始化过了

})();
