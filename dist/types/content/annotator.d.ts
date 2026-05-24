/**
 * ChaoLingo - Annotation Engine
 * Annotates unknown words in the DOM with their Chinese translations.
 */
/**
 * Check if the annotation system is currently enabled.
 */
export declare function isAnnotationEnabled(): boolean;
/**
 * Toggle annotations on or off globally.
 * When disabled, all cl-annotation spans are hidden.
 * When re-enabled, they become visible again.
 */
export declare function toggleTranslation(enabled: boolean): void;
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
export declare function annotateWord(textNode: Text, word: string, translation: string): void;
/**
 * Process a batch of word annotations on a page.
 * @param textNodes Array of {node, word, translation} to annotate
 */
export declare function annotateBatch(annotations: Array<{
    node: Text;
    word: string;
    translation: string;
}>): void;
/**
 * Remove all annotation elements from the DOM tree.
 * - .cl-annotation / .cl-ruby: restored as raw text (the original word).
 * - .cl-translation: removed COMPLETELY — its text "(翻译)" must NOT leak
 *   into the DOM, otherwise the next applyAnnotations() re-finds the word
 *   in the merged text and adds a duplicate translation (the bug).
 */
export declare function removeAnnotations(root?: Node): void;
