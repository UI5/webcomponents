import UI5Element from "@ui5/webcomponents-base/dist/UI5Element.js";
import type { DefaultSlot } from "@ui5/webcomponents-base/dist/UI5Element.js";
import {
	customElement, slotStrict as slot, property, i18n,
} from "@ui5/webcomponents-base/dist/decorators.js";
import jsxRenderer from "@ui5/webcomponents-base/dist/renderer/JsxRenderer.js";
import TableCellBaseStyles from "./generated/themes/TableCellBase.css.js";
import type I18nBundle from "@ui5/webcomponents-base/dist/i18nBundle.js";
import type TableCellHorizontalAlign from "./types/TableCellHorizontalAlign.js";

/**
 * @class
 * A class to serve as a foundation for the `TableCell` and `TableHeaderCell` classes.
 * @constructor
 * @abstract
 * @extends UI5Element
 * @since 2.0.0
 * @public
 */
@customElement({
	renderer: jsxRenderer,
	styles: TableCellBaseStyles,
})
abstract class TableCellBase extends UI5Element {
	/**
	 * Defines the content of the component.
	 *
	 * @public
	 */
	@slot({ type: Node, "default": true })
	content!: DefaultSlot<Node>;

	/**
	 * Determines the horizontal alignment of table cells.
	 *
	 * @default undefined
	 * @public
	 */
	@property()
    horizontalAlign?: `${TableCellHorizontalAlign}`;

	@property({ type: Boolean })
	_popin = false;

	@property({ type: Boolean, noAttribute: true })
	_popinHidden = false;

	/**
	 * Defines whether the cell identifies its row for assistive technologies.
	 * Set this on both the column header and the corresponding cells in each row.
	 *
	 * When the table's `overflowMode` is `Scroll`,
	 * it stays visible while the table is scrolled horizontally on viewports at least 600px wide.
	 * A divider is shown at its inline end only while the table is scrolled away from the inline start.
	 * On smaller viewports, it scrolls with the other data columns.
	 *
	 * **Note:** Only the first data column can be a row header, excluding selection and status columns.
	 * Setting this property on cells in other columns has no effect.
	 *
	 * @default false
	 * @since 2.30.0
	 * @private
	 */
	@property({ type: Boolean })
	rowHeader = false;

	get ariaRole(): string {
		return "gridcell";
	}

	@i18n("@ui5/webcomponents")
	static i18nBundle: I18nBundle;

	onEnterDOM() {
		!this.role && this.setAttribute("role", this.ariaRole);
		this.toggleAttribute("ui5-table-cell-base", true);
	}

	getFocusDomRef() {
		return this;
	}

	isTableCellBase() {
		return true;
	}
}

export default TableCellBase;
