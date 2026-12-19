import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "@ui5/webcomponents-base/jsx-runtime";
import InputFieldTemplate from "./InputFieldTemplate.js";
import InputTableSuggestPopoverTemplate from "./InputTableSuggestPopoverTemplate.js";
export default function InputTableSuggestTemplate() {
    return InputFieldTemplate.call(this, {
        postContent: () => (_jsx(_Fragment, { children: this._effectiveShowSuggestions &&
                _jsxs(_Fragment, { children: [_jsx("span", { id: "suggestionsText", class: "ui5-hidden-text", children: this.suggestionsText }), _jsx("span", { id: "selectionText", class: "ui5-hidden-text", "aria-live": "polite", role: "status" }), _jsx("span", { id: "suggestionsCount", class: "ui5-hidden-text", "aria-live": "polite", children: this.availableSuggestionsCount })] }) })),
        popoverTemplate: () => InputTableSuggestPopoverTemplate.call(this),
    });
}
//# sourceMappingURL=InputTableSuggestTemplate.js.map