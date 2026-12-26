var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import UI5Element from "@ui5/webcomponents-base/dist/UI5Element.js";
import { customElement, property, i18n } from "@ui5/webcomponents-base/dist/decorators.js";
import { isInstanceOfTable, toggleAttribute } from "./TableUtils.js";
import jsxRenderer from "@ui5/webcomponents-base/dist/renderer/JsxRenderer.js";
import TableRowBaseCss from "./generated/themes/TableRowBase.css.js";
import query from "@ui5/webcomponents-base/dist/decorators/query.js";
/**
 * @class
 * A class to serve as a foundation for the `TableRow` and `TableHeaderRow` classes.
 * @constructor
 * @abstract
 * @extends UI5Element
 * @since 2.0.0
 * @public
 */
let TableRowBase = class TableRowBase extends UI5Element {
    constructor() {
        super(...arguments);
        this._invalidate = 0;
        this._rowActionCount = 0;
        this._renderNavigated = false;
        this._renderStatus = false;
        this._alternate = false;
        this._renderDummyCell = false;
    }
    isHeaderRow() {
        return false;
    }
    isGroupRow() {
        return false;
    }
    onEnterDOM() {
        !this.role && this.setAttribute("role", "row");
        this.toggleAttribute("ui5-table-row-base", true);
    }
    onBeforeRendering() {
        toggleAttribute(this, "aria-selected", this._isSelectable, `${this._isSelected}`);
        toggleAttribute(this, "_has-popin", this._hasPopin);
    }
    onAfterRendering() {
        this._handleCustomFocusOutline();
    }
    getFocusDomRef() {
        return this;
    }
    async focus(focusOptions) {
        this.setAttribute("tabindex", "-1");
        HTMLElement.prototype.focus.call(this, focusOptions);
        this._handleCustomFocusOutline();
        return Promise.resolve();
    }
    _handleCustomFocusOutline() {
        if (this._renderDummyCell && !this._hasPopin && document.activeElement === this) {
            const cells = [...this.shadowRoot.children].flatMap(element => {
                return element.localName === "slot" ? element.assignedElements() : [element];
            });
            const customOutlineAttribute = "data-ui5-custom-outline";
            cells.forEach(cell => cell.removeAttribute(customOutlineAttribute));
            const firstVisibleCell = cells.at(0);
            const lastVisibleCell = cells.at(-2);
            if (firstVisibleCell === lastVisibleCell) {
                firstVisibleCell?.setAttribute(customOutlineAttribute, "startend");
            }
            else {
                firstVisibleCell?.setAttribute(customOutlineAttribute, "start");
                lastVisibleCell?.setAttribute(customOutlineAttribute, "end");
            }
        }
    }
    get _table() {
        const element = this.parentElement;
        if (isInstanceOfTable(element)) {
            return element;
        }
        const slotParent = this.assignedSlot?.parentElement;
        return isInstanceOfTable(slotParent) ? slotParent : undefined;
    }
    get _tableId() {
        return this._table?._id;
    }
    get _status() {
        return this.status[0];
    }
    get _tableSelection() {
        return this._table?._getSelection();
    }
    get _isSelected() {
        return !!this._tableSelection?.isSelected(this);
    }
    get _isSelectable() {
        return !!this._tableSelection?.isSelectable();
    }
    get _isMultiSelect() {
        return !!this._tableSelection?.isMultiSelectable();
    }
    get _hasSelector() {
        return !!this._table?._isRowSelectorRequired;
    }
    get _visibleCells() {
        return this.cells.filter(c => !c._popin);
    }
    get _firstVisibleCell() {
        return this.cells.find(c => !c._popin);
    }
    get _popinCells() {
        return this.cells.filter(c => c._popin && !c._popinHidden);
    }
    get _hasPopin() {
        return (this._table?.rows.length ?? 0) > 0 && this.cells.some(c => c._popin && !c._popinHidden);
    }
    get _stickyCells() {
        const rowHeader = this._table?.overflowMode === "Scroll" && this.cells[0]?.rowHeader ? this.cells[0] : undefined;
        return [this._statusCell, this._selectionCell, rowHeader, this._actionsCell, this._navigatedCell].filter(Boolean);
    }
};
__decorate([
    property({ type: Number, noAttribute: true })
], TableRowBase.prototype, "_invalidate", void 0);
__decorate([
    property({ type: Number, noAttribute: true })
], TableRowBase.prototype, "_rowActionCount", void 0);
__decorate([
    property({ type: Boolean, noAttribute: true })
], TableRowBase.prototype, "_renderNavigated", void 0);
__decorate([
    property({ type: Boolean, noAttribute: true })
], TableRowBase.prototype, "_renderStatus", void 0);
__decorate([
    property({ type: Boolean, noAttribute: true })
], TableRowBase.prototype, "_alternate", void 0);
__decorate([
    property({ type: Boolean })
], TableRowBase.prototype, "_renderDummyCell", void 0);
__decorate([
    query("#selection-cell")
], TableRowBase.prototype, "_selectionCell", void 0);
__decorate([
    query("#actions-cell")
], TableRowBase.prototype, "_actionsCell", void 0);
__decorate([
    query("#navigated-cell")
], TableRowBase.prototype, "_navigatedCell", void 0);
__decorate([
    query("#status-cell")
], TableRowBase.prototype, "_statusCell", void 0);
__decorate([
    i18n("@ui5/webcomponents")
], TableRowBase, "i18nBundle", void 0);
TableRowBase = __decorate([
    customElement({
        renderer: jsxRenderer,
        styles: TableRowBaseCss,
    })
], TableRowBase);
export default TableRowBase;
//# sourceMappingURL=TableRowBase.js.map