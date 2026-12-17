import property from "@ui5/webcomponents-base/dist/decorators/property.js";
import slot from "@ui5/webcomponents-base/dist/decorators/slot-strict.js";
import event from "@ui5/webcomponents-base/dist/decorators/event-strict.js";
import customElement from "@ui5/webcomponents-base/dist/decorators/customElement.js";
import { isPhone } from "@ui5/webcomponents-base/dist/Device.js";
import type I18nBundle from "@ui5/webcomponents-base/dist/i18nBundle.js";
import type Popover from "@ui5/webcomponents/dist/Popover.js";
import type List from "@ui5/webcomponents/dist/List.js";
import {
	isUp,
	isDown,
	isEnter,
	isBackSpace,
	isDelete,
	isEscape,
	isTabNext,
	isTabPrevious,
	isPageUp,
	isPageDown,
	isHome,
	isEnd,
} from "@ui5/webcomponents-base/dist/Keys.js";

import SearchTemplate from "./SearchTemplate.js";
import SearchCss from "./generated/themes/Search.css.js";
import SearchField from "./SearchField.js";
import { StartsWith } from "@ui5/webcomponents/dist/Filters.js";
import type UI5Element from "@ui5/webcomponents-base/dist/UI5Element.js";
import type SearchItem from "./SearchItem.js";
import jsxRenderer from "@ui5/webcomponents-base/dist/renderer/JsxRenderer.js";
import type Button from "@ui5/webcomponents/dist/Button.js";
import type IllustratedMessage from "./IllustratedMessage.js";
import type SearchItemGroup from "./SearchItemGroup.js";
import type SearchMessageArea from "./SearchMessageArea.js";
import { SEARCH_CANCEL_BUTTON, SEARCH_SUGGESTIONS } from "./generated/i18n/i18n-defaults.js";
import { i18n } from "@ui5/webcomponents-base/dist/decorators.js";
import type { InputEventDetail } from "@ui5/webcomponents/dist/Input.js";
import type Input from "@ui5/webcomponents/dist/Input.js";
import type { PopupBeforeCloseEventDetail } from "@ui5/webcomponents/dist/Popup.js";
import type Select from "@ui5/webcomponents/dist/Select.js";
import type { Slot, DefaultSlot } from "@ui5/webcomponents-base/dist/UI5Element.js";
import type { ListItemBaseClickEventDetail } from "@ui5/webcomponents/dist/ListItemBase.js";

interface ISearchSuggestionItem extends UI5Element {
	selected: boolean;
	text: string;
	items?: ISearchSuggestionItem[];
	eventDetails: { click?: ListItemBaseClickEventDetail };
}

type SearchEventDetails = {
	item?: ISearchSuggestionItem;
}

/**
 * @class
 *
 * ### Overview
 *
 * A `ui5-search` is an input with suggestions, used for user search.
 *
 * The `ui5-search` consists of several elements parts:
 * - Scope - displays a select in the beggining of the component, used for filtering results by their scope.
 * - Input field - for user input value
 * - Clear button - gives the possibility for deleting the entered value
 * - Search button - a primary button for performing search, when the user has entered a search term
 * - Suggestions - a list with available search suggestions
 *
 * ### ES6 Module Import
 *
 * `import "@ui5/webcomponents-fiori/dist/Search.js";`
 *
 * @constructor
 * @extends SearchField
 * @public
 * @since 2.9.0
 * @experimental
 * @csspart popover - Used to style the suggestions popup
 * @since 2.24.0
 * @ui5subcomponent SearchItem
 * @ui5subcomponent SearchItemGroup
 * @ui5subcomponent SearchItemShowMore
 * @ui5subcomponent SearchMessageArea
 * @ui5subcomponent SearchScope
 */
@customElement({
	tag: "ui5-search",
	languageAware: true,
	renderer: jsxRenderer,
	template: SearchTemplate,
	styles: [
		SearchField.styles,
		SearchCss,
	],
})

/**
 * Fired when the popup is opened.
 *
 * @public
 */
@event("open")

/**
 * Fired when the popup is closed.
 *
 * @public
 */
@event("close")

class Search extends SearchField {
	eventDetails!: SearchField["eventDetails"] & {
		search: SearchEventDetails,
		"popup-action-press": void,
		"open": void,
		"close": void,
	};

	/**
	 * Indicates whether a loading indicator should be shown in the popup.
	 * @default false
	 * @public
	 */
	@property({ type: Boolean })
	loading = false;

	/**
	 * Defines whether the value will be autcompleted to match an item.
	 * @default false
	 * @public
	 */
	@property({ type: Boolean })
	noTypeahead = false;

	/**
	 * Defines the Search suggestion items.
	 *
	 * @public
	 */
	@slot({
		type: HTMLElement,
		"default": true,
		invalidateOnChildChange: true,
	})
	items!: DefaultSlot<SearchItem | SearchItemGroup>;

	/**
	 * Defines the popup footer action button.
	 *
	 * @public
	 */
	@slot()
	action!: Slot<Button>;

	/**
	 * Defines the illustrated message to be shown in the popup.
	 *
	 * @public
	 */
	@slot()
	illustration!: Slot<IllustratedMessage>;

	/**
	 * Defines the illustrated message to be shown in the popup.
	 *
	 * @public
	 */
	@slot()
	messageArea!: Slot<SearchMessageArea>;

	/**
	 * Indicates whether the items picker is open.
	 * @public
	 */
	@property({ type: Boolean })
	open = false;

	/**
	 * Defines the inner stored value of the component.
	 *
	 * **Note:** The property is updated upon typing.
	 * @default ""
	 * @private
	 */
	@property({ noAttribute: true })
	_innerValue?: string;

	/**
	 * Determines whether the item selection should be performed on mobile devices.
	 * Similar to _performTextSelection on desktop
	 * @private
	 */
	@property({ type: Boolean })
	_performItemSelectionOnMobile?: boolean;

	/**
	 * Based on the key pressed, determines if the autocomplete should be performed.
	 * @private
	 */
	_shouldAutocomplete?: boolean;

	/**
	 * Determines whether a text selection should be performed.
	 * @private
	 */
	_performTextSelection?: boolean;

	/**
	 * Holds the typed value from the user.
	 * @private
	 */
	_typedInValue: string;

	/**
	 * Holds the typed value before opening the picker.
	 * @private
	 */
	_valueBeforeOpen: string;

	/**
	 * Holds the original typed value before arrow key navigation in dropdown.
	 * Used to restore the value when navigating back to the input field.
	 * @private
	 */
	_valueBeforeArrowNav?: string;

	/**
	 * Holds the currently proposed item which will be selected if the user presses Enter.
	 * @private
	 */
	_proposedItem?: ISearchSuggestionItem;

	/**
	 * This property is used during rendering to indicate that the user has started typing in the input
	 * @private
	 */
	_isTyping: boolean;

	/**
	 * Bound reference to the delete handler for proper event listener removal.
	 * @private
	 */
	_deleteHandler: (e: CustomEvent) => void;

	/**
	 * Tracks whether the most recent change to the `open` property originated
	 * from the component's internal control logic (through `_setInternalOpen`)
	 * rather than from the application. Consumed and reset on each reconciliation.
	 * @private
	 */
	_openChangedInternally: boolean;

	/**
	 * Holds the `open` value committed during the previous reconciliation.
	 * Used together with `_openChangedInternally` to tell an application-driven
	 * change to `open` apart from a re-render where `open` was not touched.
	 * @private
	 */
	_lastOpenState: boolean;

	@i18n("@ui5/webcomponents-fiori")
	static i18nBundle: I18nBundle;

	constructor() {
		super();

		// The typed in value.
		this._typedInValue = "";
		this._valueBeforeOpen = this.getAttribute("value") || "";
		this._isTyping = false;

		this._openChangedInternally = false;
		this._lastOpenState = this.open;

		this._deleteHandler = this._onItemDelete.bind(this);
	}

	onBeforeRendering() {
		super.onBeforeRendering();

		if (this.collapsed && !isPhone()) {
			this.open = false;
			this._lastOpenState = false;
			this._openChangedInternally = false;
			return;
		}

		const innerInput = this.nativeInput;
		const autoCompletedChars = innerInput && (innerInput.selectionEnd! - innerInput.selectionStart!);

		// The public `open` property is application-controlled and takes higher
		// precedence. Internal writes go through `_setInternalOpen`, which raises
		// `_openChangedInternally`. A change is treated as application-driven only
		// when that flag is not set AND `open` differs from the last committed
		// state; that distinguishes an app write from a plain re-render (e.g. when
		// lazy-loaded items arrive) where the internal auto-open logic must still run.
		const appControlledOpen = !this._openChangedInternally && this.open !== this._lastOpenState;

		if (!appControlledOpen) {
			this.open = this.open || (this._popoupHasAnyContent() && this._isTyping && innerInput!.value.length > 0);
		} else if (!this.open) {
			// The application force-closed the picker; reset the typing state so the
			// internal auto-open logic does not immediately reopen it on next render.
			this._isTyping = false;
		}

		// If there is already a selection the autocomplete has already been performed
		if (this._shouldAutocomplete && !autoCompletedChars) {
			const item = this._getFirstMatchingItem(this.value);
			this._proposedItem = item;

			if (item) {
				this._handleTypeAhead(item);
				this._selectMatchingItem(item);
			} else {
				this._deselectItems();
			}
		}

		if (isPhone() && this.open) {
			const item = this._getFirstMatchingItem(this.value);
			this._proposedItem = item;

			if (item && this._performItemSelectionOnMobile) {
				this._selectMatchingItem(item);
			}
		}

		// Update highlight text and attach delete listeners
		this._flattenItems.forEach(item => {
			(item as SearchItem).highlightText = this._typedInValue;

			// Listen for delete events on each item
			// Using capture phase to ensure we catch it before application handlers
			item.removeEventListener("ui5-delete", this._deleteHandler as EventListener, true);
			item.addEventListener("ui5-delete", this._deleteHandler as EventListener, true);
		});

		// Commit the resolved open state and clear the internal-change flag so the
		// next reconciliation can tell an application-driven change to `open` apart
		// from a re-render where `open` was not touched.
		this._lastOpenState = this.open;
		this._openChangedInternally = false;
	}

	onAfterRendering(): void {
		const innerInput = this.nativeInput;

		if (this._performTextSelection && innerInput && innerInput.value !== this._innerValue) {
			innerInput.value = this._innerValue || "";
		}

		if (this._performTextSelection && this._typedInValue.length && this.value.length) {
			innerInput?.setSelectionRange(this._typedInValue.length, this.value.length);
		}

		this._performTextSelection = false;

		if (!this.collapsed) {
			this.style.setProperty("--search_width", `${this.getBoundingClientRect().width}px`);
		}
	}

	_handleMobileInput(e: CustomEvent<InputEventDetail>) {
		this.value = (e.target as Input).value;
		this._performItemSelectionOnMobile = this._shouldPerformSelectionOnMobile(e.detail.inputType);

		this.fireDecoratorEvent("input");
	}

	_shouldPerformSelectionOnMobile(inputType: string): boolean {
		const allowedEventTypes = [
			"deleteWordBackward",
			"deleteWordForward",
			"deleteSoftLineBackward",
			"deleteSoftLineForward",
			"deleteEntireSoftLine",
			"deleteHardLineBackward",
			"deleteHardLineForward",
			"deleteByDrag",
			"deleteByCut",
			"deleteContent",
			"deleteContentBackward",
			"deleteContentForward",
			"historyUndo",
		];

		return !this.noTypeahead && !allowedEventTypes.includes(inputType || "");
	}

	_handleTypeAhead(item: ISearchSuggestionItem) {
		const originalValue = item.text || "";

		this._typedInValue = this.value;
		this._innerValue = originalValue;
		this._performTextSelection = true;
		this.value = originalValue;
	}

	_startsWithMatchingItems(str: string): Array<ISearchSuggestionItem> {
		return StartsWith(str, this._flattenItems.filter(item => !this._isGroupItem(item) && !this._isShowMoreItem(item)), "text");
	}

	_isGroupItem(item: HTMLElement): item is SearchItemGroup {
		return item.hasAttribute("ui5-search-item-group");
	}

	_isShowMoreItem(item: ISearchSuggestionItem) {
		return item.hasAttribute("ui5-search-item-show-more");
	}

	_deselectItems() {
		this._flattenItems.forEach(item => {
			item.selected = false;
		});
	}

	_selectMatchingItem(item: ISearchSuggestionItem) {
		this._deselectItems();
		item.selected = true;
	}

	_handleDown(e: KeyboardEvent) {
		if (this.open) {
			e.preventDefault();
			this._handleArrowDown();
		}
	}

	_handleArrowDown() {
		const focusableItems = this._getItemsList().listItems;
		const firstListItem = focusableItems.at(0);

		// Store the original value before navigation starts
		if (this._valueBeforeArrowNav === undefined) {
			this._valueBeforeArrowNav = this._typedInValue || this.value;
		}

		this._deselectItems();
		this.value = this._typedInValue || this.value;
		this._innerValue = this.value;

		// Clear any text selection to allow autocomplete to work again when navigating back
		const innerInput = this.nativeInput;
		if (innerInput) {
			innerInput.setSelectionRange(this.value.length, this.value.length);
		}

		firstListItem?.focus();
	}

	/**
	 * Sets the `open` property from internal control logic and flags the change
	 * as internally driven, so reconciliation can distinguish it from an
	 * application-driven change to `open`.
	 * @private
	 */
	_setInternalOpen(value: boolean) {
		// Only flag the change when `open` actually changes. A no-op assignment
		// does not invalidate the component (see UI5Element property setter), so
		// no reconciliation would run to clear the flag - leaving it stale and
		// causing a later application-driven change to be misread as internal.
		if (value === this.open) {
			return;
		}

		this._openChangedInternally = true;
		this.open = value;
	}

	_handleInnerClick() {
		if (isPhone()) {
			this._setInternalOpen(true);
		}
	}

	_handleSearchIconPress() {
		if (isPhone()) {
			this._setInternalOpen(true);
		} else {
			super._handleSearchIconPress();
		}
	}

	_handleEnter() {
		const prevented = !this.fireDecoratorEvent("search", { item: this._proposedItem });

		if (prevented) {
			return;
		}

		const innerInput = this.nativeInput!;

		innerInput.setSelectionRange(this.value.length, this.value.length);

		this._closePopupAndResetState();
	}

	_onMobileInputKeydown(e: KeyboardEvent) {
		if (isEnter(e)) {
			this.value = this.mobileInput?.value || this.value;
			this._handleEnter();

			this.blur();
		}

		// ArrowDown moves focus from the mobile dialog input into the suggestions list,
		// mirroring the desktop input (_onkeydown -> _handleDown). Without this the mobile
		// input and the list are not connected by the keyboard and arrow navigation is lost.
		if (isDown(e)) {
			this._handleDown(e);
		}

		if (isEscape(e)) {
			this._handleEscape();
		}
	}

	_handleSearchEvent() {
		this.fireDecoratorEvent("search", { item: this._proposedItem });
	}

	_closePopupAndResetState() {
		this._setInternalOpen(false);
		this._isTyping = false;
		this._valueBeforeArrowNav = undefined;
	}

	_handleEscape() {
		// If arrow navigation was active, restore the original typed value
		if (this._valueBeforeArrowNav !== undefined) {
			this.value = this._valueBeforeArrowNav;
			this._innerValue = this._valueBeforeArrowNav;
			this._valueBeforeArrowNav = undefined;
		} else {
			this.value = this._typedInValue || this.value;
			this._innerValue = this.value;
		}
		this._isTyping = false;
	}

	_handleInput(e: InputEvent) {
		super._handleInput(e);
		this._typedInValue = this.value;
		this._proposedItem = undefined;
		this._valueBeforeArrowNav = undefined;

		if (isPhone()) {
			return;
		}

		this._isTyping = true;
		this._setInternalOpen(this.value.length > 0 && this._popoupHasAnyContent());
	}

	_handleClear(): void {
		super._handleClear();

		this._typedInValue = "";
		this._innerValue = "";
		this._shouldAutocomplete = false;
		this._valueBeforeArrowNav = undefined;
		this._setInternalOpen(false);
	}

	_popoupHasAnyContent() {
		return this.items.length > 0 || this.illustration.length > 0 || this.messageArea.length > 0 || this.loading || this.action.length > 0;
	}

	_onItemKeydown(e: KeyboardEvent) {
		const target = e.target as HTMLElement;
		// if focus is on the group header (in group's shadow dom) the target is the group itself,
		// if so using getFocusDomRef ensures the actual focused element is used
		const focusedItem = this._isGroupItem(target) ? target?.getFocusDomRef() : target;
		const focusableItems = this._getItemsList().listItems;
		const isFirstItem = focusableItems.at(0) === focusedItem;
		const isLastItem = focusableItems.at(-1) === focusedItem;
		const isArrowUp = isUp(e);
		const isArrowDown = isDown(e);

		// Tab and Shift+Tab follow the native tab order, leaving the popover is handled in _onPopoverKeydown
		if (isTabNext(e) || isTabPrevious(e)) {
			return;
		}

		e.preventDefault();

		if (isFirstItem && isArrowUp) {
			// Restore original value when navigating back to input
			if (this._valueBeforeArrowNav !== undefined) {
				this.value = this._valueBeforeArrowNav;
				this._innerValue = this._valueBeforeArrowNav;
				this._valueBeforeArrowNav = undefined;
			}

			this._focusSearchInput();
			this._shouldAutocomplete = true;
		}

		if (isEscape(e)) {
			this._handleEscape();
		}

		if (isLastItem && isArrowDown) {
			this._getFooterButton()?.focus();
		}
	}

	/**
	 * Returns focus to the active search input. On phone the open picker is a full-screen
	 * dialog with its own input (`mobileInput`); the host focus ref sits under the dialog,
	 * so focusing the host would lose the focus. Target the dialog input directly in that case.
	 * @private
	 */
	_focusSearchInput() {
		if (isPhone() && this.mobileInput) {
			this.mobileInput.focus();
		} else {
			this.nativeInput?.focus();
		}
	}

	_onListItemFocusIn(e: FocusEvent) {
		// Update input value when an item gets focus during arrow navigation
		if (this._valueBeforeArrowNav === undefined) {
			return;
		}

		const target = e.target as HTMLElement;
		const item = target as ISearchSuggestionItem;

		// Don't update input value when focus is on action buttons or delete button
		if (target.hasAttribute("ui5-button") || target.hasAttribute("ui5-icon")) {
			return;
		}

		if (item && item.text && !this._isShowMoreItem(item)) {
			this.value = item.text;
			this._innerValue = item.text;
		}
	}

	_onItemClick(e: CustomEvent) {
		const item = e.detail.item as ISearchSuggestionItem;
		const prevented = !this.fireDecoratorEvent("search", { item });

		if (prevented) {
			return;
		}

		this.value = item.text;
		this._innerValue = this.value;
		this._typedInValue = this.value;
		this._shouldAutocomplete = false;
		this._performTextSelection = true;
		this._valueBeforeArrowNav = undefined;
		this._setInternalOpen(false);
		this._isTyping = false;
		this.focus();
	}

	_onItemDelete(e: CustomEvent) {
		// If we're in arrow navigation mode and an item was deleted,
		// update the input to show the next matching item
		if (this._valueBeforeArrowNav !== undefined) {
			const deletedItem = e.target as ISearchSuggestionItem;

			// Wait for the item to be removed from DOM
			setTimeout(() => {
				const nextItem = this._getFirstMatchingItem(this._valueBeforeArrowNav!);

				if (nextItem && nextItem !== deletedItem) {
					this.value = nextItem.text;
					this._innerValue = nextItem.text;
					this._selectMatchingItem(nextItem);
					nextItem.focus();
				} else {
					// No more matching items, restore original typed value
					this.value = this._valueBeforeArrowNav!;
					this._innerValue = this._valueBeforeArrowNav!;
					this._deselectItems();
					this.nativeInput?.focus();
				}
			}, 0);
		}
	}

	_onkeydown(e: KeyboardEvent) {
		super._onkeydown(e);

		if (this.loading) {
			return;
		}

		this._shouldAutocomplete = !this.noTypeahead
			&& !(isBackSpace(e) || isDelete(e) || isEscape(e) || isUp(e) || isDown(e) || isTabNext(e) || isEnter(e) || isPageUp(e) || isPageDown(e) || isHome(e) || isEnd(e) || isEscape(e));

		if (isDown(e)) {
			this._handleDown(e);
		}

		if (isEscape(e)) {
			this._handleEscape();
		}

		// deselect item on backspace or delete
		if (isBackSpace(e) || isDelete(e)) {
			this._deselectItems();
		}
	}

	_onFocusOutSearch(e:FocusEvent) {
		const target = e.relatedTarget as HTMLElement;

		if (this._getPicker().contains(target) || this.contains(target)) {
			return;
		}

		this._setInternalOpen(false);
		this._isTyping = false;
	}

	_handleBeforeClose(e: CustomEvent<PopupBeforeCloseEventDetail>) {
		if (e.detail.escPressed) {
			this.focus();
		}
	}

	_handleCancel() {
		this._handleClose();
		this.value = this._valueBeforeOpen;
		this.fireDecoratorEvent("input");
	}

	_handleClose() {
		this._setInternalOpen(false);
		this._isTyping = false;
		this._valueBeforeArrowNav = undefined;
		this.fireDecoratorEvent("close");
	}

	_handleBeforeOpen() {
		this._valueBeforeOpen = this.value;

		if (isPhone() && this.mobileInput) {
			this.mobileInput.value = this.value;
		}
	}

	_handleOpen() {
		this.fireDecoratorEvent("open");
	}

	/**
	 * The popover tab stops are the list (the item actions are reached with F2) and the footer action.
	 * Tab from the last of them leaves the component, like ui5-multi-combobox: the focus returns to the input
	 * and the native Tab moves it to the next element on the page - otherwise the popover would wrap the focus.
	 * On phone the picker is a modal dialog and keeps the focus inside.
	 * @private
	 */
	_onPopoverKeydown(e: KeyboardEvent) {
		const footerButton = this._getFooterButton();

		if (isTabNext(e) && !isPhone() && (!footerButton || e.target === footerButton)) {
			this.nativeInput?.focus();
			this._setInternalOpen(false);
		}
	}

	_handleActionKeydown(e: KeyboardEvent) {
		if (isUp(e)) {
			this._flattenItems[this._flattenItems.length - 1].focus();
		}
	}

	_onFooterButtonClick() {
		this.fireDecoratorEvent("popup-action-press");
	}

	_getFirstMatchingItem(current: string): ISearchSuggestionItem | undefined {
		if (!this._flattenItems.length || !current) {
			return;
		}

		const startsWithMatches = this._startsWithMatchingItems(current);

		if (!startsWithMatches.length) {
			return undefined;
		}

		return startsWithMatches[0];
	}

	_getPicker() {
		return this.shadowRoot!.querySelector<Popover>("#ui5-search-list")!;
	}

	_getItemsList(): List {
		return this._getPicker().querySelector(".ui5-search-list") as List;
	}

	_getFooterButton(): Button {
		return this.action[0];
	}

	get _flattenItems(): Array<ISearchSuggestionItem> {
		return this.getSlottedNodes<ISearchSuggestionItem>("items").flatMap(item => {
			return this._isGroupItem(item) ? [item, ...item.items] : [item];
		});
	}

	get nativeInput() {
		const domRef = this.getDomRef();

		return domRef?.querySelector<HTMLInputElement>(`input`);
	}

	get mobileInput() {
		const domRef = this.shadowRoot;

		return domRef ? domRef.querySelector<Input>(`[ui5-input]`) : null;
	}

	get cancelButtonText() {
		return Search.i18nBundle.getText(SEARCH_CANCEL_BUTTON);
	}

	get suggestionsText() {
		return Search.i18nBundle.getText(SEARCH_SUGGESTIONS);
	}

	get scopeSelect() {
		const domRef = this.shadowRoot;

		return domRef ? domRef.querySelector<Select>(`[ui5-select]`) : null;
	}
}

Search.define();

export default Search;
