import {
	customElement, property, slotStrict as slot,
	eventStrict as event,
} from "@ui5/webcomponents-base/dist/decorators.js";
import { isEnter, isSpace } from "@ui5/webcomponents-base/dist/Keys.js";
import { toggleAttribute, isFocusedElementInside } from "./TableUtils.js";
import TableCellBase from "./TableCellBase.js";
import TableHeaderCellTemplate from "./TableHeaderCellTemplate.js";
import TableHeaderCellStyles from "./generated/themes/TableHeaderCell.css.js";
import SortOrder from "@ui5/webcomponents-base/dist/types/SortOrder.js";
import Icon from "./Icon.js";
import SortAscending from "@ui5/webcomponents-icons/dist/sort-ascending.js";
import SortDescending from "@ui5/webcomponents-icons/dist/sort-descending.js";
import query from "@ui5/webcomponents-base/dist/decorators/query.js";
import type TableHeaderCellActionBase from "./TableHeaderCellActionBase.js";
import type { Slot } from "@ui5/webcomponents-base/dist/UI5Element.js";

/**
 * @class
 *
 * ### Overview
 *
 * The `ui5-table-header-cell` component represents a column in the `ui5-table`.
 *
 * As it is tightly coupled to the `ui5-table`, it should only be used in the `ui5-table-header-row`
 * to ensure correct layout and design.
 *
 * ### Accessibility
 *
 * When the `header-click` event is used to open a menu or a dialog, set the `aria-haspopup` attribute
 * on the `ui5-table-header-cell` correspondingly.
 * This allows assistive technologies to properly announce the associated popup.
 *
 * ```html
 * <ui5-table-header-cell interactive aria-haspopup="menu">Column Header</ui5-table-header-cell>
 * ```
 *
 * ### ES6 Module Import
 *
 * `import "@ui5/webcomponents/dist/TableHeaderCell.js";`
 *
 * @constructor
 * @extends TableCellBase
 * @since 2.0.0
 * @public
 */
@customElement({
	tag: "ui5-table-header-cell",
	styles: [TableCellBase.styles, TableHeaderCellStyles],
	template: TableHeaderCellTemplate,
})

/**
 * Fired when the column header is activated by a click, <kbd>Enter</kbd> or <kbd>Space</kbd>.
 *
 * **Note:** This event is only fired if the `interactive` property is set to `true`.
 *
 * @public
 * @since 2.29.0
 */
@event("header-click")

class TableHeaderCell extends TableCellBase {
	eventDetails!: TableCellBase["eventDetails"] & {
		"header-click": void,
	}

	/**
	 * Defines the width of the column.
	 *
	 * By default, the column will grow and shrink according to the available space.
	 * This will distribute the space proportionally among all columns with no specific width set.
	 *
	 * See [\<length\>](https://developer.mozilla.org/en-US/docs/Web/CSS/length) and
	 * [\<percentage\>](https://developer.mozilla.org/en-US/docs/Web/CSS/percentage) for possible width values.
	 *
	 * @default undefined
	 * @public
	 */
	@property()
	width?: string;

	/**
 	 * Defines the minimum width of the column.
	 *
	 * If the table is in `Popin` mode and the minimum width does not fit anymore,
	 * the column will move into the popin.
	 *
	 * By default, the table prevents the column from becoming too small.
	 * Changing this value to a small value might lead to accessibility issues.
	 *
	 * **Note:** This property only takes effect for columns with a [\<percentage\>](https://developer.mozilla.org/en-US/docs/Web/CSS/percentage) value
	 * or the default width.
	 *
	 * @public
	 * @default undefined
	 */
	@property()
	minWidth?: string;

	/**
	 * Defines the importance of the column.
	 *
	 * This property affects the popin behaviour.
	 * Columns with higher importance will move into the popin area later then less important
	 * columns.
	 *
	 * @default 0
	 * @public
	 */
	@property({ type: Number })
	importance = 0;

	/**
	 * The text for the column when it pops in.
	 *
	 * @default undefined
	 * @since 2.7.0
	 * @public
	 */
	@property()
	popinText?: string;

	/**
	 * Defines the sort indicator of the column.
	 *
	 * @default "None"
	 * @since 2.8.0
	 * @public
	 */
	@property()
	sortIndicator: `${SortOrder}` = "None";

	/**
	 * Defines if the column is hidden in the popin.
	 *
	 * **Note:** Please be aware that hiding the column in the popin might lead to accessibility issues as
	 * users might not be able to access the content of the column on small screens.
	 *
	 * @default false
	 * @since 2.8.0
	 * @public
	 */
	@property({ type: Boolean })
	popinHidden: boolean = false;

	/**
	 * Defines whether the column header is interactive.
	 *
	 * If set to `true`, the column header can be activated by a click, <kbd>Enter</kbd> or <kbd>Space</kbd>,
	 * which fires the `header-click` event and can be used, for example, to open a column menu.
	 * A hover effect is shown to signal the interactivity to the user.
	 *
	 * **Note:** If the click opens a menu or dialog, set the `aria-haspopup` attribute on the `ui5-table-header-cell`
	 * correspondingly. This allows assistive technologies to properly announce the associated popup.
	 *
	 * @default false
	 * @since 2.29.0
	 * @public
	 */
	@property({ type: Boolean })
	interactive = false;

	/**
	 * Defines the number of columns the header cell spans.
	 *
	 * **Note:** This property is only supported for header cells in the `groupHeaderRow` slot of the `ui5-table`.
	 *
	 * @default 1
	 * @since 2.30.0
	 * @public
	 */
	@property({ type: Number })
	colspan = 1;

	/**
	 * Defines the action of the column.
	 *
	 * **Note:** While multiple actions are technically possible, this is not supported.
	 *
	 * @public
	 * @since 2.8.0
	 */
	@slot()
	action!: Slot<TableHeaderCellActionBase>;

	@query("slot:not([name])")
	_defaultSlot!: HTMLSlotElement;

	@query("slot[name=action]")
	_actionSlot!: HTMLSlotElement;

	_popinWidth: number = 0;

	get ariaRole(): string {
		return "columnheader";
	}

	get _sortIconComponent(): typeof Icon | undefined {
		return this.sortIndicator === SortOrder.None ? undefined : Icon;
	}

	get _sortIcon(): string | undefined {
		switch (this.sortIndicator) {
		case SortOrder.Ascending:
			return SortAscending;
		case SortOrder.Descending:
			return SortDescending;
		default:
			return undefined;
		}
	}

	onBeforeRendering() {
		super.onBeforeRendering();
		this.style.textAlign = this.horizontalAlign || "";
		this.style.justifyContent = this.horizontalAlign || "";
		this.style.gridColumn = this.colspan > 1 ? `span ${this.colspan}` : "";
		toggleAttribute(this, "aria-colspan", this.colspan > 1, `${this.colspan}`);
		toggleAttribute(this, "aria-sort", this.sortIndicator !== SortOrder.None, this.sortIndicator.toLowerCase());
	}

	async _onclick(e: MouseEvent) {
		if (this.interactive && !await isFocusedElementInside(this, e)) {
			this.fireDecoratorEvent("header-click");
		}
	}

	_onkeydown(e: KeyboardEvent, eventOrigin: HTMLElement) {
		if (eventOrigin !== this || !this.interactive) {
			return;
		}

		if (isEnter(e)) {
			this._setActive("keyup");
			this.fireDecoratorEvent("header-click");
		} else if (isSpace(e)) {
			e.preventDefault(); // prevent the table from scrolling
			this.toggleAttribute("_active", true);
		}
	}

	_onkeyup(e: KeyboardEvent, eventOrigin: HTMLElement) {
		if (eventOrigin === this && this.interactive && isSpace(e)) {
			this.removeAttribute("_active");
			this.fireDecoratorEvent("header-click");
		}
	}

	async _onpointerdown(e: PointerEvent) {
		if (e.button !== 0 || !this.interactive) {
			return;
		}

		if (!await isFocusedElementInside(this, e)) {
			this._setActive("pointerup");
		}
	}

	_setActive(deactivationEvent: string) {
		this.toggleAttribute("_active", true);
		document.addEventListener(deactivationEvent, () => {
			this.removeAttribute("_active");
		}, { once: true });
	}

	get accessibilityInfo() {
		return {
			children: [this._defaultSlot, this._actionSlot],
		};
	}
}

TableHeaderCell.define();

export default TableHeaderCell;
