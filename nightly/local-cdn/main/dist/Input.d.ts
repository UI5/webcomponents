import type UI5Element from "@ui5/webcomponents-base/dist/UI5Element.js";
import type { DefaultSlot } from "@ui5/webcomponents-base/dist/UI5Element.js";
import type { UI5CustomEvent } from "@ui5/webcomponents-base";
import type { ClassMap } from "@ui5/webcomponents-base/dist/types.js";
import type SuggestionItem from "./SuggestionItem.js";
import type { SuggestionComponent } from "./features/InputSuggestions.js";
import type InputSuggestions from "./features/InputSuggestions.js";
import InputField, { INPUT_ACTIONS } from "./InputField.js";
import type { InputAccInfo, InputEventDetail } from "./InputField.js";
import type { ListItemClickEventDetail, ListSelectionChangeEventDetail } from "./List.js";
import type { ListItemBaseClickEventDetail } from "./ListItemBase.js";
import type ResponsivePopover from "./ResponsivePopover.js";
import InputSuggestionsFilter from "./types/InputSuggestionsFilter.js";
/**
 * Interface for components that represent a suggestion item, usable in `ui5-input`
 * @public
 */
interface IInputSuggestionItem extends UI5Element {
    focused: boolean;
    additionalText?: string;
    items?: IInputSuggestionItem[];
    eventDetails: {
        click?: ListItemBaseClickEventDetail;
    };
}
interface IInputSuggestionItemSelectable extends IInputSuggestionItem {
    text?: string;
    selected: boolean;
}
type InputSelectionChangeEventDetail = {
    item: IInputSuggestionItem | null;
};
type InputSuggestionScrollEventDetail = {
    scrollTop: number;
    scrollContainer: HTMLElement;
};
/**
 * @class
 * ### Overview
 *
 * The `ui5-input` component allows the user to enter and edit text or numeric values in one line.
 *
 * Additionally, you can provide `suggestionItems`
 * that are displayed in a popover right under the input. Keep in mind that `ui5-input` with type `Number` does not support suggestions.
 *
 * The text field can be editable or read-only (`readonly` property),
 * and it can be enabled or disabled (`disabled` property).
 * To visualize semantic states, such as "Negative" or "Critical", the `valueState` property is provided.
 * When the user makes changes to the text, the change event is fired,
 * which enables you to react on any text change.
 *
 * ### Keyboard Handling
 * The `ui5-input` provides the following keyboard shortcuts:
 *
 * - [Escape] - Closes the suggestion list, if open. If closed or not enabled, cancels changes and reverts to the value which the Input field had when it got the focus.
 * - [Enter] or [Return] - If suggestion list is open takes over the current matching item and closes it. If value state or group header is focused, does nothing.
 * - [Down] - Focuses the next matching item in the suggestion list. Selection-change event is fired.
 * - [Up] - Focuses the previous matching item in the suggestion list. Selection-change event is fired.
 * - [Home] - If focus is in the text input, moves caret before the first character. If focus is in the list, highlights the first item and updates the input accordingly.
 * - [End] - If focus is in the text input, moves caret after the last character. If focus is in the list, highlights the last item and updates the input accordingly.
 * - [Page Up] - If focus is in the list, moves highlight up by page size (10 items by default). If focus is in the input, does nothing.
 * - [Page Down] - If focus is in the list, moves highlight down by page size (10 items by default). If focus is in the input, does nothing.
 * - [Ctrl]+[Alt]+[F8] or [Command]+[Option]+[F8] - Focuses the first link in the value state message, if available. Pressing [Tab] moves the focus to the next link in the value state message, or closes the value state message if there are no more links.
 *
 * ### ES6 Module Import
 *
 * `import "@ui5/webcomponents/dist/Input.js";`
 *
 * @constructor
 * @extends InputField
 * @public
 * @csspart root - Used to style the root DOM element of the Input component
 * @csspart input - Used to style the native input element
 * @csspart clear-icon - Used to style the clear icon, which can be pressed to clear user input text
 * @ui5subcomponent InputIcon
 * @ui5subcomponent SuggestionItem
 * @ui5subcomponent SuggestionItemCustom
 * @ui5subcomponent SuggestionItemGroup
 */
declare class Input extends InputField implements SuggestionComponent {
    eventDetails: InputField["eventDetails"] & {
        "selection-change": InputSelectionChangeEventDetail;
        "type-ahead": void;
        "suggestion-scroll": InputSuggestionScrollEventDetail;
        "open": void;
        "close": void;
    };
    /**
     * Defines if characters within the suggestions are to be highlighted
     * in case the input value matches parts of the suggestions text.
     *
     * **Note:** takes effect when `showSuggestions` is set to `true`
     * @default false
     * @private
     * @since 1.0.0
     */
    highlight: boolean;
    /**
    /**
     * Defines whether the value will be autcompleted to match an item
     * @default false
     * @public
     * @since 1.4.0
     */
    noTypeahead: boolean;
    /**
     * Defines whether the component should show suggestions, if such are present.
     *
     * @default false
     * @public
     */
    showSuggestions: boolean;
    /**
    /**
     * Defines whether the suggestions picker is open.
     * The picker will not open if the `showSuggestions` property is set to `false`, the input is disabled or the input is readonly.
     * The picker will close automatically and `close` event will be fired if the input is not in the viewport.
     * @default false
     * @public
     * @since 2.0.0
     */
    open: boolean;
    /**
     * Defines the filter type of the component.
     * @default "None"
     * @public
     * @since 2.19.0
     */
    filter: `${InputSuggestionsFilter}`;
    _listWidth?: number;
    /**
     * @private
     */
    Suggestions?: InputSuggestions;
    /**
     * Defines the suggestion items.
     *
     * **Note:** The suggestions would be displayed only if the `showSuggestions`
     * property is set to `true`.
     *
     * **Note:** The `<ui5-suggestion-item>`, `<ui5-suggestion-item-group>` and `ui5-suggestion-item-custom` are recommended to be used as suggestion items.
     *
     * **Note:** Input with type `Number` does not support suggestions.
     *
     * @public
     */
    suggestionItems: DefaultSlot<IInputSuggestionItem>;
    hasSuggestionItemSelected: boolean;
    valueBeforeItemSelection: string;
    valueBeforeSelectionStart: string;
    typedInValue: string;
    _shouldAutocomplete?: boolean;
    _isKeyNavigation?: boolean;
    _indexOfSelectedItem: number;
    _selectedText?: string;
    _changeToBeFired?: boolean;
    _matchedSuggestionItem?: IInputSuggestionItemSelectable;
    _performTextSelection?: boolean;
    _isLatestValueFromSuggestions: boolean;
    _isChangeTriggeredBySuggestion: boolean;
    static SuggestionsClass?: typeof InputSuggestions;
    get _effectiveShowSuggestions(): boolean;
    constructor();
    _highlightSuggestionItem(item: SuggestionItem): void;
    _isGroupItem(item: IInputSuggestionItem): boolean;
    onBeforeRendering(): void;
    onAfterRendering(): void;
    _adjustSelectionRange(): void;
    _onkeydown(e: KeyboardEvent): void;
    _handleEscape(): void;
    _shouldSkipFocusOut(toBeFocused: HTMLElement): boolean;
    _click(): void;
    _input(e: CustomEvent<InputEventDetail> | InputEvent, eventType: string): void;
    _onfocusin(e: FocusEvent): void;
    _onfocusout(e: FocusEvent): void;
    _clear(): void;
    _addLinksEventListeners(): void;
    get currentItemIndex(): number;
    _handleUp(e: KeyboardEvent): void;
    _handleDown(e: KeyboardEvent): void;
    _handleSpace(e: KeyboardEvent): void;
    _handleTab(): void;
    _handlePageUp(e: KeyboardEvent): void;
    _handlePageDown(e: KeyboardEvent): void;
    _handleHome(e: KeyboardEvent): void;
    _handleEnd(e: KeyboardEvent): void;
    _clearPopoverFocusAndSelection(): void;
    _handleChange(): void;
    _scroll(e: UI5CustomEvent<ResponsivePopover, "scroll">): void;
    _startsWithMatchingItems(str: string): Array<IInputSuggestionItemSelectable>;
    _getFirstMatchingItem(current: string): IInputSuggestionItemSelectable | undefined;
    _handleSelectionChange(e: CustomEvent<ListSelectionChangeEventDetail>): void;
    _selectMatchingItem(item: IInputSuggestionItemSelectable): void;
    _filterItems(value: string): void;
    _filterGroups(filterType: `${InputSuggestionsFilter}`, groupItems: IInputSuggestionItem[]): IInputSuggestionItem[];
    _resetItemVisibility(): void;
    _handleTypeAhead(item: IInputSuggestionItemSelectable): void;
    _closePicker(): void;
    _confirmMobileValue(): void;
    _cancelMobileValue(): void;
    _afterOpenPicker(): void;
    _afterClosePicker(): void;
    _handlePickerAfterOpen(): void;
    _handlePickerAfterClose(): void;
    enableSuggestions(): void;
    acceptSuggestion(item: IInputSuggestionItemSelectable, keyboardUsed: boolean): void;
    /**
     * Updates the input value on item select.
     * @param item The item that is on select
     */
    updateValueOnSelect(item: IInputSuggestionItem): void;
    fireEventByAction(action: INPUT_ACTIONS, e: InputEvent): void;
    getInputValue(): string;
    getInputDOMRef(): HTMLInputElement | null;
    getInputDOMRefSync(): HTMLInputElement | null;
    /**
     * Returns if the suggestions popover is scrollable.
     * The method returns `Promise` that resolves to true,
     * if the popup is scrollable and false otherwise.
     */
    isSuggestionsScrollable(): boolean | Promise<boolean>;
    onItemMouseDown(e: MouseEvent): void;
    onItemSelected(suggestionItem: IInputSuggestionItemSelectable, keyboardUsed: boolean): void;
    _handleSuggestionItemPress(e: CustomEvent<ListItemClickEventDetail>): void;
    onItemSelect(item: IInputSuggestionItem): void;
    get _flattenItems(): Array<IInputSuggestionItem>;
    get _selectableItems(): Array<IInputSuggestionItemSelectable>;
    announceSelectedItem(): void;
    fireSelectionChange(item: IInputSuggestionItem | null, isValueFromSuggestions: boolean): void;
    fireResetSelectionChange(): void;
    get _headerTitleText(): string;
    get _suggestionsOkButtonText(): string;
    get _suggestionsCancelButtonText(): string;
    get _popupLabel(): string;
    get suggestionsTextId(): "" | "suggestionsText";
    get ariaDescribedByIds(): string;
    get accInfo(): {
        ariaRoledescription: string | undefined;
        ariaDescribedBy: string | undefined;
        ariaInvalid: boolean | undefined;
        ariaHasPopup: import("@ui5/webcomponents-base").AriaHasPopup | undefined;
        ariaAutoComplete: "list" | "none" | "inline" | "both" | undefined;
        role: import("@ui5/webcomponents-base/dist/thirdparty/preact/jsx.js").JSXInternal.AriaRole | undefined;
        ariaControls: string | undefined;
        ariaExpanded: boolean | undefined;
        ariaDescription: string;
        accessibleDescription: string | undefined;
        ariaLabel: string | undefined;
    };
    get itemSelectionAnnounce(): string;
    get classes(): ClassMap;
    get styles(): {
        suggestionPopoverHeader: {
            display: string;
            width: string;
            "max-width": string;
        };
        suggestionsPopover: {
            "min-width": string;
            "max-width": string;
        };
        innerInput: {
            padding: string;
        };
    };
    get suggestionSeparators(): "None";
    get shouldDisplayOnlyValueStateMessage(): boolean;
    get hasValueStateMessage(): boolean;
    get suggestionsText(): string;
    get availableSuggestionsCount(): string | undefined;
    get _isSuggestionsFocused(): boolean | undefined;
}
export default Input;
export type { IInputSuggestionItem, IInputSuggestionItemSelectable, InputSuggestionScrollEventDetail, InputSelectionChangeEventDetail, InputAccInfo, InputEventDetail, };
