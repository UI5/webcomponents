var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var ShellBarBranding_1;
import UI5Element from "@ui5/webcomponents-base/dist/UI5Element.js";
import property from "@ui5/webcomponents-base/dist/decorators/property.js";
import slot from "@ui5/webcomponents-base/dist/decorators/slot-strict.js";
import customElement from "@ui5/webcomponents-base/dist/decorators/customElement.js";
import jsxRenderer from "@ui5/webcomponents-base/dist/renderer/JsxRenderer.js";
import i18n from "@ui5/webcomponents-base/dist/decorators/i18n.js";
import { isSpace, isEnter, } from "@ui5/webcomponents-base/dist/Keys.js";
import event from "@ui5/webcomponents-base/dist/decorators/event-strict.js";
// Template
import ShellBarBrandingTemplate from "./ShellBarBrandingTemplate.js";
// Styles
import shellBarBrandingCss from "./generated/themes/ShellBarBranding.css.js";
import { SHELLBAR_HOME, } from "./generated/i18n/i18n-defaults.js";
/**
 * @class
 *
 * ### Overview
 * The `ui5-shellbar-branding` component is intended to be placed inside the branding slot of the
 * `ui5-shellbar` component. Its content has higher priority than the `primaryTitle` property
 * and the `logo` slot of `ui5-shellbar`.
 *
 * @constructor
 * @extends UI5Element
 * @since 2.12.0
 * @public
 * @experimental
 */
let ShellBarBranding = ShellBarBranding_1 = class ShellBarBranding extends UI5Element {
    /**
     * Returns `true` when the branding has neither an assigned logo nor title text,
     * so it should render nothing instead of an empty.
     * @private
     */
    get isEmpty() {
        return this.logo.length === 0 && !this.titleText;
    }
    get parsedRef() {
        return (this.href && this.href.length > 0) ? this.href : undefined;
    }
    get _role() {
        return this.href && this.href.length > 0 ? "link" : "button";
    }
    /**
     * Returns the trimmed text of the default (title) slot only — ignores the logo slot.
     * @private
     */
    get titleText() {
        const defaultSlot = this.shadowRoot?.querySelector("slot:not([name])");
        return defaultSlot?.assignedNodes({ flatten: true })
            .find(n => n.nodeType === Node.TEXT_NODE && n.textContent?.trim())
            ?.textContent.trim();
    }
    get accessibleNameText() {
        if (this.accessibleName) {
            return this.accessibleName;
        }
        return this.titleText || ShellBarBranding_1.i18nBundle.getText(SHELLBAR_HOME);
    }
    _fireClick() {
        this.fireDecoratorEvent("click");
    }
    onBeforeRendering() {
        this.toggleAttribute("_empty", this.isEmpty);
    }
    _activate(e) {
        e.stopPropagation();
        this._fireClick();
    }
    _getAnchor() {
        return this.shadowRoot?.querySelector("a");
    }
    _onclick(e) {
        this._activate(e);
    }
    _onkeydown(e) {
        if (isEnter(e) && !this.href) {
            e.preventDefault();
            this._getAnchor()?.click();
        }
        else if (isSpace(e)) {
            e.preventDefault();
        }
    }
    _onkeyup(e) {
        if (!isSpace(e)) {
            return;
        }
        this._getAnchor()?.click();
    }
};
__decorate([
    property()
], ShellBarBranding.prototype, "href", void 0);
__decorate([
    property()
], ShellBarBranding.prototype, "target", void 0);
__decorate([
    property()
], ShellBarBranding.prototype, "accessibleName", void 0);
__decorate([
    slot({ type: HTMLElement, "default": true })
], ShellBarBranding.prototype, "content", void 0);
__decorate([
    slot({ type: HTMLElement })
], ShellBarBranding.prototype, "logo", void 0);
__decorate([
    i18n("@ui5/webcomponents-fiori")
], ShellBarBranding, "i18nBundle", void 0);
ShellBarBranding = ShellBarBranding_1 = __decorate([
    customElement({
        tag: "ui5-shellbar-branding",
        languageAware: true,
        renderer: jsxRenderer,
        template: ShellBarBrandingTemplate,
        styles: shellBarBrandingCss,
    })
    /**
     * Fired, when the logo is activated.
     * @public
     */
    ,
    event("click", {
        bubbles: true,
    })
], ShellBarBranding);
ShellBarBranding.define();
export default ShellBarBranding;
//# sourceMappingURL=ShellBarBranding.js.map