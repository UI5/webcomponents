var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { customElement, slotStrict as slot, property } from "@ui5/webcomponents-base/dist/decorators.js";
import { isEnter, isEnterAlt } from "@ui5/webcomponents-base/dist/Keys.js";
import getActiveElement from "@ui5/webcomponents-base/dist/util/getActiveElement.js";
import query from "@ui5/webcomponents-base/dist/decorators/query.js";
import { toggleAttribute, isFocusedElementInside } from "./TableUtils.js";
import TableRowTemplate from "./TableRowTemplate.js";
import TableRowBase from "./TableRowBase.js";
import TableRowCss from "./generated/themes/TableRow.css.js";
import { TABLE_ROW_MULTIPLE_ACTIONS, TABLE_ROW_SINGLE_ACTION, TABLE_ROW_OVERFLOW_BUTTON, } from "./generated/i18n/i18n-defaults.js";
/**
 * @class
 *
 * ### Overview
 *
 * The `ui5-table-row` component represents a row in the `ui5-table`.
 *
 * ### ES6 Module Import
 *
 * `import "@ui5/webcomponents/dist/TableRow.js";`
 *
 * @constructor
 * @extends TableRowBase
 * @since 2.0.0
 * @public
 */
let TableRow = class TableRow extends TableRowBase {
    constructor() {
        super(...arguments);
        /**
         * Defines the interactive state of the row.
         *
         * @default false
         * @public
         */
        this.interactive = false;
        /**
         * Defines the navigated state of the row.
         *
         * @default false
         * @public
         */
        this.navigated = false;
        /**
         * Defines whether the row is movable.
         *
         * @default false
         * @since 2.6.0
         * @public
         */
        this.movable = false;
    }
    onBeforeRendering() {
        super.onBeforeRendering();
        this.ariaRowIndex = (this.role === "row") ? `${this._rowIndex + 2}` : null;
        toggleAttribute(this, "draggable", this.movable, "true");
        toggleAttribute(this, "_interactive", this._isInteractive);
        toggleAttribute(this, "_alternate", this._alternate);
    }
    async _onpointerdown(e) {
        if (e.button !== 0 || !this._isInteractive) {
            return;
        }
        if (!await isFocusedElementInside(this, e)) {
            this._setActive("pointerup");
        }
    }
    _onkeydown(e, eventOrigin) {
        if (eventOrigin === this && this._isInteractive && isEnter(e)) {
            this._setActive("keyup");
            this._onclick();
        }
        else if ((eventOrigin === this || eventOrigin.hasAttribute("ui5-table-cell-base")) && isEnterAlt(e)) {
            const navigationAction = this._navigationAction;
            if (navigationAction?._isInteractive) {
                navigationAction._fireClickEvent();
                e.preventDefault();
            }
        }
    }
    _onclick() {
        if (this === getActiveElement() && !(this._isSelectable && !this._hasSelector) && (this.interactive || this._isNavigable)) {
            this._table?._onRowClick(this);
        }
    }
    _setActive(deactivationEvent) {
        this.toggleAttribute("_active", true);
        document.addEventListener(deactivationEvent, () => {
            this.removeAttribute("_active");
        }, { once: true });
    }
    _onOverflowButtonClick(e) {
        const ctor = this.actions[0].constructor;
        ctor.showMenu(this._overflowActions, e.target);
        e.stopPropagation();
    }
    get _isInteractive() {
        return this.interactive || (this._isSelectable && !this._hasSelector) || this._isNavigable;
    }
    get _navigationAction() {
        return this.actions.find(action => {
            return action.hasAttribute("ui5-table-row-action-navigation") && !action.invisible;
        });
    }
    get _isNavigable() {
        const action = this._navigationAction;
        return !!action && !action._isInteractive;
    }
    get _rowIndex() {
        if (this.position !== undefined) {
            return this.position;
        }
        if (this._table) {
            return this._table.rows.indexOf(this);
        }
        return -1;
    }
    get _hasOverflowActions() {
        let renderableActionsCount = 0;
        return this.actions.some(action => {
            if (action.isFixedAction() || !action.invisible) {
                renderableActionsCount++;
            }
            return renderableActionsCount > this._rowActionCount;
        });
    }
    get _overflowButtonTooltip() {
        return TableRowBase.i18nBundle.getText(TABLE_ROW_OVERFLOW_BUTTON);
    }
    get _overflowButtonComponent() {
        return this.actions.at(0)?.overflowButtonComponent;
    }
    get _overflowButtonIcon() {
        return this.actions.at(0)?.overflowButtonIcon;
    }
    get _flexibleActions() {
        const flexibleActions = this.actions.filter(action => !action.isFixedAction());
        const fixedActionsCount = this.actions.length - flexibleActions.length;
        let maxFlexibleActionsCount = this._rowActionCount - fixedActionsCount;
        if (maxFlexibleActionsCount < 1) {
            return []; // fixed actions occupy all the available space
        }
        if (flexibleActions.length <= maxFlexibleActionsCount) {
            return flexibleActions; // all actions fit the available space
        }
        const visibleFlexibleActions = flexibleActions.filter(action => !action.invisible);
        if (visibleFlexibleActions.length > maxFlexibleActionsCount) {
            maxFlexibleActionsCount--; // preserve space for the overflow button
        }
        return visibleFlexibleActions.slice(0, maxFlexibleActionsCount);
    }
    get _fixedActions() {
        let maxFixedActionsCount = this._rowActionCount;
        if (this._hasOverflowActions) {
            maxFixedActionsCount--;
        }
        const fixedActions = this.actions.filter(action => action.isFixedAction());
        return fixedActions.slice(0, maxFixedActionsCount);
    }
    get _overflowActions() {
        const fixedActions = this._fixedActions;
        const flexibleActions = this._flexibleActions;
        const overflowActions = [];
        this.actions.forEach(action => {
            if (!action.invisible && !fixedActions.includes(action) && !flexibleActions.includes(action)) {
                overflowActions.push(action);
            }
        });
        return overflowActions;
    }
    get _availableActionsCount() {
        if (this._rowActionCount < 1) {
            return 0;
        }
        return [...this._flexibleActions, ...this._fixedActions].filter(action => {
            return !action.invisible && action._isInteractive && !action._isDisabled;
        }).length + (this._hasOverflowActions ? 1 : 0);
    }
    get _actionCellAccText() {
        const availableActionsCount = this._availableActionsCount;
        if (availableActionsCount > 0) {
            const bundleKey = availableActionsCount === 1 ? TABLE_ROW_SINGLE_ACTION : TABLE_ROW_MULTIPLE_ACTIONS;
            return TableRowBase.i18nBundle.getText(bundleKey, availableActionsCount);
        }
    }
};
__decorate([
    slot({
        type: HTMLElement,
        "default": true,
        individualSlots: true,
        invalidateOnChildChange: {
            properties: ["merged", "_popin", "_popinHidden", "rowHeader"],
            slots: false,
        },
    })
], TableRow.prototype, "cells", void 0);
__decorate([
    slot({
        type: HTMLElement,
        individualSlots: true,
        invalidateOnChildChange: {
            properties: ["disabled"],
            slots: false,
        },
    })
], TableRow.prototype, "actions", void 0);
__decorate([
    slot({ type: HTMLElement })
], TableRow.prototype, "status", void 0);
__decorate([
    property()
], TableRow.prototype, "rowKey", void 0);
__decorate([
    property({ type: Number })
], TableRow.prototype, "position", void 0);
__decorate([
    property({ type: Boolean })
], TableRow.prototype, "interactive", void 0);
__decorate([
    property({ type: Boolean })
], TableRow.prototype, "navigated", void 0);
__decorate([
    property({ type: Boolean })
], TableRow.prototype, "movable", void 0);
__decorate([
    query("#popin-cell")
], TableRow.prototype, "_popinCell", void 0);
TableRow = __decorate([
    customElement({
        tag: "ui5-table-row",
        styles: [TableRowBase.styles, TableRowCss],
        template: TableRowTemplate,
    })
], TableRow);
TableRow.define();
export default TableRow;
//# sourceMappingURL=TableRow.js.map