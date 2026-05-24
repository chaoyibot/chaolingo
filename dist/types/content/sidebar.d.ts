/**
 * ChaoLingo - Sidebar Panel
 * A slide-in panel from the right side of the page, displaying unknown words
 * found on the current page with their translations.
 * Uses Shadow DOM to avoid style conflicts.
 */
interface SidebarCallbacks {
    onAddKnownWord: (word: string) => void;
    onRemoveKnownWord: (word: string) => void;
    onClose: () => void;
}
/**
 * Initialize and inject the sidebar into the page.
 */
export declare function injectSidebar(callbacks: SidebarCallbacks): HTMLElement;
/**
 * Remove the sidebar from the DOM.
 */
export declare function removeSidebar(): void;
/**
 * Open the sidebar with a slide-in animation.
 */
export declare function openSidebar(): void;
/**
 * Close the sidebar with a slide-out animation.
 */
export declare function closeSidebar(): void;
/**
 * Toggle sidebar open/close.
 */
export declare function toggleSidebar(): void;
/**
 * Update the word list displayed in the sidebar.
 */
export declare function updateSidebarWords(words: Array<{
    word: string;
    translation: string;
}>, known: Set<string>): void;
/**
 * Update the known words set and refresh the word list display.
 */
export declare function setKnownWords(known: Set<string>): void;
export {};
