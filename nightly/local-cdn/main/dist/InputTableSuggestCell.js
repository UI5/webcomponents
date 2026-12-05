var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { customElement, property } from "@ui5/webcomponents-base/dist/decorators.js";
import TableCell from "./TableCell.js";
import TableCellBase from "./TableCellBase.js";
import TableCellTemplate from "./TableCellTemplate.js";
import TableCellStyles from "./generated/themes/TableCell.css.js";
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
let InputTableSuggestCell = class InputTableSuggestCell extends TableCell {
    onEnterDOM() {
        super.onEnterDOM();
        this.toggleAttribute("ui5-table-cell", true);
    }
};
__decorate([
    property({ type: Boolean })
], InputTableSuggestCell.prototype, "merged", void 0);
InputTableSuggestCell = __decorate([
    customElement({
        tag: "ui5-input-table-suggest-cell",
        styles: [TableCellBase.styles, TableCellStyles],
        template: TableCellTemplate,
    })
], InputTableSuggestCell);
InputTableSuggestCell.define();
export default InputTableSuggestCell;
//# sourceMappingURL=InputTableSuggestCell.js.map