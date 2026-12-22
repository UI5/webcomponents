import { customElement, property } from "@ui5/webcomponents-base/dist/decorators.js";
import UI5Element from "@ui5/webcomponents-base/dist/UI5Element.js";
import type RowStatusDesign from "./types/RowStatusDesign.js";

/**
 * @class
 *
 * ### Overview
 *
 * The `ui5-table-header-row-status` component configures the status column of a `ui5-table`.
 * Placed in the `status` slot of the `ui5-table-header-row`, its presence reserves the status
 * column so that the `ui5-table-row-status` of the data rows can be rendered.
 * Set `design` to `Extended` to display row statuses with a colored background and an icon.
 *
 * ### ES6 Module Import
 *
 * `import "@ui5/webcomponents/dist/TableHeaderRowStatus.js";`
 *
 * @constructor
 * @extends UI5Element
 * @since 2.30.0
 * @public
 */
@customElement({
	tag: "ui5-table-header-row-status",
})
class TableHeaderRowStatus extends UI5Element {
	/**
	 * Defines the rendering design of all row status indicators of the table.
	 * `Simple` displays a status bar. `Extended` adds a colored background and an icon;
	 * the icon is derived from the row status `value` or supplied through its `icon` property.
	 *
	 * @default "Simple"
	 * @since 2.30.0
	 * @public
	 */
	@property()
	design: `${RowStatusDesign}` = "Simple";

	/**
	 * Returns the width of the status column for the current design.
	 *
	 * @private
	 */
	get _width() {
		return this.design === "Extended"
			? "var(--_ui5_table_status_cell_extended_width)"
			: "var(--_ui5_table_status_cell_width)";
	}
}

TableHeaderRowStatus.define();

export default TableHeaderRowStatus;
