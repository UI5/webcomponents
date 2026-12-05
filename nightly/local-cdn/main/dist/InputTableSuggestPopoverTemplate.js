import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "@ui5/webcomponents-base/jsx-runtime";
import Icon from "./Icon.js";
import { ValueStatePopover, valueStateMessageInputIcon } from "./InputFieldTemplate.js";
import ResponsivePopover from "./ResponsivePopover.js";
import Button from "./Button.js";
import Title from "./Title.js";
import Input from "./Input.js";
import Table from "./Table.js";
export default function InputTableSuggestPopoverTemplate() {
    return (_jsxs(_Fragment, { children: [this._useTableSuggestions &&
                _jsxs(ResponsivePopover, { class: "ui5-suggestions-popover", id: this._suggestionsPopoverId, hideArrow: true, preventFocusRestore: true, preventInitialFocus: true, placement: "Bottom", horizontalAlign: "Start", tabindex: -1, style: this.styles.suggestionsPopover, onOpen: this._afterOpenPicker, onClose: this._afterClosePicker, open: this._open, opener: this, accessibleName: this._popupLabel, children: [this._isPhone &&
                            _jsxs("div", { slot: "header", class: "ui5-responsive-popover-header", children: [_jsx("div", { class: "row", children: _jsx(Title, { level: "H1", wrappingType: "None", class: "ui5-responsive-popover-header-text", children: this._headerTitleText }) }), _jsx("div", { class: "row", children: _jsx("div", { class: "input-root-phone native-input-wrapper", children: _jsx(Input, { class: "ui5-input-inner-phone", type: this.inputType, value: this.value, showClearIcon: this.showClearIcon, placeholder: this.placeholder, onInput: this._handleInput }) }) }), this.hasValueStateMessage &&
                                        _jsx("div", { class: this.classes.popoverValueState, style: this.styles.suggestionPopoverHeader, children: valueStateMessage.call(this, this._open) })] }), !this._isPhone && this.hasValueStateMessage &&
                            _jsx("div", { slot: "header", class: {
                                    "ui5-responsive-popover-header": true,
                                    ...this.classes.popoverValueState,
                                }, style: this.styles.suggestionPopoverHeader, children: valueStateMessage.call(this, this._open) }), tabularSuggestionsList.call(this), this._isPhone &&
                            _jsxs("div", { slot: "footer", class: "ui5-responsive-popover-footer", children: [_jsx(Button, { design: "Emphasized", onClick: this._confirmMobileValue, children: this._suggestionsOkButtonText }), _jsx(Button, { class: "ui5-responsive-popover-close-btn", design: "Transparent", onClick: this._cancelMobileValue, children: this._suggestionsCancelButtonText })] })] }), ValueStatePopover.call(this)] }));
}
function valueStateMessage(open) {
    const iconName = valueStateMessageInputIcon.call(this);
    return (_jsxs(_Fragment, { children: [_jsx(Icon, { class: "ui5-input-value-state-message-icon", name: iconName }), open && (this.shouldDisplayDefaultValueStateMessage ? this.valueStateText : _jsx("slot", { name: "valueStateMessage" }))] }));
}
function tabularSuggestionsList() {
    return (_jsx("div", { class: {
            "ui5-input-table-suggest-wrapper": true,
            "ui5-input-table-suggest-wrapper--phone": this._isPhone,
        }, onClick: this._onTableRowClick, onMouseDown: this._onTableRowMouseDown, onScroll: this._onTableScroll, children: _jsxs(Table, { class: "ui5-input-table-suggest-table", overflowMode: this._overflowMode, accessibleName: this._popupLabel, children: [_jsx("slot", { name: "headerRow", slot: "headerRow" }), _jsx("slot", {})] }) }));
}
//# sourceMappingURL=InputTableSuggestPopoverTemplate.js.map