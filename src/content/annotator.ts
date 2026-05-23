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
 * Annotate a single word occurrence inside a text node.
 * Wraps the word in a <span class="cl-annotation"> with a ruby-style translation following it.
 *
 * Strategy:
 * 1. Find the word within the text node's content (case-insensitive)
 * 2. Split the text node around the match
 * 3. Insert the annotation span and translation in between
 * 4. Preserve surrounding whitespace
 */
export function annotateWord(
  textNode: Text,
  word: string,
  translation: string
): void {
  if (!annotationEnabled) return;
  if (annotatedNodes.has(textNode)) return;

  const text = textNode.textContent || '';
  const lowerText = text.toLowerCase();
  const lowerWord = word.toLowerCase();

  if (!lowerText.includes(lowerWord)) return;

  const parent = textNode.parentElement;
  if (!parent) return;

  // If this text node is inside an already-annotated span, skip
  if (isInsideAnnotation(textNode)) return;

  const fragment = document.createDocumentFragment();
  let remaining = text;
  let searchFrom = 0;

  // Process all occurrences of the word in this text node
  while (searchFrom < remaining.length) {
    const idx = remaining.toLowerCase().indexOf(lowerWord, searchFrom);

    if (idx === -1) {
      // No more matches: append remaining text
      fragment.appendChild(document.createTextNode(remaining.slice(searchFrom)));
      break;
    }

    // Text before the match
    if (idx > searchFrom) {
      fragment.appendChild(document.createTextNode(remaining.slice(searchFrom, idx)));
    }

    // The matched word (preserve original casing)
    const matchedText = remaining.slice(idx, idx + word.length);

    // Create the annotation span
    const annotationSpan = document.createElement('span');
    annotationSpan.className = ANNOTATION_CLASS;
    annotationSpan.setAttribute(ANNOTATION_DATA_ATTR, lowerWord);
    annotationSpan.textContent = matchedText;

    // Add a title tooltip with translation
    annotationSpan.title = translation;

    // Add the translation as a small superscript-like element
    const transSpan = document.createElement('span');
    transSpan.className = 'cl-translation';
    transSpan.textContent = `(${translation})`;

    // If the word is followed by punctuation, include it in the annotation
    fragment.appendChild(annotationSpan);
    fragment.appendChild(transSpan);

    searchFrom = idx + word.length;
  }

  // Only replace if we actually made changes
  if (fragment.childNodes.length > 0) {
    // Check if the fragment has a different structure than just one text node
    const childCount = fragment.childNodes.length;
    if (childCount > 1 || !(fragment.firstChild instanceof Text && fragment.firstChild.textContent === text)) {
      parent.replaceChild(fragment, textNode);
      annotatedNodes.add(textNode);
    }
  }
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
 * @param textNodes Array of {node, word, translation} to annotate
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
    // For each node, annotate word by word
    for (const { word, translation } of words) {
      annotateWord(node, word, translation);
    }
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
