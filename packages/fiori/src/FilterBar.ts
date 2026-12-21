import UI5Element from "@ui5/webcomponents-base/dist/UI5Element.js";
import {
	customElement, slot, property, i18n,
} from "@ui5/webcomponents-base/dist/decorators.js";
import query from "@ui5/webcomponents-base/dist/decorators/query.js";
import event from "@ui5/webcomponents-base/dist/decorators/event-strict.js";
import jsxRenderer from "@ui5/webcomponents-base/dist/renderer/JsxRenderer.js";
import { renderFinished } from "@ui5/webcomponents-base/dist/Render.js";
import type I18nBundle from "@ui5/webcomponents-base/dist/i18nBundle.js";
import {
	FILTERBAR_GO_BUTTON,
	FILTERBAR_FILTERS_BUTTON,
	FILTERBAR_RESTORE_BUTTON,
	FILTERBAR_CLEAR_BUTTON,
	FILTERBAR_RESET_BUTTON,
	FILTERBAR_SEARCH_PLACEHOLDER,
	FILTERBAR_HIDE_FILTERBAR,
	FILTERBAR_SHOW_FILTERBAR,
} from "./generated/i18n/i18n-defaults.js";

import type FilterBarItem from "./FilterBarItem.js";
import type Input from "@ui5/webcomponents/dist/Input.js";
import type AdaptFiltersDialog from "./AdaptFiltersDialog.js";
import type {
	AdaptFiltersDialogSaveEventDetail,
	AdaptFiltersDialogCancelEventDetail,
	AdaptFiltersDialogFilterEventDetail,
	AdaptFiltersDialogSelectionChangeEventDetail,
	AdaptFiltersDialogCloseEventDetail,
	AdaptFiltersDialogSearchEventDetail,
	AdaptFiltersDialogReorderEventDetail,
	AdaptFiltersDialogFilterRemoveEventDetail,
	AdaptFiltersDialogFilterAddEventDetail,
	AdaptFiltersDialogResetEventDetail,
} from "./AdaptFiltersDialog.js";
import "./AdaptFiltersDialog.js";

// Template
import FilterBarTemplate from "./FilterBarTemplate.js";

// Styles
import FilterBarCss from "./generated/themes/FilterBar.css.js";

/**
 * @class
 *
 * ### Overview
 *
 * The `ui5-filterbar` component is a container that holds filter items.
 * It provides a unified way to display and manage filters for data visualization components.
 *
 * ### Usage
 *
 * The `ui5-filterbar` is typically placed at the top of a page or table to allow users
 * to filter the displayed data. It contains `ui5-filterbar-item` elements that define
 * the available filter criteria.
 *
 * ### Filter configuration
 *
 * The "Filters" button opens a built-in dialog (`ui5-adapt-filters-dialog`) in which users can show, hide,
 * remove, re-add and reorder filters. Set `hideAdaptFiltersDialog` to manage the filter area yourself
 * and listen to the `toggle-filters` event instead.
 *
 * ### Filter item visibility
 *
 * - `hidden` on a `ui5-filterbar-item` hides it everywhere - in the filter bar and in the dialog.
 * - `hiddenInFilterBar` hides it only in the filter bar. It stays listed in the dialog, where users can make it visible again.
 *
 * Always set a unique `filterKey` on each `ui5-filterbar-item`, so the filter bar and the dialog can reliably link items.
 *
 * ### ES6 Module Import
 *
 * `import "@ui5/webcomponents-fiori/dist/FilterBar.js";`
 * @constructor
 * @extends UI5Element
 * @public
 * @since 2.30.0
 */
@customElement({
	tag: "ui5-filterbar",
	renderer: jsxRenderer,
	styles: FilterBarCss,
	template: FilterBarTemplate,
})

/**
 * Fired when the "Go" button is pressed.
 *
 * @public
 */
@event("go")

/**
 * Fired when the toggle button ("Hide Filter Bar" / "Show Filter Bar") is pressed and the filter area
 * is collapsed or expanded.
 *
 * @param {boolean} visible - Whether the filter area is now visible (expanded)
 * @public
 */
@event("toggle-filters")

/**
 * Fired when the "Filters" button is pressed. The internal AdaptFiltersDialog (unless `hideAdaptFiltersDialog` is set)
 * is opened as well; with `hideAdaptFiltersDialog` this is the hook for opening your own filter configuration.
 *
 * @public
 */
@event("filters-press")

/**
 * Fired when the "Restore" button is pressed.
 *
 * @public
 */
@event("restore")

/**
 * Fired when the "Clear" button is pressed.
 *
 * @public
 */
@event("clear")

/**
 * Fired when the "Reset" button is pressed.
 *
 * @public
 */
@event("reset")

/**
 * Fired when the basic search input value changes.
 *
 * @param {string} value - The current search input value
 * @public
 */
@event("search")

/**
 * Fired when the internal AdaptFiltersDialog is confirmed (OK button).
 * @public
 */
@event("filters-dialog-save")

/**
 * Fired when the internal AdaptFiltersDialog is cancelled.
 * @public
 */
@event("filters-dialog-cancel")

/**
 * Fired when the internal AdaptFiltersDialog Filter button is pressed.
 * @public
 */
@event("filters-dialog-filter")

/**
 * Fired when a filter's visibility is toggled in the internal dialog.
 * @public
 */
@event("filters-dialog-selection-change")

/**
 * Fired when the internal AdaptFiltersDialog opens.
 * @public
 */
@event("filters-dialog-open")

/**
 * Fired after the internal AdaptFiltersDialog fully opens.
 * @public
 */
@event("after-filters-dialog-open")

/**
 * Fired when the internal AdaptFiltersDialog closes.
 * @public
 */
@event("filters-dialog-close")

/**
 * Fired when the user types in the internal dialog's search field.
 * @public
 */
@event("filters-dialog-search")

/**
 * Fired when filters are reordered in the internal dialog.
 * @public
 */
@event("reorder")

/**
 * Fired when a filter is removed in the internal dialog.
 * @public
 */
@event("filter-remove")

/**
 * Fired when a filter is added back in the internal dialog.
 * @public
 */
@event("filter-add")

/**
 * Fired when the Reset button is pressed in the internal dialog.
 * @public
 */
@event("filters-dialog-reset")

class FilterBar extends UI5Element {
	eventDetails!: {
		"go": void;
		"toggle-filters": { visible: boolean };
		"filters-press": void;
		"restore": void;
		"clear": void;
		"reset": void;
		"search": { value: string };
		"filters-dialog-save": AdaptFiltersDialogSaveEventDetail;
		"filters-dialog-cancel": AdaptFiltersDialogCancelEventDetail;
		"filters-dialog-filter": AdaptFiltersDialogFilterEventDetail;
		"filters-dialog-selection-change": AdaptFiltersDialogSelectionChangeEventDetail;
		"filters-dialog-open": void;
		"after-filters-dialog-open": void;
		"filters-dialog-close": AdaptFiltersDialogCloseEventDetail;
		"filters-dialog-search": AdaptFiltersDialogSearchEventDetail;
		"reorder": AdaptFiltersDialogReorderEventDetail;
		"filter-remove": AdaptFiltersDialogFilterRemoveEventDetail;
		"filter-add": AdaptFiltersDialogFilterAddEventDetail;
		"filters-dialog-reset": AdaptFiltersDialogResetEventDetail;
	};

	/**
	 * Defines, if the basic search field is shown.
	 *
	 * @default false
	 * @public
	 */
	@property({ type: Boolean })
	showBasicSearch = false;

	/**
	 * Defines whether the "Go" button is hidden.
	 *
	 * @default false
	 * @public
	 */
	@property({ type: Boolean })
	hideGoButton = false;

	/**
	 * Defines whether the "Filters" button, which opens the filter configuration dialog, is hidden.
	 *
	 * @default false
	 * @public
	 */
	@property({ type: Boolean })
	hideFilterConfiguration = false;

	/**
	 * Defines whether the "Restore" button is shown.
	 *
	 * @default false
	 * @public
	 */
	@property({ type: Boolean })
	showRestoreOnFB = false;

	/**
	 * Defines whether the "Clear" button is shown.
	 *
	 * @default false
	 * @public
	 */
	@property({ type: Boolean })
	showClearOnFB = false;

	/**
	 * Defines whether the "Reset" button is shown.
	 *
	 * @default false
	 * @public
	 */
	@property({ type: Boolean })
	showResetButton = false;

	/**
	 * Defines whether the toolbar (action buttons) is hidden. When hidden, filters are always visible.
	 *
	 * @default false
	 * @public
	 */
	@property({ type: Boolean })
	hideToolbar = false;

	/**
	 * Defines whether the button that collapses and expands the filter area ("Hide Filter Bar" / "Show Filter Bar") is hidden.
	 *
	 * @default false
	 * @public
	 */
	@property({ type: Boolean })
	hideToggleFiltersButton = false;

	/**
	 * Defines whether the filter area is collapsed. Toggled by the user via the toggle button.
	 *
	 * @default false
	 * @public
	 */
	@property({ type: Boolean })
	filterBarCollapsed = false;

	/**
	 * Defines whether users can reorder filters in the filter configuration dialog.
	 *
	 * @default false
	 * @public
	 */
	@property({ type: Boolean })
	enableReordering = false;

	/**
	 * Defines whether the group name of filter items is shown in the filter configuration dialog.
	 *
	 * @default false
	 * @public
	 */
	@property({ type: Boolean })
	considerGroupName = false;

	/**
	 * When set, the FilterBar does not manage an internal AdaptFiltersDialog.
	 * The Filters button then only fires `filters-press`, so the app can open its own configuration UI.
	 *
	 * @default false
	 * @public
	 */
	@property({ type: Boolean })
	hideAdaptFiltersDialog = false;

	@query("[ui5-adapt-filters-dialog]")
	_internalDialog?: AdaptFiltersDialog;

	_dialogOpenPending = false;

	/**
	 * Defines the width of each filter item container.
	 *
	 * @default "13.125rem"
	 * @public
	 */
	@property()
	filterContainerWidth = "13.125rem";

	/**
	 * Overrides the active-filters count shown in the Filters button badge.
	 * A negative value (the default) means the count is derived from the items
	 * visible in the FilterBar; any value `>= 0` is used verbatim.
	 *
	 * @default -1
	 * @public
	 */
	@property({ type: Number })
	activeFiltersCount = -1;

	/**
	 * Defines the header content shown above the filter items.
	 *
	 * @public
	 */
	@slot()
	header!: Array<HTMLElement>;

	/**
	 * Defines the search field rendered as the first item.
	 * When populated, it is rendered instead of the internal basic search input.
	 *
	 * @public
	 */
	@slot()
	search!: Array<HTMLElement>;

	/**
	 * Defines the filter items displayed in the filter bar.
	 *
	 * @public
	 */
	@slot({
		type: HTMLElement, "default": true, individualSlots: true, invalidateOnChildChange: true,
	})
	items!: Array<FilterBarItem>;

	@i18n("@ui5/webcomponents-fiori")
	static i18nBundle: I18nBundle;

	/**
	 * Programmatically fires the "go" event (same as pressing the Go button).
	 * @public
	 */
	go(): void {
		this.fireDecoratorEvent("go");
	}

	/**
	 * Handles the "Go" button press.
	 * @private
	 */
	_handleGoPress() {
		this.fireDecoratorEvent("go");
	}

	/**
	 * Handles the basic search input event and fires the "search" event.
	 * @private
	 */
	_handleSearch(e: CustomEvent) {
		const input = e.target as Input;
		this.fireDecoratorEvent("search", { value: input.value || "" });
	}

	get _activeFilterCount(): number {
		if (this.activeFiltersCount >= 0) {
			return this.activeFiltersCount;
		}
		return this.items.filter(item => !item.hidden && !item.hiddenInFilterBar).length;
	}

	/**
	 * Handles the toggle button press: collapses or expands the filter area.
	 * @private
	 */
	_handleToggleFilters() {
		this.filterBarCollapsed = !this.filterBarCollapsed;
		this.fireDecoratorEvent("toggle-filters", { visible: !this.filterBarCollapsed });
	}

	/**
	 * Handles the "Filters" button press: opens the internal dialog (if any) and notifies the app.
	 * @private
	 */
	_handleFiltersPress() {
		this.fireDecoratorEvent("filters-press");
		if (!this.hideAdaptFiltersDialog) {
			this._openAdaptFiltersDialog().catch(err => console.error("AdaptFiltersDialog open failed", err)); // eslint-disable-line
		}
	}

	/**
	 * Clones the FilterBar's items into the internal AdaptFiltersDialog and opens it.
	 * Defers the show() call until rendering is finished so cloned custom elements upgrade before sync runs.
	 * @private
	 */
	async _openAdaptFiltersDialog() {
		const dialog = this._internalDialog;
		if (!dialog || dialog.open || this._dialogOpenPending) {
			return;
		}

		this._dialogOpenPending = true;
		try {
			// Remove previously cloned items (direct children only — :scope > prevents
			// accidentally removing nested [ui5-filterbar-item] elements inside controls)
			[...dialog.querySelectorAll(":scope > [ui5-filterbar-item]")].forEach(el => el.remove());

			// Clone each item (skip items with hidden=true — those are hidden everywhere).
			// Items with hiddenInFilterBar=true are intentionally included: the dialog is exactly
			// where users toggle their visibility. The dialog's _collectVisibility will read the
			// item's hiddenInFilterBar state and show it as unchecked in the list.
			// Set filter-key on each clone to match the original's effectiveKey so that
			// clones without an explicit filterKey don't get a different auto-generated _id.
			// cloneNode(true) copies only HTML attributes; manually copy JS-only accessor
			// functions so custom controls keep their getValue/setValue in the dialog.
			this.items.filter(item => !item.hidden).forEach(item => {
				const clone = item.cloneNode(true) as FilterBarItem;
				clone.removeAttribute("slot");
				clone.setAttribute("filter-key", item.effectiveKey);
				if (item.getValue) {
					clone.getValue = item.getValue;
				}
				if (item.setValue) {
					clone.setValue = item.setValue;
				}
				dialog.appendChild(clone);
			});

			// Establish a back-reference on the dialog so it can sync controls back to the bar.
			// This is an intentional internal bridge — not a rendered property — so setting it
			// imperatively here is correct; it must be set before show() runs _syncControlsFromFilterBar.
			dialog._filterBarElement = this;

			// Snapshot the key order before the await so that any reactive item change
			// during renderFinished() doesn't diverge the clone set from the keyOrder.
			const keyOrder = this.items.filter(item => !item.hidden).map(item => item.effectiveKey);

			await renderFinished();
			dialog.show(keyOrder);
			// Reset the guard only after show() so dialog.open=true before the next click can enter
			this._dialogOpenPending = false;
		} catch (err) {
			this._dialogOpenPending = false;
			throw err;
		}
	}

	/**
	 * Applies visibilityMap and reorderedKeys from dialog detail back to the FilterBar's own items,
	 * and remaps selectedFilters from dialog clones to the originals.
	 * @private
	 */
	_applyDialogResult(detail: AdaptFiltersDialogSaveEventDetail | AdaptFiltersDialogFilterEventDetail): typeof detail {
		// Snapshot items before any DOM mutations (this.items is a live collection)
		const items = [...this.items];
		const itemByKey = new Map(items.map(i => [i.effectiveKey, i]));

		// Apply visibility: the dialog manages hiddenInFilterBar (not hidden)
		itemByKey.forEach((item, key) => {
			if (key in detail.visibilityMap) {
				item.hiddenInFilterBar = !detail.visibilityMap[key];
			}
		});

		// Reorder: reorderedKeys contains all dialog-managed items in their new order.
		// Items not present (hidden=true everywhere, or removed via dialog) go last.
		// Only mutate the DOM when the order actually changed to avoid spurious re-appends.
		const reorderedSet = new Set(detail.reorderedKeys);
		const allKnownKeys = items.map(i => i.effectiveKey);
		const trailingItems = allKnownKeys.filter(k => !reorderedSet.has(k));
		const finalOrder = [...detail.reorderedKeys, ...trailingItems];
		const currentOrder = allKnownKeys;
		if (finalOrder.join(",") !== currentOrder.join(",")) {
			finalOrder.forEach(key => {
				const item = itemByKey.get(key);
				if (item) {
					this.appendChild(item);
				}
			});
		}

		// Remap selectedFilters from clones to originals.
		const selectedFilters = detail.selectedFilters
			.map(clone => itemByKey.get(clone.effectiveKey))
			.filter((i): i is FilterBarItem => !!i);

		return { ...detail, selectedFilters };
	}

	/**
	 * Handles save from the internal AdaptFiltersDialog.
	 * @private
	 */
	_handleInternalDialogSave(e: CustomEvent) {
		const detail = this._applyDialogResult(e.detail as AdaptFiltersDialogSaveEventDetail);
		this.fireDecoratorEvent("filters-dialog-save", detail);
	}

	/**
	 * Handles Filter button from the internal AdaptFiltersDialog — applies visibility and relays.
	 * @private
	 */
	_handleInternalDialogFilter(e: CustomEvent) {
		const detail = this._applyDialogResult(e.detail as AdaptFiltersDialogFilterEventDetail);
		this.fireDecoratorEvent("filters-dialog-filter", detail);
	}

	_handleInternalDialogCancel(e: CustomEvent) {
		const detail = e.detail as AdaptFiltersDialogCancelEventDetail;
		// Remap selectedFilters from dialog clones to original FilterBar items
		const selectedFilters = detail.selectedFilters
			.map(clone => this.items.find(i => i.effectiveKey === clone.effectiveKey))
			.filter((i): i is FilterBarItem => !!i);
		this.fireDecoratorEvent("filters-dialog-cancel", { ...detail, selectedFilters });
	}

	_handleInternalDialogSelectionChange(e: CustomEvent) {
		const detail = e.detail as AdaptFiltersDialogSelectionChangeEventDetail;
		// Remap filter from dialog clone to original FilterBar item
		const original = this.items.find(i => i.effectiveKey === detail.filter.effectiveKey);
		this.fireDecoratorEvent("filters-dialog-selection-change", { ...detail, filter: original ?? detail.filter });
	}

	_handleInternalDialogOpen() {
		this.fireDecoratorEvent("filters-dialog-open");
	}

	_handleInternalDialogAfterOpen() {
		this.fireDecoratorEvent("after-filters-dialog-open");
	}

	_handleInternalDialogClose(e: CustomEvent) {
		this.fireDecoratorEvent("filters-dialog-close", e.detail as AdaptFiltersDialogCloseEventDetail);
	}

	_handleInternalDialogSearch(e: CustomEvent) {
		this.fireDecoratorEvent("filters-dialog-search", e.detail as AdaptFiltersDialogSearchEventDetail);
	}

	_handleInternalDialogReorder(e: CustomEvent) {
		this.fireDecoratorEvent("reorder", e.detail as AdaptFiltersDialogReorderEventDetail);
	}

	_handleInternalDialogFilterRemove(e: CustomEvent) {
		const detail = e.detail as AdaptFiltersDialogFilterRemoveEventDetail;
		// Remap clone to original
		const original = this.items.find(i => i.effectiveKey === detail.filter.effectiveKey);
		this.fireDecoratorEvent("filter-remove", { filter: original ?? detail.filter });
	}

	_handleInternalDialogFilterAdd(e: CustomEvent) {
		this.fireDecoratorEvent("filter-add", e.detail as AdaptFiltersDialogFilterAddEventDetail);
	}

	_handleInternalDialogReset(e: CustomEvent) {
		this.fireDecoratorEvent("filters-dialog-reset", e.detail as AdaptFiltersDialogResetEventDetail);
	}

	/**
	 * Handles the "Restore" button press.
	 * @private
	 */
	_handleRestorePress() {
		this.fireDecoratorEvent("restore");
	}

	/**
	 * Handles the "Clear" button press.
	 * @private
	 */
	_handleClearPress() {
		this.fireDecoratorEvent("clear");
	}

	/**
	 * Handles the "Reset" button press.
	 * @private
	 */
	_handleResetPress() {
		this.fireDecoratorEvent("reset");
	}

	get _goButtonText() {
		return FilterBar.i18nBundle.getText(FILTERBAR_GO_BUTTON);
	}

	get _filtersButtonText() {
		return FilterBar.i18nBundle.getText(FILTERBAR_FILTERS_BUTTON);
	}

	get _restoreButtonText() {
		return FilterBar.i18nBundle.getText(FILTERBAR_RESTORE_BUTTON);
	}

	get _clearButtonText() {
		return FilterBar.i18nBundle.getText(FILTERBAR_CLEAR_BUTTON);
	}

	get _resetButtonText() {
		return FilterBar.i18nBundle.getText(FILTERBAR_RESET_BUTTON);
	}

	get _toggleFiltersButtonText() {
		return FilterBar.i18nBundle.getText(this.filterBarCollapsed ? FILTERBAR_SHOW_FILTERBAR : FILTERBAR_HIDE_FILTERBAR);
	}

	get _searchPlaceholder() {
		return FilterBar.i18nBundle.getText(FILTERBAR_SEARCH_PLACEHOLDER);
	}
}

FilterBar.define();

export default FilterBar;
