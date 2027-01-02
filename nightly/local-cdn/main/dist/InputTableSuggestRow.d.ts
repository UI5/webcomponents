import type { Slot, DefaultSlot } from "@ui5/webcomponents-base/dist/UI5Element.js";
import TableRow from "./TableRow.js";
import type InputTableSuggestCell from "./InputTableSuggestCell.js";
import type TableRowActionBase from "./TableRowActionBase.js";
/**
 * @class
 *
 * ### Overview
 *
 * The `ui5-input-table-suggest-row` component represents a suggestion row in the `ui5-input-table-suggest`.
 * It is authored in the default slot of `ui5-input-table-suggest` and uses `ui5-input-table-suggest-cell`
 * children to define the cells of the row.
 *
 * ### ES6 Module Import
 *
 * `import "@ui5/webcomponents/dist/InputTableSuggestRow.js";`
 *
 * @constructor
 * @extends TableRow
 * @since 2.30.0
 * @public
 * @experimental
 */
declare class InputTableSuggestRow extends TableRow {
    /**
     * Defines the cells of the suggestion row.
     *
     * **Note:** Use `ui5-input-table-suggest-cell` for the intended design.
     *
     * @public
     */
    cells: DefaultSlot<InputTableSuggestCell>;
    /** @private */
    rowKey?: string;
    /** @private */
    position?: number;
    /** @private */
    interactive: boolean;
    /** @private */
    navigated: boolean;
    /** @private */
    movable: boolean;
    /** @private */
    actions: Slot<TableRowActionBase>;
    onEnterDOM(): void;
}
export default InputTableSuggestRow;
