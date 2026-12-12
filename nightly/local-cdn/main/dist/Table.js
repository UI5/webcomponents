var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var Table_1;
import UI5Element from "@ui5/webcomponents-base/dist/UI5Element.js";
import { customElement, slotStrict as slot, property, eventStrict, i18n, } from "@ui5/webcomponents-base/dist/decorators.js";
import query from "@ui5/webcomponents-base/dist/decorators/query.js";
import jsxRenderer from "@ui5/webcomponents-base/dist/renderer/JsxRenderer.js";
import TableTemplate from "./TableTemplate.js";
import TableStyles from "./generated/themes/Table.css.js";
import TableExtension from "./TableExtension.js";
import TableNavigation from "./TableNavigation.js";
import TableOverflowMode from "./types/TableOverflowMode.js";
import TableDragAndDrop from "./TableDragAndDrop.js";
import TableCustomAnnouncement from "./TableCustomAnnouncement.js";
import ResizeHandler from "@ui5/webcomponents-base/dist/delegate/ResizeHandler.js";
import { findVerticalScrollContainer, computeAxisScrollDelta, isFeature, isValidColumnWidth, } from "./TableUtils.js";
import { getEffectiveAriaLabelText } from "@ui5/webcomponents-base/dist/util/AccessibilityTextsHelper.js";
import { TABLE_NO_DATA, } from "./generated/i18n/i18n-defaults.js";
/**
 * @class
 *
 * ### Overview
 *
 * The `ui5-table` component provides a set of sophisticated features for displaying and dealing with vast amounts of data in a responsive manner.
 * To render the `ui5-table`, you need to define the columns and rows. You can use the provided `ui5-table-header-row` and `ui5-table-row` components for this purpose.
 *
 * ### Features
 *
 * The `ui5-table` can be enhanced in its functionalities by applying different features.
 * Features can be slotted into the `features` slot, to enable them in the component.
 * Features need to be imported separately, as they are not enabled by default.
 *
 * The following features are currently available:
 *
 * * [TableSelectionMulti](../TableSelectionMulti) - adds multi-selection capabilities to the table
 * * [TableSelectionSingle](../TableSelectionSingle) - adds single-selection capabilities to the table
 * * [TableGrowing](../TableGrowing) - provides growing capabilities to load more data
 * * [TableVirtualizer](../TableVirtualizer) - adds virtualization capabilities to the table
 *
 * ### Keyboard Handling
 *
 * This component provides a build in fast navigation group which can be used via [F6] / [Shift] + [F6] / [Ctrl] + [Alt/Option] / [Down] or [Ctrl] + [Alt/Option] + [Up].
 * In order to use this functionality, you need to import the following module:
 * `import "@ui5/webcomponents-base/dist/features/F6Navigation.js"`
 *
 * Furthermore, you can interact with `ui5-table` via the following keys:
 *
 * If the focus is on a row, the following keyboard shortcuts are available:
 * * <kbd>Down</kbd> - Navigates down
 * * <kbd>Up</kbd> - Navigates up
 * * <kbd>Right</kbd> - Selects the first cell of the row
 * * <kbd>Space</kbd> - Toggles the selection of the row
 * * <kbd>Ctrl/Cmd + A</kbd> - In multi selection mode, toggles the selection of all rows
 * * <kbd>Home</kbd> - Navigates to the first row, if the focus is on the first row, navigates to the header row
 * * <kbd>End</kbd> - Navigates to the last row, if the focus is on the last row, navigates to the growing button
 * * <kbd>Page Up</kbd> - Navigates one page up, if the focus is on the first row, navigates to the header row
 * * <kbd>Page Down</kbd> - Navigates one page down, if the focus is on the last row, navigates to the growing button
 * * <kbd>F2</kbd> - Focuses the first tabbable element in the row
 * * <kbd>F7</kbd> - If focus position is remembered, moves focus to the corresponding focus position row, otherwise to the first tabbable element within the row
 * * <kbd>[Shift]Tab</kbd> - Move focus to the element in the tab chain outside the table
 * * <kbd>Alt + Enter</kbd> - Triggers the navigation action of the row, if available
 *
 * If the focus is on a cell, the following keyboard shortcuts are available:
 * * <kbd>Down</kbd> - Navigates down
 * * <kbd>Up</kbd> - Navigates up
 * * <kbd>Right</kbd> - Navigates right
 * * <kbd>Left</kbd> - Navigates left, if the focus is on the first cell of the row, the focus is moved to the row.
 * * <kbd>Home</kbd> - Navigates to the first cell of the current row, if the focus is on the first cell, navigates to the corresponding row
 * * <kbd>End</kbd> - Navigates to the last cell of the current row, if the focus is on the last cell, navigates to the corresponding row
 * * <kbd>Page Up</kbd> - Navigates one page up while keeping the focus in same column
 * * <kbd>Page Down</kbd> - Navigates one page down while keeping the focus in same column
 * * <kbd>F2</kbd> - Toggles the focus between the first tabbable cell content and the cell
 * * <kbd>Enter</kbd> - Focuses the first tabbable cell content
 * * <kbd>F7</kbd> - If the focus is on an interactive element inside a row, moves focus to the corresponding row and remembers the focus position of the element within the row
 * * <kbd>[Shift]Tab</kbd> - Move focus to the element in the tab chain outside the table
 * * <kbd>Alt + Enter</kbd> - Triggers the navigation action of the row, if available
 *
 * If the focus is on an interactive cell content, the following keyboard shortcuts are available:
 * * <kbd>Down</kbd> - Move the focus to the interactive element in the same column of the previous row, unless the focused element prevents the default
 * * <kbd>Up</kbd> - Move the focus to the interactive element in the same column of the next row, unless the focused element prevents the default
 * * <kbd>[Shift]Tab</kbd> - Move the focus to the element in the tab chain
 *
 * ### Accessibility
 *
 * The `ui5-table` follows the [ARIA grid design pattern](https://www.w3.org/WAI/ARIA/apg/patterns/grid/).
 * This pattern enables cell-based keyboard navigation and, as explained above, we also support row-based keyboard navigation.
 * Since the grid design pattern does not inherently provide row-based keyboard behavior, if the focus is on a row, not only the row information but also the corresponding column headers for each cell must be announced.
 * This can only be achieved through a custom accessibility announcement.
 * To support this, UI5 Web Components expose its own accessibility metadata via the `accessibilityInfo` property.
 * The `ui5-table` uses this information to create the required custom announcements dynamically.
 * If you include custom web components inside table cells that are not part of the standard UI5 Web Components set, their accessibility information can be provided using the `data-ui5-acc-text` attribute.
 *
 * ### ES6 Module Import
 *
 * `import "@ui5/webcomponents/dist/Table.js";` (`ui5-table`)\
 * `import "@ui5/webcomponents/dist/TableRow.js";` (`ui5-table-row`)\
 * `import "@ui5/webcomponents/dist/TableCell.js";` (`ui5-table-cell`)\
 * `import "@ui5/webcomponents/dist/TableHeaderRow.js";` (`ui5-table-header-row`)\
 * `import "@ui5/webcomponents/dist/TableHeaderCell.js";` (`ui5-table-header-cell`)
 *
 * @constructor
 * @extends UI5Element
 * @since 2.0.0
 * @public
 * @ui5subcomponent TableCell
 * @ui5subcomponent TableGroupRow
 * @ui5subcomponent TableGrowing
 * @ui5subcomponent TableHeaderCell
 * @ui5subcomponent TableHeaderCellActionAI
 * @ui5subcomponent TableHeaderRow
 * @ui5subcomponent TableHeaderRowStatus
 * @ui5subcomponent TableRow
 * @ui5subcomponent TableRowAction
 * @ui5subcomponent TableRowActionNavigation
 * @ui5subcomponent TableRowStatus
 * @ui5subcomponent TableSelection
 * @ui5subcomponent TableSelectionMulti
 * @ui5subcomponent TableSelectionSingle
 * @ui5subcomponent TableVirtualizer
 */
let Table = Table_1 = class Table extends UI5Element {
    /**
     * Defines the rows of the component.
     *
     * **Note:** Use `ui5-table-row` for the intended design.
     *
     * @public
     */
    get rows() {
        return this.getSlottedNodes("rows");
    }
    /**
     * Defines the header row of the component.
     *
     * **Note:** Use `ui5-table-header-row` for the intended design.
     *
     * @public
     */
    get headerRow() {
        return this.getSlottedNodes("headerRow");
    }
    constructor() {
        super();
        /**
         * Defines the mode of the <code>ui5-table</code> overflow behavior.
         *
         * Available options are:
         *
         * <code>Scroll</code> - Columns are shown as regular columns and horizontal scrolling is enabled.
         * <code>Popin</code> - Columns are shown as pop-ins instead of regular columns.
         *
         * @default "Scroll"
         * @public
         */
        this.overflowMode = "Scroll";
        /**
         * Defines if the loading indicator should be shown.
         *
         * **Note:** When the component is loading, it is not interactive.
         *
         * @default false
         * @public
         */
        this.loading = false;
        /**
         * Defines the delay in milliseconds, after which the loading indicator will show up for this component.
         *
         * @default 1000
         * @public
         */
        this.loadingDelay = 1000;
        /**
         * Defines the maximum number of row actions that is displayed, which determines the width of the row action column.
         *
         * **Note:** It is recommended to use a maximum of 3 row actions, as exceeding this limit may take up too much space on smaller screens.
         *
         * @default 0
         * @since 2.7.0
         * @public
         */
        this.rowActionCount = 0;
        /**
         * Determines whether the table rows are displayed with alternating background colors.
         *
         * @default false
         * @since 2.17.0
         * @public
         */
        this.alternateRowColors = false;
        /**
         * Defines the sticky top offset of the table, if other sticky elements outside of the table exist.
         */
        this.stickyTop = "0";
        this._invalidate = 0;
        this._renderNavigated = false;
        this._renderStatus = false;
        this._events = ["keydown", "keyup", "click", "focusin", "focusout", "pointerdown", "dragstart", "dragenter", "dragleave", "dragover", "drop", "dragend"];
        this._poppedIn = [];
        this._containerWidth = 0;
        this._onResizeBound = this._onResize.bind(this);
        this._onEventBound = this._onEvent.bind(this);
    }
    onEnterDOM() {
        this._events.forEach(eventType => this.addEventListener(eventType, this._onEventBound));
        this.features.forEach(feature => feature.onTableActivate?.(this));
        this._tableNavigation = new TableNavigation(this);
        this._tableDragAndDrop = new TableDragAndDrop(this);
        this._tableCustomAnnouncement = new TableCustomAnnouncement(this);
    }
    onExitDOM() {
        this._tableNavigation = undefined;
        this._tableDragAndDrop = undefined;
        this._events.forEach(eventType => this.removeEventListener(eventType, this._onEventBound));
    }
    onBeforeRendering() {
        let alternateIndex = 0;
        const hasFlexibleColumns = this._hasFlexibleColumns;
        const rowActionCount = this.rowActionCount > 0 && this.rows.length > 0 ? this.rowActionCount : 0;
        const headerStatus = this.headerRow[0]?._status;
        this._renderStatus = !!headerStatus;
        this._renderNavigated = this.rows.some(row => row.navigated);
        [...this.headerRow, ...this.rows].forEach(row => {
            if (!row.isGroupRow()) {
                row._rowActionCount = rowActionCount;
                row._renderDummyCell = !hasFlexibleColumns;
                row._renderNavigated = this._renderNavigated;
                row._renderStatus = this._renderStatus;
                row._alternate = this.alternateRowColors && alternateIndex++ % 2 === 0;
                if (headerStatus && !row.isHeaderRow()) {
                    const rowStatus = row._status;
                    rowStatus && (rowStatus._design = headerStatus.design);
                }
            }
            else {
                row._rowActionCount = 0;
                row._renderDummyCell = !hasFlexibleColumns && !this._hasPopin;
                row._renderNavigated = false;
                row._renderStatus = false;
                row._alternate = false;
                alternateIndex = 1;
            }
        });
        this.style.setProperty("--ui5_grid_sticky_top", this.stickyTop);
        this._refreshPopinState();
        this.features.forEach(feature => feature.onTableBeforeRendering?.(this));
        if (this.getDomRef()) {
            ResizeHandler.deregister(this, this._onResizeBound);
        }
    }
    onAfterRendering() {
        this.features.forEach(feature => feature.onTableAfterRendering?.(this));
        if (this.overflowMode === TableOverflowMode.Popin) {
            ResizeHandler.register(this, this._onResizeBound);
        }
    }
    _findFeature(featureName) {
        return this.features.find(feature => isFeature(feature, featureName));
    }
    _getSelection() {
        return this._findFeature("TableSelectionBase") || this._findFeature("TableSelection");
    }
    _getVirtualizer() {
        return this._findFeature("TableVirtualizer");
    }
    _getGrowing() {
        return this._findFeature("TableGrowing");
    }
    _onEvent(e) {
        const composedPath = e.composedPath();
        const eventOrigin = composedPath[0];
        const elements = [this._tableCustomAnnouncement, this._tableNavigation, this._tableDragAndDrop, ...composedPath, ...this.features].filter(Boolean);
        elements.forEach(element => {
            if (element instanceof TableExtension || (element instanceof HTMLElement && element.localName.includes("ui5-table"))) {
                const eventHandlerName = `_on${e.type}`;
                const eventHandler = element[eventHandlerName];
                if (typeof eventHandler === "function") {
                    eventHandler.call(element, e, eventOrigin);
                }
            }
        });
    }
    _onResize() {
        const { clientWidth, scrollWidth } = this._tableElement;
        // Safari can report scrollWidth 1px greater than clientWidth during zoom transitions
        // due to subpixel rounding, so a strict > check triggers spurious popin cycles.
        const overflow = scrollWidth - clientWidth;
        if (overflow > 1) {
            // Overflow Handling: Move columns into the popin until overflow is resolved
            const headers = this._getPopinOrderedColumns(false);
            const poppedInWidth = headers.reduce((totalPoppedInWidth, headerCell) => {
                if (totalPoppedInWidth < overflow && !headerCell._popin) {
                    const headerWidth = Math.ceil(headerCell.getBoundingClientRect().width);
                    totalPoppedInWidth += headerWidth;
                    this._setHeaderPopinState(headerCell, true, headerWidth);
                }
                return totalPoppedInWidth;
            }, 0);
            // Calculate container width considering popped-in columns
            const columnOverflow = poppedInWidth - overflow;
            this._containerWidth = clientWidth - columnOverflow;
        }
        else {
            // Underflow Handling: Restore columns from popin until container width is met
            const headers = this._getPopinOrderedColumns(true).filter(it => it._popin);
            headers.every(headerCell => {
                const underflow = clientWidth - this._containerWidth;
                if (underflow >= headerCell._popinWidth) {
                    this._containerWidth += headerCell._popinWidth;
                    this._setHeaderPopinState(headerCell, false, 0);
                    return true;
                }
                return false;
            });
        }
    }
    _onfocusin(e) {
        if (e.target === this) {
            return;
        }
        this._scrollElementIntoView(e.target);
    }
    _scrollElementIntoView(element) {
        const verticalStickyElements = this.headerRow.filter(row => row.sticky);
        if (verticalStickyElements.length) {
            const verticalScrollContainer = findVerticalScrollContainer(this._tableElement, true);
            const deltaY = computeAxisScrollDelta(element, verticalScrollContainer, verticalStickyElements, "y");
            verticalScrollContainer.scrollBy({ top: deltaY });
        }
        const horizontalStickyElements = this.overflowMode === "Scroll" ? this.headerRow[0]._stickyCells : [];
        if (horizontalStickyElements.length) {
            const horizontalScrollContainer = this._tableElement;
            const deltaX = computeAxisScrollDelta(element, horizontalScrollContainer, horizontalStickyElements, "x");
            horizontalScrollContainer.scrollBy({ left: deltaX });
        }
    }
    _onGrow() {
        this._getGrowing()?.loadMore();
    }
    _getPopinOrderedColumns(reverse) {
        let headers = [...this.headerRow[0].cells];
        headers = headers.reverse(); // reverse the "visual" order
        headers = headers.sort((a, b) => a.importance - b.importance); // sort by importance (asc)
        headers.pop(); // remove the most important column, as it will not be popped in
        if (reverse) {
            headers = headers.reverse();
        }
        return headers;
    }
    /**
     * Refreshes the popin state of the columns.
     * Syncs the popin state of the columns with the popin state of the header cells.
     * This is needed when additional rows are manually added and no resize happens.
     * @private
     */
    _refreshPopinState() {
        this.headerRow[0]?.cells.forEach(header => {
            this._setHeaderPopinState(header, header._popin, header._popinWidth);
        });
    }
    _setHeaderPopinState(headerCell, inPopin, popinWidth) {
        const headerIndex = this.headerRow[0].cells.indexOf(headerCell);
        headerCell._popin = inPopin && this.overflowMode === TableOverflowMode.Popin;
        headerCell._popinWidth = popinWidth;
        this.rows.forEach(row => {
            const cell = row.cells[headerIndex];
            if (cell) {
                cell._popinHidden = headerCell.popinHidden;
                cell._popin = headerCell._popin;
            }
        });
    }
    _isGrowingFeature(feature) {
        return Boolean(feature.loadMore && feature.hasGrowingComponent && isFeature(feature, "TableGrowing"));
    }
    _onRowClick(row) {
        this.fireDecoratorEvent("row-click", { row });
    }
    _onRowActionClick(action) {
        const row = action.parentElement;
        this.fireDecoratorEvent("row-action-click", { action, row });
    }
    get styles() {
        const virtualizer = this._getVirtualizer();
        const headerStatus = this.headerRow[0]?._status;
        const headerStyleMap = {};
        this.headerRow[0]?.cells.forEach(headerCell => {
            headerStyleMap[`--halign-${headerCell._id}`] = headerCell.horizontalAlign || "initial";
        });
        return {
            table: {
                "grid-template-columns": this._gridTemplateColumns,
                "--_ui5_table_row-height": virtualizer ? `${virtualizer.rowHeight}px` : "auto",
                "--_ui5_table_status_width": headerStatus ? headerStatus._width : "0px",
                "--_ui5_table_group_header_sticky": this.headerRow[0]?.cells[0]?.rowHeader ? "var(--_ui5_table_row_header_sticky)" : " ",
                ...headerStyleMap,
            },
            spacer: {
                "transform": virtualizer?._getTransform(),
                "will-change": virtualizer && "transform",
            },
        };
    }
    get _gridTemplateColumns() {
        if (!this.headerRow[0]) {
            return;
        }
        const widths = [];
        const visibleHeaderCells = this.headerRow[0]._visibleCells;
        // Status Cell Width
        const headerStatus = this.headerRow[0]._status;
        if (headerStatus) {
            widths.push(headerStatus._width);
        }
        // Selection Cell Width
        if (this._isRowSelectorRequired) {
            widths.push("var(--_ui5_table_selection_cell_width)");
        }
        // Column Widths
        widths.push(...visibleHeaderCells.map(cell => {
            const minWidth = cell.minWidth ?? "3rem";
            let width = `minmax(${minWidth}, 1fr)`; // default width
            if (isValidColumnWidth(cell.width)) {
                width = cell.width.includes("%") ? `max(${minWidth}, ${cell.width})` : cell.width;
            }
            return width;
        }));
        // Dummy Cell Width (before actions when popin, after navigated otherwise)
        const dummyColumnWidth = !this._hasFlexibleColumns ? "minmax(0, 1fr)" : "";
        const hasPopin = this._hasPopin;
        if (dummyColumnWidth && hasPopin) {
            widths.push(dummyColumnWidth);
        }
        // Row Action Cell Width
        if (this.rowActionCount > 0 && this.rows.length > 0) {
            widths.push(`calc(var(--_ui5_button_base_min_width) * ${this.rowActionCount} + var(--_ui5_table_row_actions_gap) * ${this.rowActionCount - 1} + var(--_ui5_table_cell_horizontal_padding) * 2)`);
        }
        // Navigated Cell Width
        if (this._renderNavigated) {
            widths.push(`var(--_ui5_table_navigated_cell_width)`);
        }
        if (dummyColumnWidth && !hasPopin) {
            widths.push(dummyColumnWidth);
        }
        return widths.join(" ");
    }
    get _hasPopin() {
        return this.overflowMode === TableOverflowMode.Popin && this.headerRow?.[0]?._hasPopin;
    }
    get _hasFlexibleColumns() {
        return this.headerRow?.[0]?._visibleCells.some(cell => !isValidColumnWidth(cell.width));
    }
    get _isRowSelectorRequired() {
        return this.rows.length > 0 && this._getSelection()?.isRowSelectorRequired();
    }
    get _scrollContainer() {
        return this._getVirtualizer() ? this._tableElement : findVerticalScrollContainer(this);
    }
    get _effectiveNoDataText() {
        return this.noDataText || Table_1.i18nBundle.getText(TABLE_NO_DATA);
    }
    get _ariaLabel() {
        return getEffectiveAriaLabelText(this) || undefined;
    }
    get _ariaDescription() {
        return this._getSelection()?.getAriaDescriptionForTable();
    }
    get _ariaRowCount() {
        return this._getVirtualizer()?.rowCount || this.rows.length + 1;
    }
    get _ariaColCount() {
        if (!this.headerRow[0]) {
            return 0;
        }
        let ariaColCount = this.headerRow[0]._visibleCells.length;
        if (this._isRowSelectorRequired) {
            ariaColCount++;
        }
        if (this.rowActionCount > 0 && this.rows.length > 0) {
            ariaColCount++;
        }
        if (this.headerRow[0]._popinCells.length > 0) {
            ariaColCount++;
        }
        return ariaColCount;
    }
    get _ariaMultiSelectable() {
        const selection = this._getSelection();
        return (selection?.isSelectable() && this.rows.length) ? selection.isMultiSelectable() : undefined;
    }
    get isTable() {
        return true;
    }
};
__decorate([
    slot({
        type: HTMLElement,
        "default": true,
        invalidateOnChildChange: {
            properties: ["navigated", "position", "status"],
            slots: false,
        },
    })
], Table.prototype, "rows", null);
__decorate([
    slot({
        type: HTMLElement,
        invalidateOnChildChange: { properties: false, slots: true },
    })
], Table.prototype, "headerRow", null);
__decorate([
    slot()
], Table.prototype, "noData", void 0);
__decorate([
    slot({ type: HTMLElement, individualSlots: true })
], Table.prototype, "features", void 0);
__decorate([
    property()
], Table.prototype, "accessibleName", void 0);
__decorate([
    property()
], Table.prototype, "accessibleNameRef", void 0);
__decorate([
    property()
], Table.prototype, "noDataText", void 0);
__decorate([
    property()
], Table.prototype, "overflowMode", void 0);
__decorate([
    property({ type: Boolean })
], Table.prototype, "loading", void 0);
__decorate([
    property({ type: Number })
], Table.prototype, "loadingDelay", void 0);
__decorate([
    property({ type: Number })
], Table.prototype, "rowActionCount", void 0);
__decorate([
    property({ type: Boolean })
], Table.prototype, "alternateRowColors", void 0);
__decorate([
    property()
], Table.prototype, "stickyTop", void 0);
__decorate([
    property({ type: Number, noAttribute: true })
], Table.prototype, "_invalidate", void 0);
__decorate([
    property({ type: Boolean, noAttribute: true })
], Table.prototype, "_renderNavigated", void 0);
__decorate([
    property({ type: Boolean, noAttribute: true })
], Table.prototype, "_renderStatus", void 0);
__decorate([
    query("[ui5-drop-indicator]")
], Table.prototype, "dropIndicatorDOM", void 0);
__decorate([
    query("#no-data-row")
], Table.prototype, "_noDataRow", void 0);
__decorate([
    query("#table-end-row")
], Table.prototype, "_endRow", void 0);
__decorate([
    query("#table")
], Table.prototype, "_tableElement", void 0);
__decorate([
    query("#before")
], Table.prototype, "_beforeElement", void 0);
__decorate([
    query("#after")
], Table.prototype, "_afterElement", void 0);
__decorate([
    query("#loading")
], Table.prototype, "_loadingElement", void 0);
__decorate([
    i18n("@ui5/webcomponents")
], Table, "i18nBundle", void 0);
Table = Table_1 = __decorate([
    customElement({
        tag: "ui5-table",
        renderer: jsxRenderer,
        styles: TableStyles,
        template: TableTemplate,
        fastNavigation: true,
    })
    /**
     * Fired when an interactive row is clicked.
     *
     * **Note:** This event is not fired if the `behavior` property of the selection component is set to `RowOnly`.
     * In that case, use the `change` event of the selection component instead.
     *
     * @param {TableRow} row The row instance
     * @public
     */
    ,
    eventStrict("row-click", {
        bubbles: false,
    })
    /**
     * Fired when a movable item is moved over a potential drop target during a dragging operation.
     *
     * If the new position is valid, prevent the default action of the event using `preventDefault()`.
     *
     * **Note:** If the dragging operation is a cross-browser operation or files are moved to a potential drop target,
     * the `source` parameter will be `null`.
     *
     * @param {Event} originalEvent The original `dragover` event
     * @param {object} source The source object
     * @param {object} destination The destination object
     * @public
     */
    ,
    eventStrict("move-over", {
        cancelable: true,
        bubbles: true,
    })
    /**
     * Fired when a movable list item is dropped onto a drop target.
     *
     * **Notes:**
     *
     * The `move` event is fired only if there was a preceding `move-over` with prevented default action.
     *
     * If the dragging operation is a cross-browser operation or files are moved to a potential drop target,
     * the `source` parameter will be `null`.
     *
     * @param {Event} originalEvent The original `drop` event
     * @param {object} source The source object
     * @param {object} destination The destination object
     * @public
     */
    ,
    eventStrict("move", {
        bubbles: true,
    })
    /**
     * Fired when a row action is clicked.
     *
     * @param {TableRowActionBase} action The row action instance
     * @param {TableRow} row The row instance
     * @since 2.6.0
     * @public
     */
    ,
    eventStrict("row-action-click", {
        bubbles: false,
    })
], Table);
Table.define();
export default Table;
//# sourceMappingURL=Table.js.map