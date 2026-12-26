import TableCell from "./TableCell.js";
/**
 * @class
 *
 * ### Overview
 *
 * The `ui5-input-table-suggest-cell` component represents a cell in a `ui5-input-table-suggest-row`.
 *
 * ### ES6 Module Import
 *
 * `import "@ui5/webcomponents/dist/InputTableSuggestCell.js";`
 *
 * @constructor
 * @extends TableCell
 * @since 2.30.0
 * @public
 * @experimental
 */
declare class InputTableSuggestCell extends TableCell {
    /** @private */
    merged: boolean;
    onEnterDOM(): void;
}
export default InputTableSuggestCell;
