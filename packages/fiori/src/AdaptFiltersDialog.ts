import UI5Element from "@ui5/webcomponents-base/dist/UI5Element.js";
import customElement from "@ui5/webcomponents-base/dist/decorators/customElement.js";
import property from "@ui5/webcomponents-base/dist/decorators/property.js";
import slot from "@ui5/webcomponents-base/dist/decorators/slot.js";
import event from "@ui5/webcomponents-base/dist/decorators/event-strict.js";
import i18n from "@ui5/webcomponents-base/dist/decorators/i18n.js";
import jsxRenderer from "@ui5/webcomponents-base/dist/renderer/JsxRenderer.js";
import { renderFinished } from "@ui5/webcomponents-base/dist/Render.js";
import type I18nBundle from "@ui5/webcomponents-base/dist/i18nBundle.js";

import "@ui5/webcomponents/dist/Dialog.js";
import "@ui5/webcomponents/dist/Button.js";
import "@ui5/webcomponents/dist/Input.js";
import "@ui5/webcomponents/dist/Link.js";
import "@ui5/webcomponents/dist/Icon.js";
import "@ui5/webcomponents/dist/Select.js";
import "@ui5/webcomponents/dist/Option.js";
import "@ui5/webcomponents/dist/Label.js";
import "@ui5/webcomponents/dist/TabContainer.js";
import "@ui5/webcomponents/dist/Tab.js";
import "@ui5/webcomponents/dist/Toolbar.js";
import "@ui5/webcomponents/dist/ComboBox.js";
import "@ui5/webcomponents/dist/ComboBoxItem.js";
import "@ui5/webcomponents/dist/ToolbarSpacer.js";
import "@ui5/webcomponents/dist/Title.js";
import "@ui5/webcomponents/dist/Bar.js";
import "@ui5/webcomponents/dist/List.js";
import "@ui5/webcomponents/dist/ListItemCustom.js";
import "@ui5/webcomponents-icons/dist/search.js";
import "@ui5/webcomponents-icons/dist/hide.js";
import "@ui5/webcomponents-icons/dist/show.js";
import "@ui5/webcomponents-icons/dist/navigation-down-arrow.js";
import "@ui5/webcomponents-icons/dist/navigation-right-arrow.js";
import "@ui5/webcomponents-icons/dist/decline.js";
import "@ui5/webcomponents-icons/dist/grid.js";

import type FilterBarItem from "./FilterBarItem.js";
import type Input from "@ui5/webcomponents/dist/Input.js";

import {
	ADAPT_FILTERS_DIALOG_TITLE,
	ADAPT_FILTERS_DIALOG_LIST_TAB,
	ADAPT_FILTERS_DIALOG_GROUPS_TAB,
	ADAPT_FILTERS_DIALOG_FILTER_VALUES_VISIBILITY,
	ADAPT_FILTERS_DIALOG_SEARCH_PLACEHOLDER,
	ADAPT_FILTERS_DIALOG_EDIT_BUTTON,
	ADAPT_FILTERS_DIALOG_SORT_BUTTON,
	ADAPT_FILTERS_DIALOG_ADD_FILTER,
	ADAPT_FILTERS_DIALOG_ADD_FILTER_PLACEHOLDER,
	ADAPT_FILTERS_DIALOG_OK_BUTTON,
	ADAPT_FILTERS_DIALOG_FILTER_BUTTON,
	ADAPT_FILTERS_DIALOG_CANCEL_BUTTON,
	ADAPT_FILTERS_DIALOG_RESET_BUTTON,
	ADAPT_FILTERS_DIALOG_UNGROUPED,
	ADAPT_FILTERS_DIALOG_VISIBILITY_TOOLTIP,
	ADAPT_FILTERS_DIALOG_REMOVE_TOOLTIP,
	ADAPT_FILTERS_DIALOG_REORDER_TOOLTIP,
} from "./generated/i18n/i18n-defaults.js";

// Template
import AdaptFiltersDialogTemplate from "./AdaptFiltersDialogTemplate.js";

// Styles
import AdaptFiltersDialogCss from "./generated/themes/AdaptFiltersDialog.css.js";

type AdaptFiltersDialogSaveEventDetail = {
	selectedFilters: Array<FilterBarItem>;
	visibilityMap: Record<string, boolean>;
	reorderedKeys: Array<string>;
}

type AdaptFiltersDialogCancelEventDetail = {
	selectedFilters: Array<FilterBarItem>;
	escPressed: boolean;
}

type AdaptFiltersDialogFilterEventDetail = {
	selectedFilters: Array<FilterBarItem>;
	visibilityMap: Record<string, boolean>;
	reorderedKeys: Array<string>;
}

type AdaptFiltersDialogSelectionChangeEventDetail = {
	filter: FilterBarItem;
	visible: boolean;
	toggledFilterKeys: Array<string>;
	selectedFilterKeys: Array<string>;
	previousSelectedFilterKeys: Array<string>;
}

type AdaptFiltersDialogFilterRemoveEventDetail = {
	filter: FilterBarItem;
}

type AdaptFiltersDialogFilterAddEventDetail = {
	filterKey: string;
}

type AdaptFiltersDialogReorderEventDetail = {
	keys: Array<string>;
}

type AdaptFiltersDialogCloseEventDetail = {
	closeTrigger: "okButtonPressed" | "filterButtonPressed" | "cancelButtonPressed" | "escPressed" | "programmaticClose";
}

type AdaptFiltersDialogSearchEventDetail = {
	value: string;
}

type AdaptFiltersDialogResetEventDetail = {
	selectedFilterKeys: Array<string>;
	previousSelectedFilterKeys: Array<string>;
	reorderedKeys: Array<string>;
}

// A `groupName` of "default" means "no group". It doubles as the stable id of the ungrouped
// bucket in the Groups view, so it can never clash with an explicit group's name.
const UNGROUPED_ID = "default";

// Minimal structural shapes of the filter controls the dialog introspects.
// Controls are matched by capability (duck-typed) rather than tag name so the
// logic works regardless of which concrete web component is slotted.
type ControlWithValue = { value: string };
type ControlWithChecked = { checked: boolean };
type ControlWithTokens = { tokens: Array<{ text: string }> };
type ControlWithSelectedOption = { selectedOption?: { textContent: string | null, effectiveDisplayText?: string } };

const hasValue = (control: HTMLElement): control is HTMLElement & ControlWithValue => "value" in control;
const hasChecked = (control: HTMLElement): control is HTMLElement & ControlWithChecked => "checked" in control;
const hasTokens = (control: HTMLElement): control is HTMLElement & ControlWithTokens => Array.isArray((control as Partial<ControlWithTokens>).tokens);
const hasSelectedOption = (control: HTMLElement): control is HTMLElement & ControlWithSelectedOption => "selectedOption" in control;

// Captured state of a filter control at dialog-open time, used to roll back on Cancel/Reset.
type ControlSnapshot = {
	children: Array<Node>;
	value?: string;
	checked?: boolean;
};

/**
 * @class
 *
 * ### Overview
 *
 * The `ui5-adapt-filters-dialog` component provides an advanced dialog for managing
 * filter visibility and organization in FilterBar. It supports two view modes:
 * - List view: Flat list of all filters
 * - Groups view: Filters organized by categories
 *
 * ### Usage
 *
 * The dialog contains `ui5-filterbar-item` elements and provides features like:
 * - Filter visibility toggling
 * - Grouping by categories
 * - Value display
 * - Search functionality
 * - Add/remove filters
 *
 * ### ES6 Module Import
 *
 * `import "@ui5/webcomponents-fiori/dist/AdaptFiltersDialog.js";`
 *
 * @constructor
 * @extends UI5Element
 * @public
 * @since 2.30.0
 */
@customElement({
	tag: "ui5-adapt-filters-dialog",
	renderer: jsxRenderer,
	styles: AdaptFiltersDialogCss,
	template: AdaptFiltersDialogTemplate,
})

/**
 * Fired when the user confirms the dialog by clicking the "OK" button.
 *
 * @param {Array<FilterBarItem>} selectedFilters - Visible filter items
 * @param {Record<string, boolean>} visibilityMap - Filter visibility states by key
 * @public
 */
@event("filters-dialog-save")

/**
 * Fired when the user cancels the dialog.
 *
 * @param {Array<FilterBarItem>} selectedFilters - Current filter items
 * @param {boolean} escPressed - Whether the dialog was cancelled via the Escape key
 * @public
 */
@event("filters-dialog-cancel")

/**
 * Fired when the user clicks the "Filter" button (apply without closing).
 *
 * @param {Array<FilterBarItem>} selectedFilters - Visible filter items
 * @param {Record<string, boolean>} visibilityMap - Filter visibility states by key
 * @public
 */
@event("filter")

/**
 * Fired when a filter's visibility is toggled.
 *
 * @param {FilterBarItem} filter - The toggled filter item
 * @param {boolean} visible - New visibility state of the toggled filter
 * @param {Array<string>} toggledFilterKeys - Keys toggled by this change
 * @param {Array<string>} selectedFilterKeys - Visible filter keys after the change
 * @param {Array<string>} previousSelectedFilterKeys - Visible filter keys before the change
 * @public
 */
@event("filters-dialog-selection-change")

/**
 * Fired when a filter is removed.
 *
 * @param {FilterBarItem} filter - The removed filter item
 * @public
 */
@event("filter-remove")

/**
 * Fired when a new filter is added.
 *
 * @param {string} filterKey - The key of the added filter
 * @public
 */
@event("filter-add")

/**
 * Fired when filters are reordered via drag and drop.
 *
 * @param {Array<string>} keys - The new order of filter keys
 * @public
 */
@event("reorder")

/**
 * Fired when the dialog is about to open.
 *
 * @public
 */
@event("filters-dialog-open")

/**
 * Fired after the dialog is fully open.
 *
 * @public
 */
@event("after-filters-dialog-open")

/**
 * Fired when the dialog is closed.
 *
 * @param {string} closeTrigger - What triggered the close
 * @public
 */
@event("filters-dialog-close")

/**
 * Fired when the user types in the dialog's search field.
 *
 * @param {string} value - The current search value
 * @public
 */
@event("filters-dialog-search")

/**
 * Fired when the user clicks the "Reset" button.
 *
 * @param {Array<string>} selectedFilterKeys - Visible filter keys after reset
 * @param {Array<string>} previousSelectedFilterKeys - Visible filter keys before reset
 * @param {Array<string>} reorderedKeys - Filter key order after reset
 * @public
 */
@event("reset")

class AdaptFiltersDialog extends UI5Element {
	eventDetails!: {
		"filters-dialog-save": AdaptFiltersDialogSaveEventDetail;
		"filters-dialog-cancel": AdaptFiltersDialogCancelEventDetail;
		"filter": AdaptFiltersDialogFilterEventDetail;
		"filters-dialog-selection-change": AdaptFiltersDialogSelectionChangeEventDetail;
		"filter-remove": AdaptFiltersDialogFilterRemoveEventDetail;
		"filter-add": AdaptFiltersDialogFilterAddEventDetail;
		"reorder": AdaptFiltersDialogReorderEventDetail;
		"filters-dialog-open": void;
		"after-filters-dialog-open": void;
		"filters-dialog-close": AdaptFiltersDialogCloseEventDetail;
		"filters-dialog-search": AdaptFiltersDialogSearchEventDetail;
		"reset": AdaptFiltersDialogResetEventDetail;
	};

	/**
	 * Associates this dialog with a FilterBar by its DOM id.
	 *
	 * When set, the dialog syncs control values and visibility with the FilterBar's items
	 * (matched by `filter-key`) on open and on OK/Filter. The dialog still requires its own
	 * copy of the filter items in its default slot — the link does not source them.
	 * @public
	 */
	@property()
	filterBar = "";

	/**
	 * Direct reference to an owning FilterBar element (integrated mode).
	 * Takes precedence over the `filterBar` string ID when set.
	 * @private
	 */
	_filterBarElement: HTMLElement | null = null;

	/**
	 * Defines if the dialog is opened.
	 * @default false
	 * @public
	 */
	@property({ type: Boolean })
	open = false;

	/**
	 * When set, the Groups tab is shown allowing filters to be browsed by group name.
	 * @default false
	 * @public
	 */
	@property({ type: Boolean })
	considerGroupName = false;

	/**
	 * Defines whether users can reorder the filters (shows the "Sort" button).
	 * @default false
	 * @public
	 */
	@property({ type: Boolean })
	enableReordering = false;

	/**
	 * Defines the current view mode.
	 * @default "list"
	 * @public
	 */
	@property()
	viewMode: "list" | "groups" = "list";

	/**
	 * Defines the filter items that can be adapted.
	 * @public
	 */
	@slot({
		type: HTMLElement, "default": true, invalidateOnChildChange: true, individualSlots: true,
	})
	items!: Array<FilterBarItem>;

	/**
	 * Defines the available filters that can be added.
	 * Filters already in items will be automatically excluded.
	 * @public
	 */
	@slot({ type: HTMLElement, individualSlots: true })
	availableFilters!: Array<FilterBarItem>;

	/**
	 * Search value for filtering the list
	 * @private
	 */
	@property()
	_searchValue = "";

	/**
	 * Value bound to the Add Filter combobox; reset after each selection.
	 * @private
	 */
	@property()
	_addFilterValue = "";

	/**
	 * Visibility state per filter key
	 * @private
	 */
	@property({ noAttribute: true })
	_visibility: Record<string, boolean> = {};

	/**
	 * Expanded state per group name
	 * @private
	 */
	@property({ noAttribute: true })
	_expandedGroups: Record<string, boolean> = {};

	@property({ noAttribute: true })
	_sortMode = false;

	@property({ noAttribute: true })
	_editMode = false;

	@property({ noAttribute: true })
	_removedItems: Array<FilterBarItem> = [];

	// Cache invalidated in onBeforeRendering; avoids repeated linear scans of _removedKeys
	// and _removedItems inside hot rendering getters like _filteredItems.
	_removedKeySet: Set<string> | null = null;

	get _removedKeySetCurrent(): Set<string> {
		if (!this._removedKeySet) {
			this._removedKeySet = new Set([
				...this._removedKeys,
				...this._removedItems.map(item => this._getFilterKey(item)),
			]);
		}
		return this._removedKeySet;
	}

	/**
	 * Keys of filters that have been removed and committed (via OK/Filter).
	 * Persists across open/close so removed filters stay out of the standard list
	 * and remain offered in the Add Filter list until re-added.
	 * @private
	 */
	@property({ noAttribute: true })
	_removedKeys: Array<string> = [];

	/**
	 * Snapshot of `_removedKeys` captured when the dialog opens, used to roll back
	 * on Cancel/Reset.
	 * @private
	 */
	@property({ noAttribute: true })
	_openRemovedKeysSnapshot: Array<string> = [];

	@property({ noAttribute: true })
	_openVisibilitySnapshot: Record<string, boolean> = {};

	@property({ noAttribute: true })
	_itemOrder: Array<string> = [];

	@property({ noAttribute: true })
	_openItemOrderSnapshot: Array<string> = [];

	_openControlSnapshot: Map<string, ControlSnapshot> = new Map();

	_warnedLinkMissingKey = false;

	/** Set before programmatic close so before-close handler knows not to intercept it. */
	_closingInternally = false;

	/** Tracks the last rendered value of `open` to detect external open=false assignments. */
	_renderedOpen = false;

	/** Set by show() to indicate the dialog was properly initialised; used by the external
	 * open=false rollback path to know whether edit mode should be restored. */
	_openedViaShow = false;

	/** Set to true the first time show() is called; never reset. Used by _demotePromotedPoolItems
	 * to distinguish a never-opened dialog (no pool promotions possible) from one opened with
	 * zero default-slot items (pool items may still have been added and need demotion). */
	_showCalled = false;

	@i18n("@ui5/webcomponents-fiori")
	public static readonly i18nBundle: I18nBundle;

	onBeforeRendering() {
		this._removedKeySet = null;

		// Detect external open=false (e.g. <AdaptFiltersDialog open={false}> or test setting .open).
		// Roll back state silently and fire programmaticClose (same as close(), but open is already false).
		// NOTE: _closingInternally is set to true here and cleared by _handleDialogBeforeClose when
		// the inner Dialog fires before-close. If the Dialog was never rendered (e.g. the component
		// was unmounted before it upgraded), before-close never fires and the flag stays true until
		// the next show() call resets it. This is an acceptable edge case for an unrendered dialog.
		if (this._renderedOpen && !this.open && !this._closingInternally) {
			this._closingInternally = true;
			this._submitting = false;
			this._visibility = { ...this._openVisibilitySnapshot };
			this._itemOrder = [...this._openItemOrderSnapshot];
			this._removedKeys = [...this._openRemovedKeysSnapshot];
			this._removedItems = [];
			this._sortMode = false;
			// Only restore edit mode if the dialog was opened via show(), which sets it.
			// A dialog opened via open=true without show() starts with _editMode=false (view mode);
			// resetting it to true here would contradict the app's intent.
			if (this._openedViaShow) {
				this._editMode = true;
			}
			this._openedViaShow = false;
			this._searchValue = "";
			this._restoreControlsFromSnapshot();
			this._demotePromotedPoolItems();
			this._afterOpenFired = false;
			renderFinished().then(() => {
				this.fireDecoratorEvent("filters-dialog-close", { closeTrigger: "programmaticClose" });
			});
		}
		this._renderedOpen = this.open;

		this._effectiveItems.forEach(item => {
			item._adaptFiltersItem = true;
		});

		// Only mark pool items when the dialog is open — pool items may be rendered
		// in other contexts before show() is ever called and must not receive
		// dialog-specific CSS until they are actually used by the dialog.
		if (this.open) {
			this.availableFilters?.forEach(item => {
				item._adaptFiltersItem = true;
			});
		}
	}

	/**
	 * Returns the items the dialog operates on — the dialog's own default-slot items.
	 */
	get _effectiveItems(): Array<FilterBarItem> {
		return this.items;
	}

	/**
	 * Get filter key (with fallback)
	 */
	_getFilterKey(item: FilterBarItem): string {
		return item.effectiveKey;
	}

	/**
	 * The view that is actually rendered. The Groups view only exists while `considerGroupName`
	 * is set, so without it the dialog always shows the list - without rewriting the public
	 * `viewMode` property, which stays whatever the app (or the user's tab selection) set.
	 * @private
	 */
	get _effectiveViewMode(): "list" | "groups" {
		return this.considerGroupName ? this.viewMode : "list";
	}

	/**
	 * Get the slot name for an item in the list view.
	 * If we're in groups view, the list slots are disabled.
	 */
	_getListSlotName(item: FilterBarItem): string {
		const slotName = item._individualSlot || "";
		if (this._effectiveViewMode === "groups") {
			return `_disabled_list_${slotName}`;
		}
		return slotName;
	}

	/**
	 * Get the slot name for an item in the groups view.
	 * If we're in list view, the groups slots are disabled.
	 */
	_getGroupsSlotName(item: FilterBarItem): string {
		const slotName = item._individualSlot || "";
		if (this._effectiveViewMode === "list") {
			return `_disabled_groups_${slotName}`;
		}
		return slotName;
	}

	/**
	 * Get filter text
	 */
	_getFilterText(item: FilterBarItem): string {
		return item.effectiveText;
	}

	/**
	 * Whether the item's control currently holds a value. Uses the item's `getValue`
	 * accessor when provided (custom controls), otherwise matches known controls by
	 * capability (tokens, selected option, or a value).
	 * @private
	 */
	_controlHasValue(item: FilterBarItem): boolean {
		const control = item.control?.[0];
		if (!control) {
			return false;
		}
		if (item.getValue) {
			const value = item.getValue(control);
			return Array.isArray(value) ? value.length > 0 : !!value;
		}
		if (hasTokens(control)) {
			return control.tokens.length > 0;
		}
		if (hasSelectedOption(control)) {
			return !!control.selectedOption?.textContent || !!control.selectedOption?.effectiveDisplayText;
		}
		if (hasValue(control)) {
			return !!control.value;
		}
		return false;
	}

	/**
	 * Check if filter is visible
	 */
	_isVisible(item: FilterBarItem): boolean {
		const key = this._getFilterKey(item);
		return this._visibility[key] ?? !item.hiddenInFilterBar;
	}

	/**
	 * Check if filter is required
	 */
	_isRequired(item: FilterBarItem): boolean {
		return item.required || false;
	}

	/**
	 * Check if a filter is "active" (explicitly marked active or holds a value).
	 * @private
	 */
	_isActive(item: FilterBarItem): boolean {
		return item.active || this._controlHasValue(item);
	}

	/**
	 * Check if visibility toggle should be disabled
	 * Required filters without values cannot have visibility toggled
	 * @private
	 */
	_isVisibilityToggleDisabled(item: FilterBarItem): boolean {
		return this._isRequired(item) && !this._controlHasValue(item);
	}

	/**
	 * Active (non-removed) items, in the current order, filtered by the search term.
	 */
	get _filteredItems(): Array<FilterBarItem> {
		const search = this._searchValue.toLowerCase();
		const matchesSearch = (item: FilterBarItem) => {
			if (!search) {
				return true;
			}
			const text = this._getFilterText(item).toLowerCase();
			const groupName = (item.groupName || "").toLowerCase();
			return text.includes(search) || groupName.includes(search);
		};

		return this._orderedItems().filter(item => !this._isRemoved(item) && matchesSearch(item));
	}

	/**
	 * Whether the item belongs to no explicit group (shown under the "ungrouped" bucket).
	 * @private
	 */
	_isUngrouped(item: FilterBarItem): boolean {
		return !item.groupName || item.groupName === UNGROUPED_ID;
	}

	/**
	 * Unique explicit group names, ordered: "Basic" first, then by `groupOrder`, then by name.
	 * @private
	 */
	_getGroupNames(): Array<string> {
		const orderByGroup = new Map<string, number>();
		this._effectiveItems.forEach(item => {
			if (!this._isUngrouped(item) && !orderByGroup.has(item.groupName)) {
				orderByGroup.set(item.groupName, item.groupOrder ?? 999);
			}
		});

		const isBasic = (name: string) => name.toLowerCase() === "basic";

		return [...orderByGroup.keys()].sort((a, b) => {
			if (isBasic(a) !== isBasic(b)) {
				return isBasic(a) ? -1 : 1;
			}
			const orderDiff = orderByGroup.get(a)! - orderByGroup.get(b)!;
			return orderDiff !== 0 ? orderDiff : a.localeCompare(b);
		});
	}

	/**
	 * Filtered items arranged into groups for the Groups view, each group sorted
	 * alphabetically, in group order, with ungrouped items appended last.
	 *
	 * Each group has a stable `id` (the `groupName`, or `"default"` for the ungrouped bucket,
	 * which can never be an explicit group name) separate from its display `label`. Keeping
	 * them apart means an explicit group named like the ungrouped label (e.g. "Basic") can't
	 * collide with the ungrouped bucket.
	 * @private
	 */
	get _groupedFilters(): Array<{ id: string, label: string, items: Array<FilterBarItem> }> {
		const byText = (a: FilterBarItem, b: FilterBarItem) => this._getFilterText(a).localeCompare(this._getFilterText(b));

		const itemsByGroup = new Map<string, Array<FilterBarItem>>();
		const ungrouped: Array<FilterBarItem> = [];
		this._filteredItems.forEach(item => {
			if (this._isUngrouped(item)) {
				ungrouped.push(item);
				return;
			}
			const group = itemsByGroup.get(item.groupName) ?? [];
			group.push(item);
			itemsByGroup.set(item.groupName, group);
		});

		const groups: Array<{ id: string, label: string, items: Array<FilterBarItem> }> = [];
		this._getGroupNames().forEach(name => {
			const group = itemsByGroup.get(name);
			if (group) {
				groups.push({ id: name, label: name, items: group.sort(byText) });
			}
		});
		if (ungrouped.length > 0) {
			groups.push({ id: UNGROUPED_ID, label: this._ungroupedText, items: ungrouped.sort(byText) });
		}
		return groups;
	}

	/**
	 * Filters offered in the Add Filter combobox: removed items (staged or committed)
	 * plus the app-provided `availableFilters` pool, excluding anything active in the
	 * list, de-duplicated by key and sorted by label.
	 * @private
	 */
	get _availableFiltersToAdd(): Array<FilterBarItem> {
		const activeKeys = new Set(
			this._effectiveItems
				.filter(item => !this._isRemoved(item))
				.map(item => this._getFilterKey(item)),
		);

		const removed = this._effectiveItems.filter(item => this._isRemoved(item));
		const pooled = this.availableFilters || [];

		const addable = [...removed, ...pooled].filter(item => !activeKeys.has(this._getFilterKey(item)));

		const byKey = new Map(addable.map(item => [this._getFilterKey(item), item]));
		return [...byKey.values()].sort((a, b) => this._getFilterText(a).localeCompare(this._getFilterText(b)));
	}

	/**
	 * Whether an item is staged for or committed to removal.
	 * @private
	 */
	_isRemoved(item: FilterBarItem): boolean {
		return this._isRemovedKey(this._getFilterKey(item));
	}

	/**
	 * Check if group is expanded
	 */
	_isGroupExpanded(groupName: string): boolean {
		return this._expandedGroups[groupName] ?? true;
	}

	/**
	 * Handle tab selection change from TabContainer
	 */
	_handleTabSelect(e: CustomEvent) {
		this.viewMode = e.detail?.tabIndex === 1 ? "groups" : "list";
		this._sortMode = false;
	}

	/**
	 * Handle search input
	 */
	_handleSearch(e: CustomEvent) {
		const input = e.target as Input;
		this._searchValue = input.value || "";
		this.fireDecoratorEvent("filters-dialog-search", { value: this._searchValue });
	}

	/**
	 * Handle visibility toggle
	 */
	_handleVisibilityToggle(item: FilterBarItem) {
		if (this._isVisibilityToggleDisabled(item)) {
			return;
		}

		const key = this._getFilterKey(item);
		const previousSelectedFilterKeys = this._visibleKeys();
		const newVisibility = !this._isVisible(item);
		this._visibility = { ...this._visibility, [key]: newVisibility };

		this.fireDecoratorEvent("filters-dialog-selection-change", {
			filter: item,
			visible: newVisibility,
			toggledFilterKeys: [key],
			selectedFilterKeys: this._visibleKeys(),
			previousSelectedFilterKeys,
		});
	}

	/**
	 * Handle remove filter — deferred until OK/Filter confirm
	 */
	_handleRemove(item: FilterBarItem) {
		if (this._isRequired(item) || this._isRemoved(item)) {
			return;
		}
		this._removedItems = [...this._removedItems, item];
		this._removedKeySet = null;
	}

	/**
	 * Handle add filter from ComboBox selectionChange
	 */
	_handleAddFilter(e: CustomEvent) {
		const selectedItem = e.detail?.item as HTMLElement | undefined;
		const filterKey = selectedItem?.getAttribute("data-key");
		if (!filterKey) { return; }

		this._restoreFilter(filterKey);
		this.fireDecoratorEvent("filter-add", { filterKey });

		this._addFilterValue = "";
	}

	/**
	 * Brings a filter back into the active list: undoes any staged/committed removal,
	 * promotes pool items into the default slot, and gives it a spot in the order.
	 * @private
	 */
	_restoreFilter(filterKey: string) {
		this._removedItems = this._removedItems.filter(item => this._getFilterKey(item) !== filterKey);
		this._removedKeys = this._removedKeys.filter(key => key !== filterKey);
		this._removedKeySet = null;

		// Mark as visible when added back
		this._visibility = { ...this._visibility, [filterKey]: true };

		// Promote pool items into the default slot so they appear in _effectiveItems
		const pooled = this.availableFilters?.find(item => this._getFilterKey(item) === filterKey);
		if (pooled) {
			pooled.removeAttribute("slot");
		}

		if (!this._itemOrder.includes(filterKey)) {
			this._itemOrder = [...this._itemOrder, filterKey];
		}
	}

	/**
	 * Handle group expand/collapse
	 */
	_toggleGroup(groupName: string) {
		this._expandedGroups = {
			...this._expandedGroups,
			[groupName]: !this._isGroupExpanded(groupName),
		};
	}

	/**
	 * Handle keyboard events on group headers for accessibility
	 * Supports Enter and Space keys to toggle group expansion
	 * @private
	 */
	_handleGroupHeaderKeyDown(e: KeyboardEvent, groupName: string) {
		if (e.key === "Enter" || e.key === " ") {
			e.preventDefault();
			this._toggleGroup(groupName);
		}
	}

	_handleDialogBeforeClose(e: CustomEvent) {
		// Let internally-initiated closes (OK/Filter/Cancel buttons) pass through.
		if (this._closingInternally) {
			// Clear the flag here so it doesn't linger past the close sequence.
			this._closingInternally = false;
			return;
		}
		// Prevent the inner Dialog from closing natively (Escape / backdrop click).
		// _handleCancel runs our rollback and calls _close(), which sets open=false
		// and drives the close through the template instead.
		e.preventDefault();
		const escapeKey = !!(e.detail?.escPressed);
		this._handleCancel(escapeKey);
	}

	_afterOpenFired = false;

	_handleDialogOpen() {
		if (this._afterOpenFired) {
			return;
		}
		this._afterOpenFired = true;
		this.fireDecoratorEvent("after-filters-dialog-open");
	}

	/**
	 * Finds a linked FilterBar item by key, comparing properties instead of a CSS
	 * selector so keys with special characters match safely.
	 * @private
	 */
	_findFilterBarItemByKey(fb: HTMLElement, key: string): FilterBarItem | undefined {
		const items = [...fb.querySelectorAll<FilterBarItem>(":scope > [ui5-filterbar-item]")];
		return items.find(item => this._getFilterKey(item) === key);
	}

	/**
	 * Copies live state between two controls for one filter (bar ↔ dialog). For a custom
	 * control the item's `getValue`/`setValue` accessors are used. Otherwise built-ins copy
	 * scalar `value`/`checked` and slotted *data* children (e.g. MultiInput tokens); slotless
	 * children (e.g. a Select's static `<ui5-option>` list) are authored identically on both
	 * sides, so the selection is carried by `value` and the options must not be duplicated.
	 * @private
	 */
	_copyControlState(item: FilterBarItem, source: HTMLElement, target: HTMLElement) {
		if (item.getValue && item.setValue) {
			item.setValue(target, item.getValue(source));
			return;
		}

		if (hasValue(source) && hasValue(target)) {
			target.value = source.value;
		}
		if (hasChecked(source) && hasChecked(target)) {
			target.checked = source.checked;
		}

		const slottedChildren = (control: HTMLElement) => [...control.children].filter(child => child.hasAttribute("slot"));
		slottedChildren(target).forEach(child => child.remove());
		slottedChildren(source).forEach(child => this._appendWithBaseSlot(target, child.cloneNode(true) as Element));
	}

	_syncControlsToFilterBar() {
		const filterBar = this._filterBarElement ?? (this.filterBar ? document.getElementById(this.filterBar) : null);
		if (!filterBar) {
			return;
		}
		this.items.forEach(item => {
			const filterBarItem = this._findFilterBarItemByKey(filterBar, this._getFilterKey(item));
			const dialogControl = item.control?.[0];
			const filterBarControl = filterBarItem?.control?.[0];
			if (dialogControl && filterBarControl) {
				this._copyControlState(item, dialogControl, filterBarControl);
			}
		});
	}

	/**
	 * Builds the save/filter payload. `selectedFilters` are the visible, non-removed items
	 * in the dialog's current (possibly reordered) order; `reorderedKeys` is that order as
	 * keys; removed filters are excluded from `selectedFilters` and forced to `false` in
	 * `visibilityMap` so applying the map can't resurrect them.
	 * @private
	 */
	_buildResultPayload(): { selectedFilters: Array<FilterBarItem>, visibilityMap: Record<string, boolean>, reorderedKeys: Array<string> } {
		const orderedNonRemoved = this._orderedItems().filter(item => !this._isRemoved(item));
		const selectedFilters = orderedNonRemoved.filter(item => this._isVisible(item));

		const visibilityMap = { ...this._visibility };
		this._removedItems.forEach(item => {
			visibilityMap[this._getFilterKey(item)] = false;
		});
		// Only force committed-removed keys to false when the item is still absent from the
		// active list (not re-added via app or Add Filter). If the app placed the item back in
		// the slot, its visibility is already captured in _visibility above.
		const activeKeys = new Set(this._effectiveItems.map(item => this._getFilterKey(item)));
		this._removedKeys.forEach(key => {
			if (!activeKeys.has(key)) {
				visibilityMap[key] = false;
			}
		});

		// Include all non-removed items (visible and hidden) so hidden items retain their position
		const reorderedKeys = orderedNonRemoved.map(item => this._getFilterKey(item));

		return { selectedFilters, visibilityMap, reorderedKeys };
	}

	/**
	 * Items in the dialog's current order (`_itemOrder`); items not in the order go last.
	 * @private
	 */
	_orderedItems(): Array<FilterBarItem> {
		const orderIndex = (item: FilterBarItem) => {
			const index = this._itemOrder.indexOf(this._getFilterKey(item));
			return index === -1 ? Infinity : index;
		};
		return [...this._effectiveItems].sort((a, b) => orderIndex(a) - orderIndex(b));
	}

	/** Set to true between first button click and re-render to prevent double-fire from rapid clicks. */
	_submitting = false;

	_handleOK() {
		if (this._submitting) { return; }
		this._submitting = true;
		this._syncControlsToFilterBar();
		// Build payload before committing removed keys so _removedItems and _removedKeys
		// don't overlap and cause duplicate false entries in visibilityMap.
		const payload = this._buildResultPayload();
		this._removedItems.forEach(item => {
			this.fireDecoratorEvent("filter-remove", { filter: item });
		});
		this._commitRemovedKeys();
		this.fireDecoratorEvent("filters-dialog-save", payload);
		this._close("okButtonPressed");
	}

	_handleFilter() {
		if (this._submitting) { return; }
		this._submitting = true;
		this._syncControlsToFilterBar();
		const payload = this._buildResultPayload();
		this._removedItems.forEach(item => {
			this.fireDecoratorEvent("filter-remove", { filter: item });
		});
		this._commitRemovedKeys();
		this.fireDecoratorEvent("filter", payload);
		this._close("filterButtonPressed");
	}

	/**
	 * Commits staged removals into `_removedKeys` so they persist across open/close
	 * (kept in the list exclusion and the Add Filter pool).
	 * @private
	 */
	_commitRemovedKeys() {
		const keys = this._removedItems.map(item => this._getFilterKey(item));
		const merged = [...this._removedKeys];
		keys.forEach(key => {
			if (!merged.includes(key)) {
				merged.push(key);
			}
		});
		this._removedKeys = merged;
		this._removedKeySet = null;
	}

	_handleCancel(escPressed = false) {
		this._visibility = { ...this._openVisibilitySnapshot };
		this._itemOrder = [...this._openItemOrderSnapshot];
		this._removedKeys = [...this._openRemovedKeysSnapshot];
		this._removedItems = [];
		this._removedKeySet = null;
		this._sortMode = false;
		this._editMode = true;
		this._openedViaShow = false;
		this._searchValue = "";
		this._restoreControlsFromSnapshot();
		this._demotePromotedPoolItems();
		// Compute selectedFilters from the open-snapshot key set so that pool items
		// still in this.items (MutationObserver fires async) are excluded from the report.
		const openKeySet = new Set(this._openItemOrderSnapshot);
		const selectedFilters = this._orderedItems().filter(item => {
			const key = this._getFilterKey(item);
			return openKeySet.has(key) && this._isVisible(item) && !this._isRemovedKey(key);
		});
		this.fireDecoratorEvent("filters-dialog-cancel", { selectedFilters, escPressed });
		this._close(escPressed ? "escPressed" : "cancelButtonPressed");
	}

	/** Demotes pool items added this session (not in the open-time snapshot) back to the availableFilters slot.
	 * Skips entirely if show() was never called: before first open there can be no promoted pool items,
	 * and the empty snapshot would falsely match all pre-populated default-slot items as "added this session".
	 * When show() has been called with zero items (_openItemOrderSnapshot=[]), demotion runs correctly —
	 * any item now in the default slot was promoted during this session and must be sent back. */
	_demotePromotedPoolItems() {
		if (!this._showCalled) {
			return;
		}
		const openKeys = new Set(this._openItemOrderSnapshot);
		this.items.forEach(item => {
			const key = this._getFilterKey(item);
			if (!openKeys.has(key)) {
				item.setAttribute("slot", "availableFilters");
			}
		});
	}

	_restoreControlsFromSnapshot() {
		this.items.forEach(item => {
			const snapshot = this._openControlSnapshot.get(this._getFilterKey(item));
			const control = item.control?.[0];
			if (!snapshot || !control) {
				return;
			}
			// Replace every child (slotted and slotless, e.g. ui5-select options) to
			// avoid leaving or duplicating the slotless ones.
			[...control.children].forEach(child => child.remove());
			snapshot.children.forEach(child => this._appendWithBaseSlot(control, child.cloneNode(true) as Element));

			if (snapshot.value !== undefined && hasValue(control)) {
				control.value = snapshot.value;
			}
			if (snapshot.checked !== undefined && hasChecked(control)) {
				control.checked = snapshot.checked;
			}
		});
	}

	/**
	 * Appends a child to a control, normalizing any individual-slot name
	 * (e.g. `tokens-1`) back to its base (`tokens`) so the framework reassigns indices.
	 * @private
	 */
	_appendWithBaseSlot(target: HTMLElement, child: Element) {
		const slotAttr = child.getAttribute("slot");
		if (slotAttr) {
			child.setAttribute("slot", slotAttr.replace(/-\d+$/, ""));
		}
		target.appendChild(child);
	}

	/**
	 * Handle Reset button
	 */
	_handleReset() {
		// previousSelectedFilterKeys = what was visible at the moment Reset was pressed,
		// but excluding session-added filters (not in the open-time snapshot) so consumers
		// don't see them appear in "previous" and disappear from "current".
		const openKeySet = new Set(this._openItemOrderSnapshot);
		const previousSelectedFilterKeys = this._visibleKeys().filter(k => openKeySet.has(k));

		this._visibility = { ...this._openVisibilitySnapshot };
		this._itemOrder = [...this._openItemOrderSnapshot];
		this._removedKeys = [...this._openRemovedKeysSnapshot];
		this._removedItems = [];
		this._removedKeySet = null;
		this._searchValue = "";
		// Restore the open-time interaction state: edit on, sort off
		this._sortMode = false;
		this._editMode = true;
		this._restoreControlsFromSnapshot();
		this._demotePromotedPoolItems();

		this.fireDecoratorEvent("reset", {
			// Filter both by the open snapshot so pool items still in this.items
			// (pending async MutationObserver) don't appear in either field.
			selectedFilterKeys: this._visibleKeys().filter(k => openKeySet.has(k)),
			previousSelectedFilterKeys,
			reorderedKeys: [...this._itemOrder],
		});
	}

	/**
	 * Keys of the currently visible, non-removed filters, in the current order.
	 * @private
	 */
	_visibleKeys(): Array<string> {
		return this._orderedItems()
			.filter(item => this._isVisible(item) && !this._isRemoved(item))
			.map(item => this._getFilterKey(item));
	}

	_handleEdit() {
		this._editMode = !this._editMode;
		if (this._editMode) { this._sortMode = false; }
	}

	_handleSort() {
		this._sortMode = !this._sortMode;
		if (this._sortMode) { this._editMode = false; }
	}

	/**
	 * Handle list item move (drag and drop reorder)
	 */
	_handleMoveOver(e: CustomEvent) {
		const { source, destination } = e.detail;
		if (!source || !destination) { return; }
		if (source.element.dataset.groupHeader || destination.element.dataset.groupHeader) { return; }
		if (destination.placement === "Before" || destination.placement === "After") {
			e.preventDefault();
		}
	}

	_handleMove(e: CustomEvent) {
		const { source, destination } = e.detail;
		if (!source || !destination) { return; }

		// Group-header items are not draggable filter items — skip if either endpoint is one.
		if (source.element.dataset.groupHeader || destination.element.dataset.groupHeader) { return; }

		const sourceKey = source.element.getAttribute("data-key") as string;
		const destinationKey = destination.element.getAttribute("data-key") as string;
		if (!sourceKey || !destinationKey) { return; }

		const placeAfter = destination.placement === "After";

		this._itemOrder = this._moveKey(this._itemOrder, sourceKey, destinationKey, placeAfter);

		const keys = this._itemOrder.filter(key => !this._isRemovedKey(key));
		this.fireDecoratorEvent("reorder", { keys });
	}

	/**
	 * Returns `order` with `sourceKey` moved next to `destinationKey` (after it when
	 * `placeAfter`, otherwise before it). If the destination is not in the order,
	 * the source is moved to the end.
	 * @private
	 */
	_moveKey(order: Array<string>, sourceKey: string, destinationKey: string, placeAfter: boolean): Array<string> {
		const result = [...order];
		const sourceIndex = result.indexOf(sourceKey);
		if (sourceIndex === -1) {
			return result;
		}
		result.splice(sourceIndex, 1);

		const destinationIndex = result.indexOf(destinationKey);
		if (destinationIndex === -1) {
			result.push(sourceKey);
		} else {
			result.splice(placeAfter ? destinationIndex + 1 : destinationIndex, 0, sourceKey);
		}
		return result;
	}

	/**
	 * Whether a key is staged for or committed to removal.
	 * Uses a Set built once per render cycle for O(1) hot-path lookups.
	 * @private
	 */
	_isRemovedKey(key: string): boolean {
		return this._removedKeySetCurrent.has(key);
	}

	/**
	 * Opens the dialog.
	 * @public
	 */
	show(keyOrder?: Array<string>): void {
		this._showCalled = true;
		this._closingInternally = false;
		this._submitting = false;
		this._openedViaShow = true;
		this._sortMode = false;
		this._editMode = true;
		this._searchValue = "";
		this._removedItems = [];
		this._removedKeySet = null;
		this._afterOpenFired = false;

		const filterBar = this._filterBarElement ?? (this.filterBar ? document.getElementById(this.filterBar) : null);
		this._warnIfLinkedWithoutKeys(filterBar);

		this._itemOrder = keyOrder?.length ? [...keyOrder] : this.items.map(item => this._getFilterKey(item));
		this._visibility = this._collectVisibility(filterBar);
		this._syncControlsFromFilterBar(filterBar);
		this._openControlSnapshot = this._snapshotControls();

		// Initialize expanded state for any groups not yet tracked
		const newGroups = this._getGroupNames().filter(group => !(group in this._expandedGroups));
		if (newGroups.length > 0) {
			const additions: Record<string, boolean> = {};
			newGroups.forEach(group => { additions[group] = true; });
			this._expandedGroups = { ...this._expandedGroups, ...additions };
		}

		this._openItemOrderSnapshot = [...this._itemOrder];
		this._openVisibilitySnapshot = { ...this._visibility };
		this._openRemovedKeysSnapshot = [...this._removedKeys];

		this.open = true;
		// Fire after open=true so a consumer calling close() inside this handler actually works.
		this.fireDecoratorEvent("filters-dialog-open");
	}

	/**
	 * Warns once when linked to a FilterBar but some items lack a `filterKey`,
	 * since those items cannot be matched for value/visibility sync.
	 * @private
	 */
	_warnIfLinkedWithoutKeys(filterBar: HTMLElement | null) {
		if (filterBar && !this._warnedLinkMissingKey && this.items.some(item => !item.filterKey)) {
			this._warnedLinkMissingKey = true;
			console.warn(`AdaptFiltersDialog :: linked to a FilterBar via "filter-bar", but one or more items have no "filter-key". Sync is skipped for those items.`); // eslint-disable-line
		}
	}

	/**
	 * Visibility per item key, scoped to the current items so stale keys don't
	 * accumulate. When linked, the FilterBar's state wins.
	 * @private
	 */
	_collectVisibility(filterBar: HTMLElement | null): Record<string, boolean> {
		const visibility: Record<string, boolean> = {};
		this.items.forEach(item => {
			const key = this._getFilterKey(item);
			// hidden=true means excluded everywhere (including this dialog); start invisible.
			// Committed-removed items are also not-visible.
			visibility[key] = this._isRemovedKey(key) || item.hidden ? false : !item.hiddenInFilterBar;
		});
		filterBar?.querySelectorAll<FilterBarItem>(":scope > [ui5-filterbar-item]").forEach(filterBarItem => {
			const key = this._getFilterKey(filterBarItem);
			if (key in visibility && !this._isRemovedKey(key)) {
				visibility[key] = !filterBarItem.hiddenInFilterBar;
			}
		});
		return visibility;
	}

	_syncControlsFromFilterBar(filterBar: HTMLElement | null) {
		if (!filterBar) {
			return;
		}
		this.items.forEach(item => {
			const dialogControl = item.control?.[0];
			const filterBarControl = this._findFilterBarItemByKey(filterBar, this._getFilterKey(item))?.control?.[0];
			if (dialogControl && filterBarControl) {
				this._copyControlState(item, filterBarControl, dialogControl);
			}
		});
	}

	/**
	 * Captures each dialog control's current state so Cancel/Reset can restore it.
	 * @private
	 */
	_snapshotControls(): Map<string, ControlSnapshot> {
		const snapshots = new Map<string, ControlSnapshot>();
		this.items.forEach(item => {
			const control = item.control?.[0];
			if (!control) {
				return;
			}
			// Slotted children (tokens, options, combobox items) are captured by cloning;
			// value/checked are scalar props not reflected in the DOM, so snapshot them too.
			const snapshot: ControlSnapshot = {
				children: [...control.children].map(child => child.cloneNode(true)),
			};
			if (hasValue(control)) {
				snapshot.value = control.value;
			}
			if (hasChecked(control)) {
				snapshot.checked = control.checked;
			}
			snapshots.set(this._getFilterKey(item), snapshot);
		});
		return snapshots;
	}

	/**
	 * Closes the dialog, rolling back any in-progress changes without firing filters-dialog-cancel.
	 * @public
	 */
	close(): void {
		if (!this.open) {
			return;
		}
		// Roll back state silently (same as cancel but no cancel event)
		this._visibility = { ...this._openVisibilitySnapshot };
		this._itemOrder = [...this._openItemOrderSnapshot];
		this._removedKeys = [...this._openRemovedKeysSnapshot];
		this._removedItems = [];
		this._removedKeySet = null;
		this._sortMode = false;
		// Mirror the onBeforeRendering rollback: only restore edit mode if opened via show().
		// A dialog opened with open=true (not show()) starts with _editMode=false; forcing it
		// to true here would contradict the app's intent.
		if (this._openedViaShow) {
			this._editMode = true;
		}
		this._openedViaShow = false;
		this._searchValue = "";
		this._restoreControlsFromSnapshot();
		this._demotePromotedPoolItems();
		this._close("programmaticClose");
	}

	/**
	 * Internal close that also fires the close event with the trigger reason.
	 * The close event is fired after renderFinished so the inner Dialog has already
	 * been removed from the DOM when the consumer's handler runs.
	 * @private
	 */
	_close(closeTrigger: "okButtonPressed" | "filterButtonPressed" | "cancelButtonPressed" | "escPressed" | "programmaticClose") {
		// Keep _closingInternally=true until before-close fires (async template re-render path).
		// _handleDialogBeforeClose clears the flag when it sees it set.
		this._closingInternally = true;
		this.open = false;
		this._afterOpenFired = false;
		this._removedItems = [];
		this._removedKeySet = null;
		this._submitting = false;
		this._searchValue = "";
		renderFinished().then(() => {
			this.fireDecoratorEvent("filters-dialog-close", { closeTrigger });
		});
	}

	get _dialogTitle() {
		return AdaptFiltersDialog.i18nBundle.getText(ADAPT_FILTERS_DIALOG_TITLE);
	}

	get _listTabText() {
		return AdaptFiltersDialog.i18nBundle.getText(ADAPT_FILTERS_DIALOG_LIST_TAB);
	}

	get _groupsTabText() {
		return AdaptFiltersDialog.i18nBundle.getText(ADAPT_FILTERS_DIALOG_GROUPS_TAB);
	}

	get _filterValuesVisibilityText() {
		return AdaptFiltersDialog.i18nBundle.getText(ADAPT_FILTERS_DIALOG_FILTER_VALUES_VISIBILITY);
	}

	get _searchPlaceholder() {
		return AdaptFiltersDialog.i18nBundle.getText(ADAPT_FILTERS_DIALOG_SEARCH_PLACEHOLDER);
	}

	get _editText() {
		return AdaptFiltersDialog.i18nBundle.getText(ADAPT_FILTERS_DIALOG_EDIT_BUTTON);
	}

	get _sortText() {
		return AdaptFiltersDialog.i18nBundle.getText(ADAPT_FILTERS_DIALOG_SORT_BUTTON);
	}

	get _addFilterText() {
		return AdaptFiltersDialog.i18nBundle.getText(ADAPT_FILTERS_DIALOG_ADD_FILTER);
	}

	get _addFilterPlaceholder() {
		return AdaptFiltersDialog.i18nBundle.getText(ADAPT_FILTERS_DIALOG_ADD_FILTER_PLACEHOLDER);
	}

	get _okButtonText() {
		return AdaptFiltersDialog.i18nBundle.getText(ADAPT_FILTERS_DIALOG_OK_BUTTON);
	}

	get _filterButtonText() {
		return AdaptFiltersDialog.i18nBundle.getText(ADAPT_FILTERS_DIALOG_FILTER_BUTTON);
	}

	get _cancelButtonText() {
		return AdaptFiltersDialog.i18nBundle.getText(ADAPT_FILTERS_DIALOG_CANCEL_BUTTON);
	}

	get _resetText() {
		return AdaptFiltersDialog.i18nBundle.getText(ADAPT_FILTERS_DIALOG_RESET_BUTTON);
	}

	get _ungroupedText() {
		return AdaptFiltersDialog.i18nBundle.getText(ADAPT_FILTERS_DIALOG_UNGROUPED);
	}

	get _visibilityTooltip() {
		return AdaptFiltersDialog.i18nBundle.getText(ADAPT_FILTERS_DIALOG_VISIBILITY_TOOLTIP);
	}

	get _removeTooltip() {
		return AdaptFiltersDialog.i18nBundle.getText(ADAPT_FILTERS_DIALOG_REMOVE_TOOLTIP);
	}

	get _reorderTooltip() {
		return AdaptFiltersDialog.i18nBundle.getText(ADAPT_FILTERS_DIALOG_REORDER_TOOLTIP);
	}
}

AdaptFiltersDialog.define();

export default AdaptFiltersDialog;
export type {
	AdaptFiltersDialogSaveEventDetail,
	AdaptFiltersDialogCancelEventDetail,
	AdaptFiltersDialogFilterEventDetail,
	AdaptFiltersDialogSelectionChangeEventDetail,
	AdaptFiltersDialogFilterRemoveEventDetail,
	AdaptFiltersDialogFilterAddEventDetail,
	AdaptFiltersDialogReorderEventDetail,
	AdaptFiltersDialogCloseEventDetail,
	AdaptFiltersDialogSearchEventDetail,
	AdaptFiltersDialogResetEventDetail,
};
