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
 * 标注单个文本节点中的多个词（一次扫描，支持同一节点的多个生词）。
 *
 * 关键修复：
 * 1. 单词边界匹配：用 (?<![a-z'])(?![a-z']) 确保 "cat" 不会误标进 "scatter"
 * 2. 多词一次处理：同一文本节点内的所有词在同一轮完成，避免旧实现
 *    里"第一个词替换节点后，后续词因 annotatedNodes 保护被跳过"的问题
 * 3. 重叠匹配取更长词优先（如 "run" 与 "running" 同时出现时）
 */
export declare function annotateTextNode(textNode: Text, words: Array<{
    word: string;
    translation: string;
}>): void;
/**
 * Annotate a single word occurrence inside a text node.
 * Wraps the word in a <span class="cl-annotation"> with a ruby-style translation following it.
 */
export declare function annotateWord(textNode: Text, word: string, translation: string): void;
/**
 * Process a batch of word annotations on a page.
 * @param annotations Array of {node, word, translation} to annotate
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
