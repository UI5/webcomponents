var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { customElement, slotStrict as slot, property } from "@ui5/webcomponents-base/dist/decorators.js";
import TableHeaderRow from "./TableHeaderRow.js";
import TableRowBase from "./TableRowBase.js";
import TableHeaderRowTemplate from "./TableHeaderRowTemplate.js";
import TableHeaderRowStyles from "./generated/themes/TableHeaderRow.css.js";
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
let InputTableSuggestHeaderRow = class InputTableSuggestHeaderRow extends TableHeaderRow {
    onEnterDOM() {
        super.onEnterDOM();
        this.toggleAttribute("ui5-table-header-row", true);
        this.sticky = true;
    }
};
__decorate([
    slot({
        type: HTMLElement,
        "default": true,
        invalidateOnChildChange: {
            properties: ["width", "_popin", "horizontalAlign"],
            slots: false,
        },
        individualSlots: true,
    })
], InputTableSuggestHeaderRow.prototype, "cells", void 0);
__decorate([
    property({ type: Boolean })
], InputTableSuggestHeaderRow.prototype, "sticky", void 0);
InputTableSuggestHeaderRow = __decorate([
    customElement({
        tag: "ui5-input-table-suggest-header-row",
        styles: [TableRowBase.styles, TableHeaderRowStyles],
        template: TableHeaderRowTemplate,
    })
], InputTableSuggestHeaderRow);
InputTableSuggestHeaderRow.define();
export default InputTableSuggestHeaderRow;
//# sourceMappingURL=InputTableSuggestHeaderRow.js.map