/**
 * ChaoLingo - Floating Toolbar
 * A draggable floating toolbar in Shadow DOM.
 * Fixed: expand/collapse toggle + proper drag-to-any-position
 */
interface CB {
    onToggleTranslation: (v: boolean) => void;
    onLevelChange: (d: number) => void;
    onOpenSidebar: () => void;
    onOpenSettings: () => void;
}
export declare function injectToolbar(cb: CB): HTMLElement;
export declare function removeToolbar(): void;
export declare function updateUnknownCount(n: number): void;
export declare function updateLevel(lv: string): void;
export declare function setToggleState(v: boolean): void;
export {};
