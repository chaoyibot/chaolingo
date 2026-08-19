/**
 * ChaoLingo - Annotation Engine
 * Annotates unknown words in the DOM with their Chinese translations.
 */

const ANNOTATION_CLASS = 'cl-annotation';
const RUBY_CLASS = 'cl-ruby';
const ANNOTATION_DATA_ATTR = 'data-cl-word';
const ANNOTATION_ENABLED_ATTR = 'data-cl-annotation-enabled';

let annotationEnabled = true;

// Cache of annotation wrapper elements to avoid clobbering
const annotatedNodes = new WeakSet<Node>();

/**
 * Check if the annotation system is currently enabled.
 */
export function isAnnotationEnabled(): boolean {
  return annotationEnabled;
}

/**
 * Toggle annotations on or off globally.
 * When disabled, all cl-annotation spans are hidden.
 * When re-enabled, they become visible again.
 */
export function toggleTranslation(enabled: boolean): void {
  annotationEnabled = enabled;

  const annotations = document.querySelectorAll<HTMLElement>(`.${ANNOTATION_CLASS}`);
  for (const el of annotations) {
    if (enabled) {
      el.style.display = '';
    } else {
      el.style.display = 'none';
    }
  }

  // Also toggle ruby annotations
  const rubies = document.querySelectorAll<HTMLElement>(`.${RUBY_CLASS}`);
  for (const el of rubies) {
    if (enabled) {
      el.style.display = '';
    } else {
      el.style.display = 'none';
    }
  }
}

/**
 * 转义正则特殊字符
 */
function escapeRegExp(s: string): string {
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
export function annotateTextNode(
  textNode: Text,
  words: Array<{ word: string; translation: string }>
): void {
  if (!annotationEnabled) return;
  if (annotatedNodes.has(textNode)) return;

  const text = textNode.textContent || '';
  if (!text) return;

  const parent = textNode.parentElement;
  if (!parent) return;
  if (isInsideAnnotation(textNode)) return;

  // 收集所有匹配（带单词边界）
  const matches: Array<{ start: number; end: number; word: string; translation: string }> = [];
  const seenSpans = new Set<string>();

  for (const { word, translation } of words) {
    if (!word || !translation) continue;
    const lowerWord = word.toLowerCase();
    // 防止重复词（同一节点同一词只处理一次）
    const spanKey = `${lowerWord}::${translation}`;
    if (seenSpans.has(spanKey)) continue;
    seenSpans.add(spanKey);

    const re = new RegExp(
      `(?<![a-z'])(?:${escapeRegExp(lowerWord)})(?![a-z'])`,
      'gi'
    );
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      matches.push({
        start: m.index,
        end: m.index + m[0].length,
        word: m[0],
        translation,
      });
      // 防止零宽度匹配死循环（这里不可能，但保持防御）
      if (re.lastIndex === m.index) re.lastIndex++;
    }
  }

  if (matches.length === 0) return;

  // 排序：先按位置，长词优先（保证 "running" 优先于 "run"）
  matches.sort((a, b) => a.start - b.start || b.end - a.end);

  // 去重叠：保留第一个匹配，跳过与其重叠的后续匹配
  const nonOverlap: typeof matches = [];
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
    let node: Text = textNode;
    if (m.end < node.textContent!.length) {
      // splitText 返回的新节点（后缀）也标记为已处理，防止下次遍历再次分裂
      const suffix = node.splitText(m.end);
      annotatedNodes.add(suffix);
    }
    if (m.start > 0) {
      node = node.splitText(m.start) as Text;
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
 * Annotate a single word occurrence inside a text node.
 * Wraps the word in a <span class="cl-annotation"> with a ruby-style translation following it.
 */
export function annotateWord(
  textNode: Text,
  word: string,
  translation: string
): void {
  annotateTextNode(textNode, [{ word, translation }]);
}

/**
 * Check if a text node is already inside an annotated span.
 */
function isInsideAnnotation(node: Node): boolean {
  let current: Node | null = node.parentElement;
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
export function annotateBatch(
  annotations: Array<{ node: Text; word: string; translation: string }>
): void {
  // Group annotations by parent text node to avoid conflicts
  const nodeMap = new Map<Text, Array<{ word: string; translation: string }>>();

  for (const { node, word, translation } of annotations) {
    if (!nodeMap.has(node)) {
      nodeMap.set(node, []);
    }
    nodeMap.get(node)!.push({ word, translation });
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
export function removeAnnotations(root: Node = document): void {
  const rootEl = root instanceof Document ? root.body : (root as HTMLElement);
  if (!rootEl) return;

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
