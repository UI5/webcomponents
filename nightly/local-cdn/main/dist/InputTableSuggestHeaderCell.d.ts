import type { Slot } from "@ui5/webcomponents-base/dist/UI5Element.js";
import type SortOrder from "@ui5/webcomponents-base/dist/types/SortOrder.js";
import TableHeaderCell from "./TableHeaderCell.js";
import type TableHeaderCellActionBase from "./TableHeaderCellActionBase.js";
/**
 * @class
 *
 * ### Overview
 *
 * The `ui5-input-table-suggest-header-cell` component represents a column in the
 * `ui5-input-table-suggest-header-row`.
 *
 * ### ES6 Module Import
 *
 * `import "@ui5/webcomponents/dist/InputTableSuggestHeaderCell.js";`
 *
 * @constructor
 * @extends TableHeaderCell
 * @since 2.30.0
 * @public
 * @experimental
 */
declare class InputTableSuggestHeaderCell extends TableHeaderCell {
    /**
     * Defines the width of the column.
     *
     * By default, the column will grow and shrink according to the available space.
     *
     * @default undefined
     * @public
     */
    width?: string;
    /**
     * Defines the minimum width of the column.
     *
     * If the suggestion table moves columns into the popin, the column will move into the popin
     * once its minimum width no longer fits.
     *
     * @default undefined
     * @public
     */
    minWidth?: string;
    /** @private */
    importance: number;
    /** @private */
    popinText?: string;
    /** @private */
    sortIndicator: `${SortOrder}`;
    /** @private */
    popinHidden: boolean;
    /** @private */
    action: Slot<TableHeaderCellActionBase>;
    onEnterDOM(): void;
}
export default InputTableSuggestHeaderCell;
