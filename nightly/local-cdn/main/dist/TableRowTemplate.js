import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "@ui5/webcomponents-base/jsx-runtime";
import TableCell from "./TableCell.js";
export default function TableRowTemplate(ariaColIndex = 1) {
    const OverflowButton = this._overflowButtonComponent;
    return (_jsxs(_Fragment, { children: [this._renderStatus &&
                _jsx(TableCell, { id: "status-cell", "data-excluded-from-navigation": true, "aria-hidden": true, role: "none", children: this._status && _jsx("slot", { name: "status" }) }), this._hasSelector &&
                _jsx(TableCell, { id: "selection-cell", "aria-selected": this._isSelected, "aria-colindex": ariaColIndex++, "data-border-merged": this._firstVisibleCell?.merged ? "" : null, "data-ui5-table-selection-cell": true, "data-ui5-acc-text": "", children: this._tableSelection.renderRowSelectionCell(this) }), this.cells.flatMap(cell => {
                if (cell._popin) {
                    cell.role = null;
                    cell.ariaColIndex = null;
                    return [];
                }
                const role = cell.ariaRole;
                if (!cell.role || cell.role === "gridcell" || cell.role === "rowheader") {
                    cell.role = role;
                }
                cell.ariaColIndex = (cell.role === role) ? `${ariaColIndex++}` : null;
                return [_jsx("slot", { name: cell._individualSlot })];
            }), this._renderDummyCell && this._hasPopin &&
                _jsx(TableCell, { id: "dummy-cell", role: "none", "aria-hidden": true, "data-border-merged": "", "data-excluded-from-navigation": "" }), this._rowActionCount > 0 &&
                _jsxs(TableCell, { id: "actions-cell", "aria-colindex": ariaColIndex++, "data-ui5-acc-text": this._actionCellAccText, children: [this._flexibleActions.map(action => (_jsx("slot", { name: action._individualSlot }))), this._hasOverflowActions && OverflowButton &&
                            _jsx(OverflowButton, { id: "overflow", icon: this._overflowButtonIcon, design: "Transparent", tooltip: this._overflowButtonTooltip, onClick: this._onOverflowButtonClick }), this._fixedActions.map(action => (_jsx("slot", { name: action._individualSlot })))] }), this._renderNavigated &&
                _jsx(TableCell, { id: "navigated-cell", "data-excluded-from-navigation": true, "aria-hidden": true, role: "none", children: this.navigated && _jsx("div", { id: "navigated" }) }), this._renderDummyCell && !this._hasPopin &&
                _jsx(TableCell, { id: "dummy-cell", role: "none", "aria-hidden": true, "data-border-merged": "", "data-excluded-from-navigation": "nofocus" }), this._hasPopin &&
                _jsx(TableCell, { id: "popin-cell", "data-ui5-table-popin-cell": true, "aria-colindex": ariaColIndex++, children: this._popinCells.map(cell => (_jsx("slot", { name: cell._individualSlot }))) })] }));
}
//# sourceMappingURL=TableRowTemplate.js.map