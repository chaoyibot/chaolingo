/**
 * ChaoLingo - DOM Traversal Engine
 * Recursively traverses text nodes, skipping non-visible and irrelevant elements.
 */

export interface TextNodeInfo {
  node: Text;
  text: string;
  parentElement: HTMLElement | null;
  position: {
    nodeIndex: number;
    parentPath: string; // CSS selector path for reference
  };
}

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
export function isVisibleElement(el: Element): boolean {
  if (!(el instanceof HTMLElement)) return true;

  const style = window.getComputedStyle(el);

  // Hidden via display or visibility
  if (style.display === 'none') return false;
  if (style.visibility === 'hidden') return false;
  if (style.opacity === '0') return false;

  // Zero dimensions
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return false;

  return true;
}

/**
 * Build a simple CSS selector path for a given element.
 */
function buildElementPath(el: Node): string {
  const parts: string[] = [];
  let current: HTMLElement | null = el instanceof HTMLElement ? el : el.parentElement;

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
      const siblings = Array.from(parent.children).filter(
        (child) => child.tagName === current!.tagName
      );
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
export function traverseTextNodes(root: Node): TextNodeInfo[] {
  const results: TextNodeInfo[] = [];
  let nodeIndex = 0;

  function walk(node: Node) {
    // Skip non-element nodes that aren't text
    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as Element;

      // Skip tags we don't want to process
      if (SKIP_TAGS.has(el.tagName)) return;

      // Skip our own annotation/injected elements
      if (el instanceof HTMLElement) {
        for (const cls of SKIP_CLASSES) {
          if (el.classList.contains(cls)) return;
        }
      }

      // Skip invisible elements
      if (!isVisibleElement(el)) return;

      // Handle Shadow DOM (open mode)
      if (el.shadowRoot && el.shadowRoot.mode === 'open') {
        walk(el.shadowRoot);
        // 修复：不 return —— 有 shadowRoot 的元素（如自定义组件）的
        // light DOM 子节点里也可能有可见文本，必须继续遍历
      }
    }

    // Process text nodes
    if (node.nodeType === Node.TEXT_NODE) {
      const textNode = node as Text;
      const text = textNode.textContent?.trim() || '';
      if (text.length === 0) return;

      // Skip if parent is a script/style child
      const parent = textNode.parentElement;
      if (parent && SKIP_TAGS.has(parent.tagName)) return;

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
export function extractWords(text: string): string[] {
  // Match sequences of 2+ alphabetic characters, optionally with apostrophes for contractions
  const matches = text.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g);
  if (!matches) return [];

  // Filter out single chars and pure numbers
  return matches.filter((w) => w.length >= 2);
}

/**
 * Get all unique words from the page, with frequency counts.
 */
export function getPageWordFrequencies(root: Node = document.body): Map<string, number> {
  const freq = new Map<string, number>();
  const nodes = traverseTextNodes(root);

  for (const { text } of nodes) {
    const words = extractWords(text);
    for (const word of words) {
      freq.set(word, (freq.get(word) || 0) + 1);
    }
  }

  return freq;
}
