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
        parentPath: string;
    };
}
/**
 * Check if an element is visually visible on the page.
 */
export declare function isVisibleElement(el: Element): boolean;
/**
 * Recursively traverse all visible text nodes under the given root.
 * Handles Shadow DOM (open mode).
 */
export declare function traverseTextNodes(root: Node): TextNodeInfo[];
/**
 * Extract unique words from a text string (splitting on non-alpha boundaries).
 */
export declare function extractWords(text: string): string[];
/**
 * Get all unique words from the page, with frequency counts.
 */
export declare function getPageWordFrequencies(root?: Node): Map<string, number>;
