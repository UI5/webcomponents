import {
	isUp,
	isUpShift,
	isDown,
	isDownShift,
	isPageUp,
	isPageDown,
	isHome,
	isEnd,
	isTabNext,
	isTabPrevious,
} from "@ui5/webcomponents-base/dist/Keys.js";
import getActiveElement from "@ui5/webcomponents-base/dist/util/getActiveElement.js";
import getParentElement from "@ui5/webcomponents-base/dist/util/getParentElement.js";
import { isRenderScheduled, renderFinished } from "@ui5/webcomponents-base/dist/Render.js";
import { getTabbableElements } from "@ui5/webcomponents-base/dist/util/TabbableElements.js";
import { findRowInPath } from "./TableUtils.js";
import type TableVirtualizer from "./TableVirtualizer.js";
import type TableRow from "./TableRow.js";
import type Table from "./Table.js";

type LogicalFocus = {
	index: number,
	col: number,
};

type PendingFocus = {
	tab?: "first" | "last",
};

/**
 * Keyboard navigation of the `ui5-table-virtualizer`.
 *
 * The keys move the focus like in a non-virtualized table (see `GridWalker`), but between logical row indices,
 * as the target row might not be rendered yet. In that case, the table element keeps the focus until the
 * application renders the row. The same happens when the application removes or reuses the focused row while scrolling.
 *
 * @class
 * @private
 */
class TableVirtualizerNavigation {
	_focus?: LogicalFocus; // the cell that has, or should get, the focus
	_pendingFocus?: PendingFocus; // the focus waits for the row to be rendered
	_focusedRowPosition = -1; // the position of the row element that has the focus
	_hasFocus = false;
	_focusing = false;
	_focusCheckQueued = false;
	_onTableInvalidateBound = this._onTableInvalidate.bind(this);
	_onKeyDownBound = this._onKeyDown.bind(this);
	private _virtualizer: TableVirtualizer;

	constructor(virtualizer: TableVirtualizer) {
		this._virtualizer = virtualizer;
	}

	get _table() {
		return this._virtualizer._table;
	}

	get _scrollContainer() {
		return this._virtualizer._scrollContainer;
	}

	get _rowCount() {
		return this._virtualizer._rowHeights.count;
	}

	// The keys are handled in the capturing phase, before the table navigation moves the focus within the rendered rows.
	connect(table: Table) {
		table.attachInvalidate(this._onTableInvalidateBound);
		table.addEventListener("keydown", this._onKeyDownBound, { capture: true });
	}

	disconnect(table: Table) {
		table.detachInvalidate(this._onTableInvalidateBound);
		table.removeEventListener("keydown", this._onKeyDownBound, { capture: true });
		this.reset();
		this._hasFocus = false;
	}

	reset() {
		this._focus = undefined;
		this._pendingFocus = undefined;
	}

	_getRowOf(element?: Element | null): TableRow | undefined {
		while (element && element !== this._table) {
			if (element.hasAttribute("ui5-table-row")) {
				return element as TableRow;
			}
			element = element.parentNode ? getParentElement(element) : null;
		}
	}

	_isInTable(element?: Element | null) {
		while (element && element !== this._table) {
			element = element.parentNode ? getParentElement(element) : null;
		}
		return !!element;
	}

	_getEventRow(event: Event) {
		const path = event.composedPath();
		return findRowInPath(path.slice(0, path.indexOf(this._table!)));
	}

	// the table element keeps the focus while the focused row is not rendered
	_isTableFocus(element?: Element | null) {
		return !!this._table && element === this._scrollContainer;
	}

	_focusTable() {
		const scrollContainer = this._scrollContainer;
		if (getActiveElement() !== scrollContainer) {
			scrollContainer.setAttribute("tabindex", "-1");
			this._focusWithoutScrolling(() => scrollContainer.focus({ preventScroll: true }));
		}
	}

	_focusWithoutScrolling(focus: () => void) {
		this._focusing = true;
		try {
			focus();
		} finally {
			this._focusing = false;
		}
	}

	// the application may reuse the focused row element for another position
	_onTableInvalidate() {
		if (this._hasFocus && this._focus && !this._focusCheckQueued) {
			this._focusCheckQueued = true;
			queueMicrotask(() => this._checkFocus());
		}
	}

	_checkFocus() {
		this._focusCheckQueued = false;
		if (!this._table || !this._hasFocus || !this._focus) {
			return;
		}

		const activeElement = getActiveElement();
		if (!activeElement || activeElement === document.body) {
			this._focusTable();
		} else if (!this._isTableFocus(activeElement)) {
			const row = this._getRowOf(activeElement);
			if (row && row.position !== this._focusedRowPosition) {
				if (row.position === this._focus.index) {
					this._focusedRowPosition = row.position;
				} else {
					this._focusTable();
				}
			}
		}

		this.resolveFocus();
	}

	// moves the focus from the table element to the focused row, once the row is rendered
	resolveFocus() {
		if (!this._table || !this._focus || !this._hasFocus) {
			return;
		}

		if (!this._pendingFocus && !this._isTableFocus(getActiveElement())) {
			return;
		}

		const row = this._virtualizer._findRow(this._focus.index);
		if (!row) {
			return;
		}

		// a reused row is focused only after its pending render, so wait for it to keep the focus order
		if (!row._rendered || isRenderScheduled(row)) {
			renderFinished().then(() => this.resolveFocus());
			return;
		}

		this._focusRow(row, this._focus.col, this._pendingFocus?.tab);
	}

	_focusRow(row: TableRow, col: number, tab?: "first" | "last") {
		const navigation = this._table!._tableNavigation;
		if (!navigation) {
			return;
		}

		const grid = navigation._getNavigationItemsOfGrid();
		const walker = navigation._gridWalker;
		let element: HTMLElement;
		if (tab) {
			// the content of loading rows is hidden, so the row itself gets the focus
			const tabbables = row.loading ? [] : getTabbableElements(row);
			element = (tab === "first" ? tabbables[0] : tabbables[tabbables.length - 1]) || row;
			walker.setCurrent(element);
		} else {
			// like in a non-virtualized table, the column is kept, e.g. when moving through a group row
			walker.setRowPos(grid.findIndex(items => items[0] === row));
			walker.setColPos(col);
			element = walker.getCurrent() as HTMLElement;
		}

		this._pendingFocus = undefined;
		this._focusWithoutScrolling(() => navigation._focusElement(element, true, true));
		this._focusedRowPosition = row.position!;
		this._focus = { index: row.position!, col: tab ? this._focus?.col ?? col : col };
		this._scrollContainer.removeAttribute("tabindex");
	}

	_navigateTo(index: number, col: number, tab?: "first" | "last") {
		this._focus = { index, col };
		this._pendingFocus = { tab };
		this._virtualizer._ensureVisible(index, "nearest");
		this.resolveFocus();
	}

	onFocusIn(e: FocusEvent, eventOrigin: HTMLElement) {
		this._hasFocus = true;
		if (this._isTableFocus(eventOrigin) || this._focusing || !this._table) {
			return;
		}

		const row = this._getEventRow(e);
		if (!row || row.position === undefined) {
			this.reset();
			return;
		}

		const items = this._table._tableNavigation?._getNavigationItemsOfRow(row) ?? [];
		const item = e.composedPath().find(target => items.includes(target as HTMLElement)) as HTMLElement | undefined;
		this._focus = { index: row.position, col: Math.max(0, item ? items.indexOf(item) : 0) };
		this._pendingFocus = undefined;
		this._focusedRowPosition = row.position;
	}

	onFocusOut(e: FocusEvent) {
		const relatedTarget = e.relatedTarget as Node | null;
		if (!this._table || this._focusing || (relatedTarget && this._table.contains(relatedTarget))) {
			return;
		}

		const row = this._getEventRow(e);
		const position = row?.position;
		queueMicrotask(() => {
			const table = this._table;
			const activeElement = getActiveElement();
			if (!table || this._isInTable(activeElement)) {
				return;
			}

			// the focused row was removed or reused for another position by the application
			const removed = !!row && (row.parentElement !== table || row.position !== position || position !== this._focusedRowPosition);
			if (removed && (!activeElement || activeElement === document.body)) {
				this._focusTable();
				this.resolveFocus();
			} else {
				this._hasFocus = false;
				this._scrollContainer.removeAttribute("tabindex");
			}
		});
	}

	_onKeyDown(e: KeyboardEvent) {
		const eventOrigin = e.composedPath()[0] as HTMLElement;
		const table = this._table;
		const navigation = table?._tableNavigation;
		if (!table || !navigation || !this._rowCount || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) {
			return;
		}

		this._virtualizer._onUserInput();
		let index: number;
		let col: number;
		const row = this._getEventRow(e);
		if (this._isTableFocus(eventOrigin) || (this._pendingFocus && this._focus)) {
			if (!this._focus) {
				return;
			}
			if (this._isTableFocus(eventOrigin) && (isTabNext(e) || isTabPrevious(e))) {
				navigation._focusElement(e.shiftKey ? table._beforeElement : table._afterElement);
				return;
			}
			({ index, col } = this._focus);
		} else if (row && row.position !== undefined) {
			const items = navigation._getNavigationItemsOfRow(row);
			if (!items.includes(eventOrigin)) {
				this._handleTabInContent(e, eventOrigin);
				return;
			}
			index = row.position;
			// like the GridWalker, the requested column is kept while a row with fewer cells (e.g. a group row) has the focus
			col = this._focus?.index === index ? this._focus.col : items.indexOf(eventOrigin);
		} else {
			this._handleHeaderKey(e, eventOrigin);
			return;
		}

		const target = this._getTargetIndex(e, index, col);
		if (target === undefined) {
			return;
		}

		if (target === index && !this._pendingFocus && !this._isTableFocus(eventOrigin)) {
			return; // TableNavigation handles the ends, e.g. moving to the header row
		}

		e.preventDefault();
		this._navigateTo(target, col);
	}

	// The same steps as the GridWalker of a non-virtualized table, on logical row indices.
	_getTargetIndex(e: KeyboardEvent, index: number, col: number) {
		const last = this._rowCount - 1;
		const pageSize = this._table!._tableNavigation!._gridWalker.pageSize;
		if (isDown(e) || isDownShift(e)) {
			return Math.min(last, index + 1);
		}
		if (isUp(e) || isUpShift(e)) {
			return Math.max(0, index - 1);
		}
		if (isPageDown(e)) {
			return Math.min(last, index + pageSize);
		}
		if (isPageUp(e)) {
			return Math.max(0, index - pageSize);
		}
		if (isHome(e) && col === 0) {
			return 0;
		}
		if (isEnd(e) && col === 0) {
			return last;
		}
	}

	_handleHeaderKey(e: KeyboardEvent, eventOrigin: HTMLElement) {
		const headerRow = this._virtualizer._headerRow;
		const navigation = this._table!._tableNavigation!;
		if (!headerRow || e.shiftKey) {
			return;
		}

		const col = navigation._getNavigationItemsOfRow(headerRow).indexOf(eventOrigin);
		if (col === -1) {
			return;
		}

		const last = this._rowCount - 1;
		let target: number | undefined;
		if (isDown(e)) {
			target = 0;
		} else if (isPageDown(e)) {
			target = Math.min(last, navigation._gridWalker.pageSize - 1);
		} else if (isEnd(e) && col === 0) {
			target = last;
		}

		if (target !== undefined) {
			e.preventDefault();
			this._navigateTo(target, col);
		}
	}

	// Tab from the last focusable element of the last rendered row continues in the next row, which is not rendered yet
	_handleTabInContent(e: KeyboardEvent, eventOrigin: HTMLElement) {
		const next = isTabNext(e);
		if (!next && !isTabPrevious(e)) {
			return;
		}

		const rows = this._virtualizer._getRows();
		const edgeRow = next ? rows[rows.length - 1] : rows[0];
		if (!edgeRow) {
			return;
		}

		const target = edgeRow.position! + (next ? 1 : -1);
		if (target < 0 || target >= this._rowCount) {
			return;
		}

		const tabbables = getTabbableElements(edgeRow);
		if ((next ? tabbables[tabbables.length - 1] : tabbables[0]) === eventOrigin) {
			e.preventDefault();
			this._navigateTo(target, this._focus?.col ?? 0, next ? "first" : "last");
		}
	}
}

export default TableVirtualizerNavigation;
