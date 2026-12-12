import UI5Element from "@ui5/webcomponents-base/dist/UI5Element.js";
import customElement from "@ui5/webcomponents-base/dist/decorators/customElement.js";
import property from "@ui5/webcomponents-base/dist/decorators/property.js";
import event from "@ui5/webcomponents-base/dist/decorators/event-strict.js";
import TableVirtualizerRowHeights from "./TableVirtualizerRowHeights.js";
import TableVirtualizerNavigation from "./TableVirtualizerNavigation.js";
import type { ITableFeature } from "./Table.js";
import type Table from "./Table.js";
import type TableRow from "./TableRow.js";

/**
 * Fired when the range of rows that should be rendered changes.
 * @param number {first} The 0-based index of the first row that should be rendered
 * @param number {last} The 0-based index after the last row that should be rendered (exclusive)
 * @public
 */
type RangeChangeEventDetail = {
	first: number,
	last: number,
};

/**
 * Alignment of a row within the viewport when scrolling to it.
 * @public
 */
type TableVirtualizerScrollAlignment = "Start" | "Center" | "End" | "Nearest";

type ScrollAlignment = "start" | "center" | "end";

type Anchor = {
	index: number,
	top: number,
};

type Viewport = {
	top: number,
	bottom: number,
};

type ScrollTarget = {
	index: number,
	align: ScrollAlignment,
	until: number,
};

// Browsers limit the height of elements, larger row heights are mapped into this physical scroll range.
const MAX_SCROLL_HEIGHT = 16_000_000;

// Scrolling within this time after wheel, touch or keyboard input moves the rows 1:1, otherwise (scrollbar dragging) proportionally.
const INPUT_SCROLL_WINDOW = 300;

// Fallback for browsers without the `scrollend` event.
const SCROLL_END_DELAY = 150;

/**
 * @class
 *
 * ### Overview
 *
 * The `ui5-table-virtualizer` renders large tables efficiently. Instead of rendering all rows,
 * the application only renders the rows that are visible in the table, plus a small area above and below.
 * When the user scrolls, the virtualizer tells the application which rows to render next.
 *
 * Rows can have different heights. The virtualizer measures every rendered row and estimates the height
 * of the rows that were not rendered yet. The scroll position stays stable when the estimates turn into
 * measured heights, also while the user is scrolling with momentum on touch devices.
 *
 * ### Usage
 *
 * 1. Give the table a defined height, for example with `style="height: 400px"`. The rows scroll inside the table.
 * 2. Set `rowCount` to the total number of rows, and `rowHeight` to the typical row height.
 * 3. Listen to the `range-change` event and render the rows from `first` (inclusive) to `last` (exclusive).
 *
 * The rendered rows must follow these rules:
 *
 * - Render the requested rows as a contiguous block in ascending order, and set the `position` property
 * of every row to its 0-based index within all rows.
 * - Row elements may be reused for other rows: the virtualizer identifies rows by their `position` only.
 * For smooth scrolling on touch devices, keep the row elements in the DOM and update their `position` and content,
 * instead of removing and recreating them. In React, for example, use the index within the rendered rows as `key`.
 * - Rows whose data is not available yet can be rendered with the `loading` property of the `ui5-table-row`.
 * Keep the cells of loading rows, their content can be empty. Loading rows have the estimated row height.
 * - Group rows (`ui5-table-group-row`) are rows like the others: they have their own `position` and count towards `rowCount`.
 *
 * If rows are inserted, removed or reordered, call `reset()`, because the measured heights belong to row positions.
 *
 * **Note:** The `range-change` event is also fired during keyboard navigation, e.g. when the focus moves
 * to a row that is not rendered yet. The focus moves to the row as soon as it is rendered.
 *
 * ### ES6 Module Import
 * `import "@ui5/webcomponents/dist/TableVirtualizer.js";`
 *
 * @constructor
 * @since 2.5.0
 * @extends UI5Element
 * @public
 * @experimental This component is not intended to be used in a productive enviroment. The API is under development and may be changed in the future.
 */
@customElement({ tag: "ui5-table-virtualizer" })

/**
 * Fired when the rows that should be rendered change, e.g. on scrolling, on resizing, or on keyboard navigation.
 *
 * Render the rows from `first` (inclusive) to `last` (exclusive) in ascending order, and set their `position` property.
 * The range contains the visible rows and additional rows above and below, as defined by `extraRows`.
 *
 * @param {number} first The 0-based index of the first row that should be rendered
 * @param {number} last The 0-based index after the last row that should be rendered (exclusive)
 * @public
 */
@event("range-change")

class TableVirtualizer extends UI5Element implements ITableFeature {
	eventDetails!: {
		"range-change": RangeChangeEventDetail
	}

	/**
	 * Defines the total number of rows, including group rows.
	 *
	 * @default 100
	 * @public
	 */
	@property({ type: Number })
	rowCount = 100;

	/**
	 * Defines the typical height of a row in pixels.
	 *
	 * Rows can have different heights. The virtualizer measures every rendered row, and estimates the height
	 * of the rows that were not rendered yet: with this value until the first rows are measured, afterwards with
	 * the average measured height. Rows with the \`loading\` state are rendered with the estimated height.
	 *
	 * A value close to the typical row height makes the scrollbar accurate from the start, e.g. 45 for
	 * single-line rows in the Cozy density, or 80 for rows with a two-line description.
	 *
	 * @default 45
	 * @public
	 */
	@property({ type: Number })
	rowHeight = 45;

	/**
	 * Defines the number of rows that are rendered beyond the visible rows.
	 *
	 * The rows are rendered in the scrolling direction, and half of them in the opposite direction.
	 * More rows prevent empty areas during fast scrolling, fewer rows render faster.
	 *
	 * @default 10
	 * @public
	 */
	@property({ type: Number })
	extraRows = 10;

	readonly identifier = "TableVirtualizer";

	_table?: Table;
	_rowHeights = new TableVirtualizerRowHeights(45);
	_navigation = new TableVirtualizerNavigation(this);
	_resizeObserver?: ResizeObserver;
	_observedRows = new Map<TableRow, number>(); // row element -> observed position

	// Rows are laid out at `offsetOf(index) + _drift`. Height changes above the viewport are absorbed in the drift
	// instead of in the scroll position, so that a running scroll is not interrupted. When scrolling ends, the drift
	// is moved into the scroll position. Beyond MAX_SCROLL_HEIGHT, the drift also maps the rows into the scroll range.
	_drift = 0;

	// range requested with the last `range-change` event, and the range the application has rendered
	_first = 0;
	_last = 0;
	_renderedFirst = -1;
	_renderedLast = -1;

	// values last written to the DOM
	_appliedOffset = NaN;
	_appliedHeight = NaN;
	_appliedEstimate = NaN;

	_scrollportHeight = 0;
	_headerHeight = 0;
	_lastScrollTop = 0;
	_expectedScrollTop = NaN;
	_direction: 1 | -1 = 1;
	_scrolling = false;
	_touching = false;
	_lastInputTime = 0; // wheel, touch or key input: scrolling right after it moves the rows 1:1, also beyond MAX_SCROLL_HEIGHT
	_scrollTarget?: ScrollTarget;
	_anchorIndex?: number; // kept until the user scrolls, so that consecutive corrections keep the same row in place
	_updating = false;
	_updatePending = false;
	_updateTimer?: ReturnType<typeof setTimeout>;
	_scrollEndTimer?: ReturnType<typeof setTimeout>;

	_scrollListeners: Record<string, EventListener> = {
		scroll: this._onScroll.bind(this),
		scrollend: this._onScrollEnd.bind(this),
		wheel: this._onUserInput.bind(this),
		touchstart: this._onTouchStart.bind(this),
		touchend: this._onTouchEnd.bind(this),
		touchcancel: this._onTouchEnd.bind(this),
	};

	get _initialEstimate() {
		const height = Math.round(this.rowHeight);
		return height > 0 ? height : 45;
	}

	// the height that is rendered beyond the visible rows
	get _overscan() {
		return this.extraRows > 0 ? this.extraRows * this._rowHeights.estimate : 0;
	}

	onAfterRendering(): void {
		// the visible rows stay in place when the row count or the initial estimate changes
		const anchor = this._computeAnchor();
		this._rowHeights.setInitialEstimate(this._initialEstimate);
		this._rowHeights.setCount(this.rowCount);
		this._restoreAnchor(anchor);

		if (this._table) {
			this._table._invalidate++;
			this._applyLayout();
			this._update();
		}
	}

	onTableAfterRendering(table: Table): void {
		// a removed table might still render, e.g. when the application renders rows into it
		if (!this.isConnected) {
			return;
		}

		if (!this._table) {
			this._connect(table);
		}

		this._syncRenderedRows();
		this._navigation.resolveFocus();
	}

	onExitDOM(): void {
		if (!this._table) {
			return;
		}

		const scrollContainer = this._scrollContainer;
		Object.entries(this._scrollListeners).forEach(([type, listener]) => scrollContainer.removeEventListener(type, listener));
		scrollContainer.removeAttribute("tabindex");
		this._spacer.style.transform = "";
		this._rowsContainer.style.height = "";
		this._rowsContainer.style.removeProperty("--_ui5_table_row_loading_height");
		this._appliedOffset = NaN;
		this._appliedHeight = NaN;
		this._appliedEstimate = NaN;
		this._resizeObserver?.disconnect();
		this._resizeObserver = undefined;
		this._observedRows.clear();
		this._drift = 0; // the scroll position of a reconnected table starts from scratch
		this._navigation.disconnect(this._table);
		clearTimeout(this._updateTimer);
		clearTimeout(this._scrollEndTimer);
		this._updateTimer = undefined;
		this._table = undefined;
	}

	/**
	 * Discards all measured row heights, scrolls to the top, and fires the `range-change` event.
	 *
	 * Call this method when rows are inserted, removed or reordered.
	 * @public
	 */
	reset(): void {
		this._rowHeights.setCount(this.rowCount);
		this._rowHeights.clear();
		this._rowHeights.setInitialEstimate(this._initialEstimate);
		// rendered rows must be measured again, even if they keep their position and size
		this._observedRows.forEach((_, row) => this._resizeObserver?.unobserve(row));
		this._observedRows.clear();
		this._drift = 0;
		this._first = -1;
		this._last = -1;
		this._scrollTarget = undefined;
		this._anchorIndex = undefined;
		this._navigation.reset();

		if (this._table) {
			this._scrollToRowsTop(0);
			this._applyLayout();
			this._update(true);
		}
	}

	/**
	 * Scrolls the row with the given index into the view.
	 *
	 * The row stays aligned while the rows around it are rendered and measured, until the user scrolls.
	 *
	 * @param index The 0-based index of the row
	 * @param alignment The alignment of the row within the viewport
	 * @since 2.30.0
	 * @public
	 */
	scrollToIndex(index: number, alignment: TableVirtualizerScrollAlignment = "Start"): void {
		if (!this._table || !this._rowHeights.count) {
			return;
		}

		const align = alignment.toLowerCase() as ScrollAlignment | "nearest";
		this._ensureVisible(Math.max(0, Math.min(Math.floor(index), this._rowHeights.count - 1)), align);
	}

	_connect(table: Table) {
		this._table = table;
		const scrollContainer = this._scrollContainer;
		Object.entries(this._scrollListeners).forEach(([type, listener]) => scrollContainer.addEventListener(type, listener, { passive: true }));
		this._navigation.connect(table);

		this._scrollportHeight = scrollContainer.clientHeight;
		this._headerHeight = this._headerRow?.offsetHeight || 0;
		this._lastScrollTop = scrollContainer.scrollTop;

		this._resizeObserver = new ResizeObserver(entries => this._onResize(entries));
		this._resizeObserver.observe(scrollContainer);
		this._headerRow && this._resizeObserver.observe(this._headerRow, { box: "border-box" });

		this._rowHeights.setInitialEstimate(this._initialEstimate);
		this._rowHeights.setCount(this.rowCount);
		this._applyLayout();
		this._update(true);
	}

	get _scrollContainer() {
		return this._table!._tableElement;
	}

	get _rowsContainer() {
		return this._table!.shadowRoot!.getElementById("rows")!;
	}

	get _spacer() {
		return this._table!.shadowRoot!.getElementById("spacer")!;
	}

	get _headerRow() {
		return this._table?.headerRow[0];
	}

	/* Geometry: row offsets and the viewport share the same origin, the top of the first row. */

	_rowTop(index: number) {
		return this._rowHeights.offsetOf(index) + this._drift;
	}

	_rowAt(top: number) {
		return this._rowHeights.indexAt(top - this._drift);
	}

	_getViewport(scrollTop = this._scrollContainer.scrollTop): Viewport {
		const sticky = !!this._headerRow?.sticky;
		const top = scrollTop - (sticky ? 0 : this._headerHeight);
		const bottom = scrollTop + this._scrollportHeight - this._headerHeight;
		return { top, bottom: Math.max(top, bottom) };
	}

	_toScrollTop(rowsTop: number) {
		return rowsTop + (this._headerRow?.sticky ? 0 : this._headerHeight);
	}

	_isVisible(index: number, viewport = this._getViewport()) {
		const top = this._rowTop(index);
		return top < viewport.bottom && top + this._rowHeights.height(index) > viewport.top;
	}

	/* Large tables: rows beyond MAX_SCROLL_HEIGHT are mapped into the scroll range by the drift. */

	get _isScaled() {
		return this._rowHeights.totalHeight() > MAX_SCROLL_HEIGHT;
	}

	_scaleRatio() {
		const viewport = this._getViewport();
		const viewportHeight = viewport.bottom - viewport.top;
		return (MAX_SCROLL_HEIGHT - viewportHeight) / Math.max(1, this._rowHeights.totalHeight() - viewportHeight);
	}

	// the drift that maps the rows in the viewport proportionally to the scroll position
	_scaledDrift() {
		if (!this._isScaled) {
			return 0;
		}

		const virtualTop = Math.max(0, this._getViewport().top) - this._drift;
		return virtualTop * (this._scaleRatio() - 1);
	}

	// scrollbar dragging: show the rows at the proportional position of the scrollbar
	_mapScrollbarPosition() {
		const top = Math.max(0, this._getViewport().top);
		this._drift = top - top / this._scaleRatio();
	}

	_rowsHeight() {
		const total = this._rowHeights.totalHeight();
		return total > MAX_SCROLL_HEIGHT ? MAX_SCROLL_HEIGHT : Math.max(0, total + this._drift);
	}

	/* Drift: moved into the scroll position when scrolling ends, without moving the visible rows. */

	_reconcileDrift(drift: number) {
		const delta = drift - this._drift;
		this._drift = drift;
		if (Math.abs(delta) < 0.5) {
			return;
		}

		// read before the layout changes, as shrinking the scroll height may clamp the scroll position
		const scrollContainer = this._scrollContainer;
		const scrollTop = scrollContainer.scrollTop + delta;
		this._applyLayout(true);
		scrollContainer.scrollTop = scrollTop;
		this._lastScrollTop = scrollContainer.scrollTop;
		this._expectedScrollTop = this._lastScrollTop;
	}

	// Reconcile at the ends even while scrolling, otherwise the first or last rows could not be reached.
	_reconcileDriftAtEdges() {
		const count = this._rowHeights.count;
		if (!count) {
			return;
		}

		const viewport = this._getViewport();
		const overscan = this._overscan;
		const first = this._rowAt(viewport.top - overscan);
		if (this._drift && (first === 0 || this._rowTop(first) < 0)) {
			this._reconcileDrift(0);
		} else if (this._isScaled) {
			const endDrift = MAX_SCROLL_HEIGHT - this._rowHeights.totalHeight();
			const last = this._rowAt(viewport.bottom + overscan);
			if (Math.abs(this._drift - endDrift) >= 0.5 && (last === count - 1 || this._rowTop(last + 1) > MAX_SCROLL_HEIGHT)) {
				this._reconcileDrift(endDrift);
			}
		}
	}

	/* Scroll anchoring: the anchor row keeps its position when the heights of other rows change. */

	_computeAnchor(): Anchor | undefined {
		const count = this._rowHeights.count;
		if (!count || !this._table) {
			return;
		}

		let index: number | undefined;
		const viewport = this._getViewport();
		const focus = this._navigation._focus;
		if (this._scrollTarget && this._scrollTarget.index < count) {
			index = this._scrollTarget.index;
		} else if (focus && this._navigation._hasFocus && focus.index < count && this._isVisible(focus.index, viewport)) {
			index = focus.index;
		} else if (this._anchorIndex !== undefined && this._anchorIndex < count && this._isVisible(this._anchorIndex, viewport)) {
			index = this._anchorIndex;
		} else {
			index = this._findAnchorRow(viewport);
			this._anchorIndex = index;
		}

		return { index, top: this._rowTop(index) };
	}

	// The first fully visible row, as a partially visible row grows upwards. A row with a known height is preferred,
	// as an unmeasured row (e.g. a loading row) changes its height when it is measured.
	_findAnchorRow(viewport: Viewport) {
		const count = this._rowHeights.count;
		const isInViewport = (index: number) => index < count && this._rowTop(index) < viewport.bottom;
		let index = this._rowAt(Math.max(0, viewport.top));
		if (this._rowTop(index) < viewport.top - 0.5 && isInViewport(index + 1)) {
			index++;
		}

		for (let candidate = index; isInViewport(candidate); candidate++) {
			if (this._rowHeights.isMeasured(candidate)) {
				return candidate;
			}
		}
		return index;
	}

	_restoreAnchor(anchor?: Anchor) {
		if (anchor && anchor.index < this._rowHeights.count) {
			this._drift = anchor.top - this._rowHeights.offsetOf(anchor.index);
		}
	}

	/* Rendered rows */

	_getRows() {
		return Array.from(this._table!.children).filter(element => {
			return element.hasAttribute("ui5-table-row") && (element as TableRow).position !== undefined;
		}) as Array<TableRow>;
	}

	_findRow(index: number) {
		const rows = this._getRows();
		const candidate = rows[index - (rows[0]?.position ?? 0)];
		return candidate?.position === index ? candidate : rows.find(row => row.position === index);
	}

	_syncRenderedRows() {
		if (!this._table || !this._resizeObserver) {
			return;
		}

		const rows = this._getRows();
		const resizeObserver = this._resizeObserver;
		rows.forEach(row => {
			const observedPosition = this._observedRows.get(row);
			if (observedPosition !== row.position) {
				// observe reused rows again, so that their size is reported for the new position even if it did not change
				observedPosition !== undefined && resizeObserver.unobserve(row);
				resizeObserver.observe(row, { box: "border-box" });
				this._observedRows.set(row, row.position!);
			}
		});

		if (this._observedRows.size !== rows.length) {
			const rowSet = new Set(rows);
			this._observedRows.forEach((_, row) => {
				if (!rowSet.has(row)) {
					resizeObserver.unobserve(row);
					this._observedRows.delete(row);
				}
			});
		}

		this._renderedFirst = rows.length ? rows[0].position! : -1;
		this._renderedLast = rows.length ? rows[rows.length - 1].position! + 1 : -1;
		this._applyLayout();
	}

	// Moves the rendered rows as one block. Scroll height changes are deferred while scrolling, unless near the end.
	_applyLayout(force = false) {
		if (!this._table) {
			return;
		}

		const offset = this._renderedFirst >= 0 ? Math.round(this._rowTop(this._renderedFirst)) : 0;
		if (offset !== this._appliedOffset) {
			this._appliedOffset = offset;
			this._spacer.style.transform = offset ? `translateY(${offset}px)` : "";
		}

		// loading rows and the skeleton pattern of rows that are not rendered yet have the estimated height
		const estimate = this._rowHeights.estimate;
		if (estimate !== this._appliedEstimate) {
			this._appliedEstimate = estimate;
			this._rowsContainer.style.setProperty("--_ui5_table_row_loading_height", `${estimate}px`);
		}

		const height = Math.round(this._rowsHeight());
		if (height !== this._appliedHeight && (force || !this._scrolling || Number.isNaN(this._appliedHeight) || this._isNearEnd(height))) {
			this._appliedHeight = height;
			this._rowsContainer.style.height = `${height}px`;
		}
	}

	// near the end, the scroll height must be correct, otherwise the last rows could not be reached
	_isNearEnd(height: number) {
		const count = this._rowHeights.count;
		const renderedBottom = this._renderedLast > 0 ? this._rowTop(this._renderedLast) : 0;
		return this._last >= count || this._renderedLast >= count || renderedBottom + 2 * this._overscan > Math.min(height, this._appliedHeight);
	}

	/* Range */

	_update(force = false) {
		if (!this._table) {
			return;
		}

		// the application may scroll or measure while it renders a range, which requests another update
		if (this._updating) {
			this._updatePending = true;
			return;
		}

		this._updating = true;
		try {
			do {
				this._updatePending = false;
				this._updateRange(force);
				force = false;
			} while (this._updatePending);
		} finally {
			this._updating = false;
		}
	}

	_updateRange(force: boolean) {
		const count = this._rowHeights.count;
		this._reconcileDriftAtEdges();

		let first = 0;
		let last = 0;
		if (count) {
			const viewport = this._getViewport();
			const ahead = this._overscan;
			const behind = ahead / 2;
			const before = this._direction > 0 ? behind : ahead;
			const after = this._direction > 0 ? ahead : behind;

			// keep the range while it covers at least half and at most twice the overscan, to render less often
			const required = this._rangeForViewport(viewport, before / 2, after / 2);
			const allowed = this._rangeForViewport(viewport, before * 2, after * 2);
			if (!force && this._first <= required.first && this._last >= required.last && this._first >= allowed.first && this._last <= allowed.last) {
				return;
			}

			({ first, last } = this._rangeForViewport(viewport, before, after));
		}

		if (!force && first === this._first && last === this._last) {
			return;
		}

		this._first = first;
		this._last = last;
		this.fireDecoratorEvent("range-change", { first, last });
		this._syncRenderedRows();
	}

	_rangeForViewport(viewport: Viewport, before: number, after: number): RangeChangeEventDetail {
		return {
			first: this._rowAt(viewport.top - before),
			// a row starting exactly at the bottom edge is outside the range
			last: Math.min(this._rowHeights.count, this._rowAt(viewport.bottom + after - 1) + 1),
		};
	}

	/* Events */

	_onScroll() {
		const scrollTop = this._scrollContainer.scrollTop;
		const delta = scrollTop - this._lastScrollTop;
		if (!delta) {
			return; // horizontal scrolling
		}

		const programmatic = Math.abs(scrollTop - this._expectedScrollTop) < 1;
		this._expectedScrollTop = NaN;
		this._direction = delta > 0 ? 1 : -1;
		this._lastScrollTop = scrollTop;
		this._scrolling = true;

		if (!programmatic) {
			this._scrollTarget = undefined;
			this._anchorIndex = undefined;
			if (this._isScaled && performance.now() - this._lastInputTime > INPUT_SCROLL_WINDOW) {
				this._mapScrollbarPosition();
			}
		}

		if (!("onscrollend" in this._scrollContainer)) {
			clearTimeout(this._scrollEndTimer);
			this._scrollEndTimer = setTimeout(() => this._onScrollEnd(), SCROLL_END_DELAY);
		}

		this._update();
	}

	_onScrollEnd() {
		this._scrolling = false;
		if (!this._touching) {
			this._settle();
		}
	}

	_onUserInput() {
		this._lastInputTime = performance.now();
	}

	_onTouchStart() {
		this._touching = true;
		this._onUserInput();
	}

	_onTouchEnd() {
		this._touching = false;
		this._onUserInput();
		if (!this._scrolling) {
			this._settle();
		}
	}

	// Applies the deferred changes once the scrolling has stopped: the new estimate and the drift.
	_settle(update = true) {
		if (!this._table) {
			return;
		}

		const anchor = this._computeAnchor();
		if (this._rowHeights.updateEstimate()) {
			this._restoreAnchor(anchor);
		}

		this._reconcileDrift(this._scaledDrift());
		this._applyLayout();
		update && this._update();
	}

	_onResize(entries: ResizeObserverEntry[]) {
		if (!this._table) {
			return;
		}

		const viewportChanged = this._measureViewport(entries);
		const rowsChanged = this._measureRows(entries);
		if (rowsChanged || viewportChanged) {
			// while scrolling, the new estimate and the drift are applied when the scrolling stops
			if (!this._scrolling && !this._touching) {
				this._settle(false);
			} else {
				this._applyLayout();
			}
			this._alignScrollTarget();
			this._reconcileDriftAtEdges();
			this._navigation.resolveFocus();
			// render in a new task, as rendering within the ResizeObserver callback could cause resize loops
			if (this._updateTimer === undefined) {
				this._updateTimer = setTimeout(() => {
					this._updateTimer = undefined;
					this._update();
				});
			}
		}
	}

	_measureViewport(entries: ResizeObserverEntry[]) {
		let changed = false;
		entries.forEach(entry => {
			if (entry.target === this._scrollContainer) {
				this._scrollportHeight = this._scrollContainer.clientHeight;
				changed = true;
			} else if (entry.target === this._headerRow) {
				this._headerHeight = entry.borderBoxSize?.[0]?.blockSize ?? this._headerRow.offsetHeight;
				changed = true;
			}
		});
		return changed;
	}

	// stores the measured row heights, while the visible rows keep their position
	_measureRows(entries: ResizeObserverEntry[]) {
		let anchor: Anchor | undefined;
		let changed = false;
		entries.forEach(entry => {
			const row = entry.target as TableRow;
			const index = row.position;
			const height = entry.borderBoxSize?.[0]?.blockSize ?? row.offsetHeight;
			if (row.parentElement !== this._table || index === undefined || index < 0 || index >= this._rowHeights.count || !height) {
				return;
			}

			anchor ??= this._computeAnchor();
			// loading rows have the estimated height, they are measured once their data is rendered
			changed = (row.loading ? this._rowHeights.clearHeight(index) : this._rowHeights.setHeight(index, height)) || changed;
		});

		changed && this._restoreAnchor(anchor);
		return changed;
	}

	/* Scrolling to a row */

	_ensureVisible(index: number, align: ScrollAlignment | "nearest") {
		if (this._isScaled) {
			const top = this._rowTop(index);
			const viewport = this._getViewport();
			if (top < 0 || top > MAX_SCROLL_HEIGHT - (viewport.bottom - viewport.top)) {
				// the row is outside of the scroll range: map it to its proportional position
				this._drift = this._rowHeights.offsetOf(index) * (this._scaleRatio() - 1);
				this._applyLayout();
			}
		}

		const resolvedAlign = this._resolveAlign(index, align);
		if (!resolvedAlign) {
			return;
		}

		this._scrollTarget = { index, align: resolvedAlign, until: performance.now() + 1000 };
		this._scrollToRowsTop(this._getAlignedTop(index, resolvedAlign));
		this._update();
	}

	_resolveAlign(index: number, align: ScrollAlignment | "nearest") {
		if (align !== "nearest") {
			return align;
		}

		const viewport = this._getViewport();
		const top = this._rowTop(index);
		if (top < viewport.top) {
			return "start";
		}
		if (top + this._rowHeights.height(index) > viewport.bottom) {
			return "end";
		}
	}

	_getAlignedTop(index: number, align: ScrollAlignment) {
		const viewport = this._getViewport();
		const viewportHeight = viewport.bottom - viewport.top;
		const top = this._rowTop(index);
		const height = this._rowHeights.height(index);
		if (align === "center") {
			return top + height / 2 - viewportHeight / 2;
		}
		if (align === "end" && height < viewportHeight) {
			return top + height - viewportHeight;
		}
		return top;
	}

	// keeps the scroll target aligned while the rows around it are measured
	_alignScrollTarget() {
		const target = this._scrollTarget;
		if (!target) {
			return;
		}

		if (performance.now() > target.until) {
			this._scrollTarget = undefined;
			return;
		}

		const top = this._getAlignedTop(target.index, target.align);
		if (Math.abs(top - this._getViewport().top) >= 1) {
			this._scrollToRowsTop(top);
		}
	}

	_scrollToRowsTop(top: number) {
		this._applyLayout(true);
		const scrollContainer = this._scrollContainer;
		scrollContainer.scrollTop = top <= 0 ? 0 : this._toScrollTop(top);
		const scrollTop = scrollContainer.scrollTop;
		if (scrollTop !== this._lastScrollTop) {
			this._direction = scrollTop > this._lastScrollTop ? 1 : -1;
		}
		this._lastScrollTop = scrollTop;
		this._expectedScrollTop = scrollTop;
	}

	/* Focus events delegated by the table */

	_onfocusin(e: FocusEvent, eventOrigin: HTMLElement) {
		this._navigation.onFocusIn(e, eventOrigin);
	}

	_onfocusout(e: FocusEvent) {
		this._navigation.onFocusOut(e);
	}
}

TableVirtualizer.define();

export default TableVirtualizer;

export type {
	RangeChangeEventDetail,
	TableVirtualizerScrollAlignment,
};
