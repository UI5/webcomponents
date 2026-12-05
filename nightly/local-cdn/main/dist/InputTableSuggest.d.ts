import type UI5Element from "@ui5/webcomponents-base/dist/UI5Element.js";
import type { Slot, DefaultSlot } from "@ui5/webcomponents-base/dist/UI5Element.js";
import InputField from "./InputField.js";
import type InputTableSuggestRow from "./InputTableSuggestRow.js";
import type InputTableSuggestHeaderRow from "./InputTableSuggestHeaderRow.js";
import type TableHeaderCell from "./TableHeaderCell.js";
import type TableCell from "./TableCell.js";
import type ResponsivePopover from "./ResponsivePopover.js";
import type TableOverflowMode from "./types/TableOverflowMode.js";
/**
 * Interface for tabular suggestion row items
 * @public
 */
interface ITableSuggestionRow extends UI5Element {
    cells: TableCell[];
    selected?: boolean;
    focused?: boolean;
    interactive?: boolean;
}
type InputTableSuggestSelectionChangeEventDetail = {
    row: ITableSuggestionRow | null;
};
type InputTableSuggestScrollEventDetail = {
    scrollTop: number;
    scrollContainer: HTMLElement;
};
/**
 * @class
 * ### Overview
 *
 * The `ui5-input-table-suggest` component is an input field with tabular suggestion support.
 * It displays suggestions in a table format with multiple columns, allowing users to
 * see more information about each suggestion before selecting it.
 *
 * This component supports:
 * - Multiple columns via the `headerRow` slot
 * - Tabular rows via the default (`rows`) slot
 * - Automatic popin mode for responsive behavior
 *
 * ### Usage
 *
 * Use this component when:
 * - Users need to see additional information in columns for each suggestion
 * - A simple text-based suggestion list is not sufficient
 * - You want to display data in a tabular format
 *
 * ### Structure
 *
 * This component uses its own tabular suggestion mechanism instead of the standard
 * `showSuggestions` / `suggestionItems` from ui5-input. The tabular suggestions
 * are defined via:
 * - `headerRow`: Table header cells defining the columns
 * - `rows` (default slot): Table rows with cells containing the suggestion data
 *
 * **Note:** Autocomplete (typeahead) is based on the first column of suggestion rows only.
 *
 *
 * ### ES6 Module Import
 *
 * `import "@ui5/webcomponents/dist/InputTableSuggest.js";`
 *
 * @constructor
 * @extends InputField
 * @public
 * @experimental
 */
declare class InputTableSuggest extends InputField {
    eventDetails: InputField["eventDetails"] & {
        "selection-change": InputTableSuggestSelectionChangeEventDetail;
        "open": void;
        "close": void;
        "type-ahead": void;
        "suggestion-scroll": InputTableSuggestScrollEventDetail;
    };
    /**
     * Defines whether the suggestions picker is open.
     * @default false
     * @private
     */
    _open: boolean;
    /**
     * Defines whether suggestions should be shown.
     * @default false
     * @public
     */
    showSuggestions: boolean;
    /**
     * Defines whether the typeahead feature is disabled.
     * @default false
     * @public
     */
    noTypeahead: boolean;
    /**
     * The typed-in value before suggestion selection.
     * @private
     */
    typedInValue: string;
    /**
     * Whether autocomplete should run on next render.
     * @private
     */
    _shouldAutocomplete?: boolean;
    /**
     * Whether text selection should be performed.
     * @private
     */
    _performTextSelection?: boolean;
    /**
     * Whether key navigation is in progress.
     * @private
     */
    _isKeyNavigation?: boolean;
    /**
     * Defines the columns for the tabular suggestions.
     * Use a single `ui5-input-table-suggest-header-row` component with
     * `ui5-input-table-suggest-header-cell` children to define the columns.
     *
     * **Note:** This is a single-element slot. Provide exactly one `ui5-input-table-suggest-header-row`.
     *
     * @public
     */
    headerRow: Slot<InputTableSuggestHeaderRow>;
    /**
     * Defines the rows for the tabular suggestions.
     * Use the `ui5-input-table-suggest-row` component with `ui5-input-table-suggest-cell`
     * children to define each suggestion row.
     *
     * **Note:** The cells in each row should correspond to the columns defined in the `headerRow`.
     *
     * @public
     */
    rows: DefaultSlot<InputTableSuggestRow>;
    /**
     * Defines the overflow behavior of the suggestion table.
     * @default "Popin"
     * @private
     */
    _overflowMode: `${TableOverflowMode}`;
    /**
     * Internal property to track if table suggestions are being used
     * @private
     */
    _useTableSuggestions: boolean;
    /**
     * Internal property reflecting whether a suggestion row has focus.
     * Used by CSS to hide input focus outline during row navigation.
     * @private
     */
    _rowFocused: boolean;
    /**
     * Internal property reflecting whether a value-state-message link holds focus.
     * Used by CSS to hide the input focus outline so the input does not also look focused.
     * @private
     */
    _linkFocused: boolean;
    /**
     * Stores the matched row for typeahead
     * @private
     */
    _matchedTabularRow?: ITableSuggestionRow;
    get _effectiveShowSuggestions(): boolean;
    get _suggestionsPopoverId(): string;
    get accInfo(): {
        ariaHasPopup: import("@ui5/webcomponents-base/dist/types.js").AriaHasPopup | undefined;
        ariaAutoComplete: "list" | "none" | "inline" | "both" | undefined;
        ariaControls: string | undefined;
        ariaRoledescription: string | undefined;
        ariaDescribedBy: string | undefined;
        ariaInvalid: boolean | undefined;
        role: import("@ui5/webcomponents-base/dist/thirdparty/preact/jsx.js").JSXInternal.AriaRole | undefined;
        ariaDescription: string;
        accessibleDescription: string | undefined;
        ariaLabel: string | undefined;
    };
    get suggestionsTextId(): "" | "suggestionsText";
    get ariaDescribedByIds(): string;
    /**
     * The header cells of the app-provided `ui5-table-header-row`. Read straight from the
     * light DOM so the value is available synchronously, before the header row's own slots
     * have been processed.
     *
     * @private
     */
    get _columns(): TableHeaderCell[];
    get _allRows(): ITableSuggestionRow[];
    get _visibleRows(): ITableSuggestionRow[];
    onBeforeRendering(): void;
    _input(e: CustomEvent | InputEvent, eventType: string): void;
    /**
     * @private
     */
    _handleTabularPopoverOpen(): void;
    /**
     * @private
     */
    _handleTabularTypeAhead(): void;
    /**
     * @private
     */
    _getFirstMatchingRow(current: string): ITableSuggestionRow | undefined;
    /**
     * @private
     */
    _performRowTypeAhead(row: ITableSuggestionRow): void;
    _selectMatchingRow(row: ITableSuggestionRow): void;
    _updateRowClasses(): void;
    onAfterRendering(): void;
    /**
     * Updates event listeners for links in value state message.
     * @private
     */
    _updateValueStateLinks(): void;
    /**
     * @private
     */
    _adjustSelectionRange(): void;
    _onTableRowClick(e: MouseEvent): void;
    _onTableRowMouseDown(e: MouseEvent): void;
    _click(): void;
    _selectRow(row: ITableSuggestionRow, keyboardUsed: boolean): void;
    _getRowValue(row: ITableSuggestionRow): string;
    _deselectAllRows(): void;
    _clearRowSelection(): void;
    _onkeydown(e: KeyboardEvent): void;
    _navigateRows(forward: boolean): void;
    /**
     * Moves visual focus to the visible row at the given index, previews its value,
     * announces it and scrolls it into view. Shared by arrow keys and Home/End/PageUp/PageDown.
     *
     * @private
     */
    _focusRowAtIndex(index: number): void;
    _handleEscape(): void;
    _handleCtrlAltF8(): void;
    _addLinksEventListeners(): void;
    _clearPopoverFocusAndSelection(): void;
    get _hasTabularSuggestions(): boolean;
    get shouldDisplayOnlyValueStateMessage(): boolean;
    get _columnsCount(): number;
    get _isRowFocused(): boolean;
    get _isSuggestionsFocused(): boolean;
    /**
     * Announces the currently selected row to screen readers using a live region.
     * Includes the row position and all column values with their headers.
     *
     * @private
     */
    _announceSelectedRow(rowIndex: number): void;
    /**
     * Clears the announcement text when closing the popover.
     *
     * @private
     */
    _clearAnnouncement(): void;
    /**
     * Returns the tabular suggestions popover element
     *
     * @private
     */
    _getTabularPopover(): ResponsivePopover | null | undefined;
    /**
     * Forwards the suggestions scroll as a public `suggestion-scroll` event.
     *
     * @private
     */
    _onTableScroll(e: Event): void;
    /**
     * Scrolls the row at the given index into view within the suggestions popover.
     *
     * @private
     */
    _scrollRowIntoView(rowIndex: number): void;
    /**
     * Override focusout handler to prevent closing popover when clicking inside it
     *
     * @private
     */
    _shouldSkipFocusOut(toBeFocused: HTMLElement): boolean;
    _onfocusout(e: FocusEvent): void;
    _handleChange(): void;
    _clear(): void;
    get _headerTitleText(): string;
    get suggestionsText(): string;
    get _popupLabel(): string;
    get availableSuggestionsCount(): string | undefined;
    get _suggestionsOkButtonText(): string;
    get _suggestionsCancelButtonText(): string;
    _afterOpenPicker(): void;
    _afterClosePicker(): void;
    _confirmMobileValue(): void;
    _cancelMobileValue(): void;
    get styles(): {
        innerInput: {
            padding: string;
        };
        suggestionsPopover: {
            "min-width": string;
            "max-width": string;
        };
        suggestionPopoverHeader: {
            display: string;
            width: string;
            "max-width": string;
        };
    };
}
export default InputTableSuggest;
export type { ITableSuggestionRow, InputTableSuggestSelectionChangeEventDetail, InputTableSuggestScrollEventDetail, };
