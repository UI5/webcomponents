import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "@ui5/webcomponents-base/jsx-runtime";
import InputFieldTemplate from "./InputFieldTemplate.js";
import InputPopoverTemplate from "./InputPopoverTemplate.js";
export default function InputTemplate(hooks) {
    const suggestionsList = hooks?.suggestionsList;
    const mobileHeader = hooks?.mobileHeader;
    const preContent = hooks?.preContent;
    const postContent = hooks?.postContent;
    const popoverTemplate = hooks?.popoverTemplate;
    return InputFieldTemplate.call(this, {
        preContent,
        postContent: () => (_jsxs(_Fragment, { children: [postContent?.call(this), this._effectiveShowSuggestions &&
                    _jsxs(_Fragment, { children: [_jsx("span", { id: "suggestionsText", class: "ui5-hidden-text", children: this.suggestionsText }), _jsx("span", { id: "selectionText", class: "ui5-hidden-text", "aria-live": "polite", role: "status" }), _jsx("span", { id: "suggestionsCount", class: "ui5-hidden-text", "aria-live": "polite", children: this.availableSuggestionsCount })] })] })),
        popoverTemplate: popoverTemplate || (() => InputPopoverTemplate.call(this, { suggestionsList, mobileHeader })),
    });
}
//# sourceMappingURL=InputTemplate.js.map