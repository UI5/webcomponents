import type { DefaultSlot } from "@ui5/webcomponents-base/dist/UI5Element.js";
import TableHeaderRow from "./TableHeaderRow.js";
import type InputTableSuggestHeaderCell from "./InputTableSuggestHeaderCell.js";
/**
 * @class
 *
 * ### Overview
 *
 * The `ui5-input-table-suggest-header-row` component represents the header row in the `ui5-input-table-suggest`.
 * It is authored in the `headerRow` slot of `ui5-input-table-suggest` and uses
 * `ui5-input-table-suggest-header-cell` children to define the columns.
 *
 * ### ES6 Module Import
 *
 * `import "@ui5/webcomponents/dist/InputTableSuggestHeaderRow.js";`
 *
 * @constructor
 * @extends TableHeaderRow
 * @since 2.30.0
 * @public
 * @experimental
 */
declare class InputTableSuggestHeaderRow extends TableHeaderRow {
    /**
     * Defines the columns of the suggestion table.
     *
     * **Note:** Use `ui5-input-table-suggest-header-cell` for the intended design.
     *
     * @public
     */
    cells: DefaultSlot<InputTableSuggestHeaderCell>;
    /** @private */
    sticky: boolean;
    onEnterDOM(): void;
}
export default InputTableSuggestHeaderRow;
