import type ShellBarItem from "../ShellBarItem.js";
import type { ShellBarActionId, ShellBarActionItem } from "../ShellBar.js";
type ShellBarVisibilityPolicy = "normal" | "keepHidden" | "neverHide";
interface ShellBarHidableItem {
    id: string;
    selector: string;
    hideOrder: number;
    visibilityPolicy: ShellBarVisibilityPolicy;
    showInOverflow?: boolean;
    canShrink?: boolean;
}
interface ShellBarOverflowParams {
    actions: readonly ShellBarActionItem[];
    content: readonly HTMLElement[];
    customItems: readonly ShellBarItem[];
    overflowOuter: HTMLElement;
    overflowInner: HTMLElement;
    hiddenItemsIds: readonly string[];
    showSearchField: boolean;
    hasBranding: boolean;
    setVisible: (selector: string, visible: boolean) => void;
    tryShrink?: (selector: string) => boolean;
}
interface ShellBarOverflowResult {
    hiddenItemsIds: string[];
    showOverflowButton: boolean;
}
type ShellBarOverflowItem = {
    type: "action";
    id: ShellBarActionId;
    data: ShellBarActionItem;
    order: number;
} | {
    type: "item";
    id: string;
    data: ShellBarItem;
    order: number;
} | {
    type: "branding";
    id: string;
    order: number;
    logoHidden: boolean;
    identifierHidden: boolean;
};
declare class ShellBarOverflow {
    private readonly CLOSED_SEARCH_STRATEGY;
    private readonly OPEN_SEARCH_STRATEGY;
    updateOverflow(params: ShellBarOverflowParams): ShellBarOverflowResult;
    isOverflowing(overflowOuter: HTMLElement, overflowInner: HTMLElement): boolean;
    private getOverflowStrategy;
    private buildHidableItems;
    private buildBranding;
    private buildContent;
    private buildActions;
    getOverflowItems(params: {
        actions: readonly ShellBarActionItem[];
        customItems: readonly ShellBarItem[];
        hiddenItemsIds: readonly string[];
        hasBranding: boolean;
    }): ReadonlyArray<ShellBarOverflowItem>;
}
export default ShellBarOverflow;
export type { ShellBarHidableItem, ShellBarOverflowParams, ShellBarOverflowResult, ShellBarOverflowItem, };
