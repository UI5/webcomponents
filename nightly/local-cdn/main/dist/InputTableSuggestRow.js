var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { customElement, slotStrict as slot, property } from "@ui5/webcomponents-base/dist/decorators.js";
import TableRow from "./TableRow.js";
import TableRowBase from "./TableRowBase.js";
import TableRowTemplate from "./TableRowTemplate.js";
import TableRowCss from "./generated/themes/TableRow.css.js";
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
let InputTableSuggestRow = class InputTableSuggestRow extends TableRow {
    onEnterDOM() {
        super.onEnterDOM();
        this.toggleAttribute("ui5-table-row", true);
        this.interactive = true;
    }
};
__decorate([
    slot({
        type: HTMLElement,
        "default": true,
        individualSlots: true,
        invalidateOnChildChange: {
            properties: ["merged", "_popin"],
            slots: false,
        },
    })
], InputTableSuggestRow.prototype, "cells", void 0);
__decorate([
    property()
], InputTableSuggestRow.prototype, "rowKey", void 0);
__decorate([
    property({ type: Number })
], InputTableSuggestRow.prototype, "position", void 0);
__decorate([
    property({ type: Boolean })
], InputTableSuggestRow.prototype, "interactive", void 0);
__decorate([
    property({ type: Boolean })
], InputTableSuggestRow.prototype, "navigated", void 0);
__decorate([
    property({ type: Boolean })
], InputTableSuggestRow.prototype, "movable", void 0);
__decorate([
    slot({
        type: HTMLElement,
        individualSlots: true,
    })
], InputTableSuggestRow.prototype, "actions", void 0);
InputTableSuggestRow = __decorate([
    customElement({
        tag: "ui5-input-table-suggest-row",
        styles: [TableRowBase.styles, TableRowCss],
        template: TableRowTemplate,
    })
], InputTableSuggestRow);
InputTableSuggestRow.define();
export default InputTableSuggestRow;
//# sourceMappingURL=InputTableSuggestRow.js.map