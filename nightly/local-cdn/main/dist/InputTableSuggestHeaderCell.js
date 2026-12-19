var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { customElement, property, slotStrict as slot } from "@ui5/webcomponents-base/dist/decorators.js";
import TableHeaderCell from "./TableHeaderCell.js";
import TableCellBase from "./TableCellBase.js";
import TableHeaderCellTemplate from "./TableHeaderCellTemplate.js";
import TableHeaderCellStyles from "./generated/themes/TableHeaderCell.css.js";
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
let InputTableSuggestHeaderCell = class InputTableSuggestHeaderCell extends TableHeaderCell {
    onEnterDOM() {
        super.onEnterDOM();
        this.toggleAttribute("ui5-table-header-cell", true);
    }
};
__decorate([
    property()
], InputTableSuggestHeaderCell.prototype, "width", void 0);
__decorate([
    property()
], InputTableSuggestHeaderCell.prototype, "minWidth", void 0);
__decorate([
    property({ type: Number })
], InputTableSuggestHeaderCell.prototype, "importance", void 0);
__decorate([
    property()
], InputTableSuggestHeaderCell.prototype, "popinText", void 0);
__decorate([
    property()
], InputTableSuggestHeaderCell.prototype, "sortIndicator", void 0);
__decorate([
    property({ type: Boolean })
], InputTableSuggestHeaderCell.prototype, "popinHidden", void 0);
__decorate([
    slot()
], InputTableSuggestHeaderCell.prototype, "action", void 0);
InputTableSuggestHeaderCell = __decorate([
    customElement({
        tag: "ui5-input-table-suggest-header-cell",
        styles: [TableCellBase.styles, TableHeaderCellStyles],
        template: TableHeaderCellTemplate,
    })
], InputTableSuggestHeaderCell);
InputTableSuggestHeaderCell.define();
export default InputTableSuggestHeaderCell;
//# sourceMappingURL=InputTableSuggestHeaderCell.js.map