var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var InputField_1;
import UI5Element from "@ui5/webcomponents-base/dist/UI5Element.js";
import property from "@ui5/webcomponents-base/dist/decorators/property.js";
import customElement from "@ui5/webcomponents-base/dist/decorators/customElement.js";
import slot from "@ui5/webcomponents-base/dist/decorators/slot-strict.js";
import event from "@ui5/webcomponents-base/dist/decorators/event-strict.js";
import jsxRenderer from "@ui5/webcomponents-base/dist/renderer/JsxRenderer.js";
import ResizeHandler from "@ui5/webcomponents-base/dist/delegate/ResizeHandler.js";
import { isPhone, isMac, } from "@ui5/webcomponents-base/dist/Device.js";
import ValueState from "@ui5/webcomponents-base/dist/types/ValueState.js";
import { isEnter, isEscape, isCtrlAltF8, } from "@ui5/webcomponents-base/dist/Keys.js";
import { attachListeners } from "@ui5/webcomponents-base/dist/util/valueStateNavigation.js";
import i18n from "@ui5/webcomponents-base/dist/decorators/i18n.js";
import { submitForm } from "@ui5/webcomponents-base/dist/features/InputElementsFormSupport.js";
import { getAssociatedLabelForTexts, getAllAccessibleNameRefTexts, registerUI5Element, deregisterUI5Element, getEffectiveAriaDescriptionText, getAllAccessibleDescriptionRefTexts, } from "@ui5/webcomponents-base/dist/util/AccessibilityTextsHelper.js";
import { getCaretPosition, setCaretPosition } from "@ui5/webcomponents-base/dist/util/Caret.js";
import getActiveElement from "@ui5/webcomponents-base/dist/util/getActiveElement.js";
import arraysAreEqual from "@ui5/webcomponents-base/dist/util/arraysAreEqual.js";
import InputType from "./types/InputType.js";
import InputFieldTemplate from "./InputFieldTemplate.js";
import { VALUE_STATE_SUCCESS, VALUE_STATE_INFORMATION, VALUE_STATE_ERROR, VALUE_STATE_WARNING, VALUE_STATE_TYPE_SUCCESS, VALUE_STATE_TYPE_INFORMATION, VALUE_STATE_TYPE_ERROR, VALUE_STATE_TYPE_WARNING, VALUE_STATE_LINK, VALUE_STATE_LINKS, VALUE_STATE_LINK_MAC, VALUE_STATE_LINKS_MAC, INPUT_CLEAR_ICON_ACC_NAME, } from "./generated/i18n/i18n-defaults.js";
import inputFieldStyles from "./generated/themes/InputField.css.js";
import ResponsivePopoverCommonCss from "./generated/themes/ResponsivePopoverCommon.css.js";
import ValueStateMessageCss from "./generated/themes/ValueStateMessage.css.js";
var INPUT_EVENTS;
(function (INPUT_EVENTS) {
    INPUT_EVENTS["CHANGE"] = "change";
    INPUT_EVENTS["INPUT"] = "input";
})(INPUT_EVENTS || (INPUT_EVENTS = {}));
var INPUT_ACTIONS;
(function (INPUT_ACTIONS) {
    INPUT_ACTIONS["ACTION_ENTER"] = "enter";
    INPUT_ACTIONS["ACTION_USER_INPUT"] = "input";
})(INPUT_ACTIONS || (INPUT_ACTIONS = {}));
/**
 * @class
 * ### Overview
 *
 * The `InputField` is a private base class for input components that provides basic input functionality
 * without any suggestion-related features. It handles value state, icons, form integration, and accessibility.
 *
 * **Note:** This is an internal base class and should not be used directly.
 * Use `ui5-input` or `ui5-input-table-suggest` instead.
 *
 * @constructor
 * @extends UI5Element
 * @private
 */
let InputField = InputField_1 = class InputField extends UI5Element {
    get _handleLinkNavigation() {
        return this._handleLinkNavigationValue;
    }
    set _handleLinkNavigation(value) {
        this._handleLinkNavigationValue = value;
        this.toggleAttribute("_handle-link-navigation", value);
    }
    constructor() {
        super();
        /**
         * Defines whether the component is in disabled state.
         *
         * **Note:** A disabled component is completely noninteractive.
         * @default false
         * @public
         */
        this.disabled = false;
        /**
         * Defines whether the component is read-only.
         *
         * **Note:** A read-only component is not editable,
         * but still provides visual feedback upon user interaction.
         * @default false
         * @public
         */
        this.readonly = false;
        /**
         * Defines whether the component is required.
         * @default false
         * @public
         * @since 1.0.0
         */
        this.required = false;
        /**
         * Defines the HTML type of the component.
         *
         * **Note:**
         *
         * - The particular effect of this property differs depending on the browser
         * and the current language settings, especially for type `Number`.
         * - The property is mainly intended for touch devices
         * that use different soft keyboard layouts depending on the given input type.
         * @default "Text"
         * @public
         */
        this.type = "Text";
        /**
         * Defines the value of the component.
         *
         * **Note:** The property is updated upon typing.
         * @default ""
         * @formEvents change input
         * @formProperty
         * @public
         */
        this.value = "";
        /**
         * Defines the value state of the component.
         * @default "None"
         * @public
         */
        this.valueState = "None";
        /**
         * Defines whether the clear icon of the input will be shown.
         * @default false
         * @public
         * @since 1.2.0
         */
        this.showClearIcon = false;
        /**
         * Defines whether the clear icon is visible.
         * @default false
         * @private
         * @since 1.2.0
         */
        this._effectiveShowClearIcon = false;
        /**
         * @private
         */
        this.focused = false;
        this.valueStateOpen = false;
        this._inputAccInfo = {};
        this._nativeInputAttributes = {};
        this._inputIconFocused = false;
        /**
         * @private
         */
        this._linksListenersArray = [];
        /**
         * Indicates whether IME composition is currently active
         * @default false
         * @private
         */
        this._isComposing = false;
        /**
         * Indicates whether link navigation is being handled.
         *
         * Backed by a plain field (not a reactive `@property`) so toggling it does not
         * schedule a re-render — a re-render here would disrupt the synchronous suggestion
         * focus handling in `navigateToItem`. The setter mirrors the value to the
         * `_handle-link-navigation` host attribute, which the styles use to suppress the
         * input's focused appearance while a value-state link holds the focus.
         * @default false
         * @private
         * @since 2.11.0
         */
        this._handleLinkNavigationValue = false;
        // tracks the value between focus in and focus out to detect that change event should be fired.
        this.previousValue = "";
        // Indicates, if the component is rendering for first time.
        this.firstRendering = true;
        // The last value confirmed by the user with "ENTER"
        this.lastConfirmedValue = "";
        // Indicates, if the user is typing. Gets reset once popup is closed
        this.isTyping = false;
        this._handleResizeBound = this._handleResize.bind(this);
        this._focusedAfterClear = false;
        this._valueStateLinks = [];
    }
    get formValidityMessage() {
        return this.nativeInput?.validationMessage;
    }
    get formValidity() {
        return {
            valueMissing: this.nativeInput?.validity.valueMissing,
            typeMismatch: this.required && this.nativeInput?.validity.typeMismatch,
            patternMismatch: this.nativeInput?.validity.patternMismatch,
        };
    }
    async formElementAnchor() {
        return this.getFocusDomRefAsync();
    }
    get formFormattedValue() {
        return this.value;
    }
    onEnterDOM() {
        ResizeHandler.register(this, this._handleResizeBound);
        registerUI5Element(this, this._updateAssociatedLabelsTexts.bind(this));
        this._enableComposition();
    }
    onExitDOM() {
        ResizeHandler.deregister(this, this._handleResizeBound);
        deregisterUI5Element(this);
        this._removeLinksEventListeners();
        this._composition?.removeEventListeners();
    }
    onBeforeRendering() {
        this._effectiveShowClearIcon = (this.showClearIcon && !!this.value && !this.readonly && !this.disabled);
        this.style.setProperty("--_ui5-input-icons-count", `${this.iconsCount}`);
        // Sync value state to slotted input icons
        this.icon.forEach((iconElement) => {
            if (iconElement.hasAttribute("ui5-input-icon")) {
                iconElement.valueState = this.valueState;
                iconElement.readonly = this.readonly;
                iconElement._parentDisabled = this.disabled;
            }
        });
        // Value state popover logic (only when no suggestion popover is open)
        if (this.shouldDisplayOnlyValueStateMessage) {
            this.openValueStatePopover();
        }
        else {
            this.closeValueStatePopover();
        }
    }
    onAfterRendering() {
        if (!arraysAreEqual(this._valueStateLinks, this.linksInAriaValueStateHiddenText)) {
            this._removeLinksEventListeners();
            this._addLinksEventListeners();
            this._valueStateLinks = this.linksInAriaValueStateHiddenText;
        }
    }
    _onkeydown(e) {
        if (isEnter(e)) {
            const isValueUnchanged = this.previousValue === this.getInputDOMRefSync().value;
            this._enterKeyDown = true;
            if (isValueUnchanged) {
                this.fireDecoratorEvent("_request-submit");
                submitForm(this);
                return;
            }
            // Basic Enter handling: confirm value
            this.lastConfirmedValue = this.value;
            return;
        }
        if (isEscape(e)) {
            return this._handleEscape();
        }
        if (isCtrlAltF8(e)) {
            return this._handleCtrlAltF8();
        }
    }
    _onkeyup(e) {
        // The native Delete event does not update the value property "on time".
        // So, the (native) change event is always fired with the old value
        if (e.key === "Delete") {
            this.value = e.target.value;
        }
        this._enterKeyDown = false;
    }
    _handleEscape() {
        this.isTyping = false;
        if (this.value !== this.previousValue && this.value !== this.lastConfirmedValue) {
            this.value = this.lastConfirmedValue ? this.lastConfirmedValue : this.previousValue;
            this.fireDecoratorEvent(INPUT_EVENTS.INPUT, { inputType: "" });
            return;
        }
        this.value = this.lastConfirmedValue ? this.lastConfirmedValue : this.previousValue;
        this.focused = true;
    }
    _handleCtrlAltF8() {
        this._handleLinkNavigation = true;
        const links = this.linksInAriaValueStateHiddenText;
        if (links.length) {
            links[0].focus();
        }
    }
    _onfocusin(e) {
        this.focused = true;
        if (!this._focusedAfterClear) {
            this.previousValue = this.value;
        }
        this._inputIconFocused = !!e.target && e.target === this.querySelector("[ui5-icon]");
        this._focusedAfterClear = false;
    }
    /**
     * Called on "focusin" of the native input HTML Element.
     * **Note:** implemented in subclasses like MultiInput.
     */
    innerFocusIn() { }
    _onfocusout(e) {
        const toBeFocused = e.relatedTarget;
        // Allow subclasses to skip focusout (e.g., for suggestion popover)
        if (this._shouldSkipFocusOut(toBeFocused)) {
            return;
        }
        if (this.contains(toBeFocused) || this.getSlottedNodes("valueStateMessage").some(el => el.contains(toBeFocused))) {
            return;
        }
        this.focused = false;
        if (this.showClearIcon && !this._effectiveShowClearIcon) {
            this._clearIconClicked = false;
            this._handleChange();
        }
        if (!this._clearIconClicked) {
            this.previousValue = "";
        }
        this.lastConfirmedValue = "";
        this.isTyping = false;
        if ((this.value !== this.previousValue) && this.showClearIcon) {
            this._clearIconClicked = false;
        }
    }
    _click() {
    }
    _handleChange() {
        if (this._clearIconClicked) {
            this._clearIconClicked = false;
            return;
        }
        if (this.previousValue !== this.getInputDOMRefSync().value) {
            this.fireDecoratorEvent(INPUT_EVENTS.CHANGE, { inputType: "" });
            this.previousValue = this.value;
            if (this._enterKeyDown) {
                this.fireDecoratorEvent("_request-submit");
                submitForm(this);
            }
        }
    }
    _clear() {
        const valueBeforeClear = this.value;
        this.value = "";
        const prevented = !this.fireDecoratorEvent(INPUT_EVENTS.INPUT, { inputType: "" });
        if (prevented) {
            this.value = valueBeforeClear;
            return;
        }
        if (!this._isPhone) {
            this.focus();
            this._focusedAfterClear = true;
        }
    }
    _iconMouseDown() {
        this._clearIconClicked = true;
    }
    _handleSelect() {
        this.fireDecoratorEvent("select");
    }
    _handleInput(e) {
        const eventType = (e.detail && e.detail.inputType) || "";
        this._input(e, eventType);
    }
    _handleNativeInput(e) {
        const eventType = e.inputType || "";
        this._input(e, eventType);
    }
    // Base implementation - subclasses override and use eventType
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _input(e, eventType) {
        const inputDomRef = this.getInputDOMRefSync();
        if (e.target === inputDomRef) {
            this.focused = true;
            // stop the native event, as the semantic "input" would be fired.
            e.stopImmediatePropagation();
        }
        this.fireEventByAction(INPUT_ACTIONS.ACTION_ENTER, e);
        this.isTyping = true;
    }
    fireEventByAction(action, e) {
        const valueBeforeInput = this.value;
        const inputRef = this.getInputDOMRefSync();
        if (this.disabled || this.readonly) {
            return;
        }
        const inputValue = this.getInputValue();
        const isUserInput = action === INPUT_ACTIONS.ACTION_ENTER;
        this.value = inputValue;
        const valueAfterInput = this.value;
        if (isUserInput) {
            const inputType = e.inputType || "";
            const prevented = !this.fireDecoratorEvent(INPUT_EVENTS.INPUT, { inputType });
            if (prevented) {
                // if the value is not changed after preventing the input event, revert the value
                if (valueAfterInput === this.value) {
                    this.value = valueBeforeInput;
                }
                inputRef && (inputRef.value = this.value);
            }
        }
    }
    getInputValue() {
        const domRef = this.getDomRef();
        if (domRef) {
            return (this.getInputDOMRef()).value;
        }
        return "";
    }
    getInputDOMRef() {
        return this.nativeInput;
    }
    getInputDOMRefSync() {
        return this.nativeInput;
    }
    getArrowNavState() {
        const input = this.getInputDOMRefSync();
        if (!input) {
            return undefined;
        }
        const active = getActiveElement();
        const isInputFocused = !!active && (active === input || input.contains(active));
        if (!isInputFocused) {
            return undefined;
        }
        const caret = input.selectionStart ?? 0;
        const caretEnd = input.selectionEnd ?? caret;
        const len = input.value?.length ?? 0;
        // A non-collapsed selection is not a navigation boundary: Left/Right should
        // collapse the selection (native behaviour), not exit to the next toolbar item.
        const collapsed = caret === caretEnd;
        return { atLeftEnd: collapsed && caret === 0, atRightEnd: collapsed && caretEnd >= len };
    }
    /**
     * Returns a reference to the native input element
     * @protected
     */
    get nativeInput() {
        const domRef = this.getDomRef();
        return domRef ? domRef.querySelector(`input`) : null;
    }
    _handleResize() {
        this._inputWidth = this.offsetWidth;
    }
    _updateAssociatedLabelsTexts() {
        this._associatedLabelsTexts = getAssociatedLabelForTexts(this);
        this._accessibleLabelsRefTexts = getAllAccessibleNameRefTexts(this);
        this._associatedDescriptionRefTexts = getAllAccessibleDescriptionRefTexts(this);
    }
    openValueStatePopover() {
        this.valueStateOpen = true;
    }
    closeValueStatePopover() {
        this.valueStateOpen = false;
    }
    _handleValueStatePopoverAfterClose() {
        this.valueStateOpen = false;
        this._handleLinkNavigation = false;
    }
    _getValueStatePopover() {
        return this.shadowRoot.querySelector("[ui5-popover]");
    }
    /**
     * Enables IME composition handling.
     * Dynamically loads the InputComposition feature and sets up event listeners.
     * @private
     */
    _enableComposition() {
        if (this._composition) {
            return;
        }
        const setup = (FeatureClass) => {
            this._composition = new FeatureClass({
                getInputEl: () => this.getInputDOMRefSync(),
                updateCompositionState: (isComposing) => {
                    this._isComposing = isComposing;
                },
            });
            this._composition.addEventListeners();
        };
        if (InputField_1.composition) {
            setup(InputField_1.composition);
        }
        else {
            import("./features/InputComposition.js").then(CompositionModule => {
                InputField_1.composition = CompositionModule.default;
                setup(CompositionModule.default);
            });
        }
    }
    _addLinksEventListeners() {
        const links = this.linksInAriaValueStateHiddenText;
        links.forEach((link, index) => {
            this._linksListenersArray.push((e) => {
                attachListeners(e, links, index, {
                    closeValueState: () => {
                        if (this.valueStateOpen) {
                            this.closeValueStatePopover();
                        }
                    },
                    focusInput: () => {
                        this._handleLinkNavigation = false;
                        this.getInputDOMRef().focus();
                    },
                    navigateToItem: () => {
                        // Basic implementation - subclasses override if they have suggestions
                    },
                    isPopoverOpen: () => false,
                });
            });
            link.addEventListener("keydown", this._linksListenersArray[index]);
        });
    }
    _removeLinksEventListeners() {
        const links = this.linksInAriaValueStateHiddenText;
        links.forEach((link, index) => {
            link.removeEventListener("keydown", this._linksListenersArray[index]);
        });
        this._linksListenersArray = [];
        this._handleLinkNavigation = false;
    }
    /**
     * Returns the caret position inside the native input
     * @protected
     */
    getCaretPosition() {
        return getCaretPosition(this.nativeInput);
    }
    /**
     * Sets the caret to a certain position inside the native input
     * @protected
     */
    setCaretPosition(pos) {
        setCaretPosition(this.nativeInput, pos);
    }
    /**
     * Removes the fractional part of floating-point number.
     * @param value the numeric value of Input of type "Number"
     */
    removeFractionalPart(value) {
        if (value.includes(".")) {
            return value.slice(0, value.indexOf("."));
        }
        if (value.includes(",")) {
            return value.slice(0, value.indexOf(","));
        }
        return value;
    }
    /**
     * Called in `_onfocusout` to allow subclasses to skip focusout handling
     * (for example, when clicking inside a suggestion popover)
     */
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _shouldSkipFocusOut(toBeFocused) {
        return false;
    }
    // ============== Getters ==============
    get valueStateTypeMappings() {
        return {
            "Positive": InputField_1.i18nBundle.getText(VALUE_STATE_TYPE_SUCCESS),
            "Information": InputField_1.i18nBundle.getText(VALUE_STATE_TYPE_INFORMATION),
            "Negative": InputField_1.i18nBundle.getText(VALUE_STATE_TYPE_ERROR),
            "Critical": InputField_1.i18nBundle.getText(VALUE_STATE_TYPE_WARNING),
        };
    }
    valueStateTextMappings() {
        return {
            "Positive": InputField_1.i18nBundle.getText(VALUE_STATE_SUCCESS),
            "Information": InputField_1.i18nBundle.getText(VALUE_STATE_INFORMATION),
            "Negative": InputField_1.i18nBundle.getText(VALUE_STATE_ERROR),
            "Critical": InputField_1.i18nBundle.getText(VALUE_STATE_WARNING),
        };
    }
    get _readonly() {
        return this.readonly && !this.disabled;
    }
    get clearIconAccessibleName() {
        return InputField_1.i18nBundle.getText(INPUT_CLEAR_ICON_ACC_NAME);
    }
    get inputType() {
        return this.type;
    }
    get inputNativeType() {
        return this.type.toLowerCase();
    }
    get isTypeNumber() {
        return this.type === InputType.Number;
    }
    get valueStateTextId() {
        return this.hasValueState ? `valueStateDesc` : "";
    }
    get _accInfoAriaDescription() {
        return (this._inputAccInfo && this._inputAccInfo.ariaDescription) || "";
    }
    get _accInfoAriaDescriptionId() {
        const hasAriaDescription = this._accInfoAriaDescription !== "";
        return hasAriaDescription ? "descr" : "";
    }
    get ariaDescriptionText() {
        return this._associatedDescriptionRefTexts || getEffectiveAriaDescriptionText(this);
    }
    get ariaDescriptionTextId() {
        return this.ariaDescriptionText ? "accessibleDescription" : "";
    }
    get ariaDescribedByIds() {
        return [
            this.valueStateTextId,
            this._valueStateLinksShortcutsTextAccId,
            this._inputAccInfo.ariaDescribedBy,
            this._accInfoAriaDescriptionId,
            this.ariaDescriptionTextId,
        ].filter(Boolean).join(" ");
    }
    get accInfo() {
        return {
            "ariaRoledescription": this._inputAccInfo && (this._inputAccInfo.ariaRoledescription || undefined),
            "ariaDescribedBy": this.ariaDescribedByIds || undefined,
            "ariaInvalid": this.valueState === ValueState.Negative ? true : undefined,
            "ariaHasPopup": this._inputAccInfo.ariaHasPopup,
            "ariaAutoComplete": this._inputAccInfo.ariaAutoComplete,
            "role": this._inputAccInfo && this._inputAccInfo.role,
            "ariaControls": this._inputAccInfo && this._inputAccInfo.ariaControls,
            "ariaDescription": this._accInfoAriaDescription,
            "accessibleDescription": this.ariaDescriptionText,
            "ariaLabel": (this._inputAccInfo && this._inputAccInfo.ariaLabel) || this._accessibleLabelsRefTexts || this.accessibleName || this._associatedLabelsTexts || undefined,
        };
    }
    get nativeInputAttributes() {
        return {
            "min": this.isTypeNumber ? this._nativeInputAttributes.min : undefined,
            "max": this.isTypeNumber ? this._nativeInputAttributes.max : undefined,
            "step": this.isTypeNumber ? (this._nativeInputAttributes.step || "any") : undefined,
        };
    }
    get ariaValueStateHiddenText() {
        if (!this.hasValueState) {
            return;
        }
        const valueState = this.valueState !== ValueState.None ? this.valueStateTypeMappings[this.valueState] : "";
        if (this.shouldDisplayDefaultValueStateMessage) {
            return this.valueStateText ? `${valueState} ${this.valueStateText}` : valueState;
        }
        return this.valueStateMessage.length ? `${valueState} ${this.valueStateMessage.map(el => el.textContent).join(" ")}` : valueState;
    }
    get linksInAriaValueStateHiddenText() {
        const links = [];
        if (this.valueStateMessage) {
            this.valueStateMessage.forEach(element => {
                if (element.children.length) {
                    element.querySelectorAll("ui5-link").forEach(link => {
                        links.push(link);
                    });
                }
            });
        }
        return links;
    }
    get valueStateLinksShortcutsTextAcc() {
        const links = this.linksInAriaValueStateHiddenText;
        if (!links.length) {
            return "";
        }
        if (isMac()) {
            return links.length === 1
                ? InputField_1.i18nBundle.getText(VALUE_STATE_LINK_MAC)
                : InputField_1.i18nBundle.getText(VALUE_STATE_LINKS_MAC);
        }
        return links.length === 1
            ? InputField_1.i18nBundle.getText(VALUE_STATE_LINK)
            : InputField_1.i18nBundle.getText(VALUE_STATE_LINKS);
    }
    get _valueStateLinksShortcutsTextAccId() {
        return this.linksInAriaValueStateHiddenText.length > 0 ? `hiddenText-value-state-link-shortcut` : "";
    }
    get iconsCount() {
        const slottedIconsCount = this.icon ? this.icon.length : 0;
        const clearIconCount = Number(this._effectiveShowClearIcon);
        return slottedIconsCount + clearIconCount;
    }
    get classes() {
        return {
            popoverValueState: {
                "ui5-valuestatemessage-root": true,
                "ui5-valuestatemessage-header": true,
                "ui5-valuestatemessage--success": this.valueState === ValueState.Positive,
                "ui5-valuestatemessage--error": this.valueState === ValueState.Negative,
                "ui5-valuestatemessage--warning": this.valueState === ValueState.Critical,
                "ui5-valuestatemessage--information": this.valueState === ValueState.Information,
            },
        };
    }
    get styles() {
        return {
            innerInput: {
                "padding": "",
            },
        };
    }
    get shouldDisplayOnlyValueStateMessage() {
        return this.hasValueStateMessage && !this.readonly && this.focused;
    }
    get shouldDisplayDefaultValueStateMessage() {
        return !this.valueStateMessage.length && this.hasValueStateMessage;
    }
    get hasValueState() {
        return this.valueState !== ValueState.None;
    }
    get hasValueStateMessage() {
        return this.hasValueState && this.valueState !== ValueState.Positive
            && !this._inputIconFocused;
    }
    get valueStateText() {
        return this.valueState !== ValueState.None ? this.valueStateTextMappings()[this.valueState] : undefined;
    }
    get step() {
        return this.isTypeNumber ? "any" : undefined;
    }
    get _isPhone() {
        return isPhone();
    }
    /**
     * Returns the placeholder value.
     * @protected
     */
    get _placeholder() {
        return this.placeholder;
    }
    /**
     * This method is relevant for sap_horizon theme only
     */
    get _valueStateInputIcon() {
        const iconPerValueState = {
            Negative: `<path xmlns="http://www.w3.org/2000/svg" fill-rule="evenodd" clip-rule="evenodd" d="M10 20C4.47715 20 0 15.5228 0 10C0 4.47715 4.47715 0 10 0C15.5228 0 20 4.47715 20 10C20 15.5228 15.5228 20 10 20ZM7.70711 13.7071C7.31658 14.0976 6.68342 14.0976 6.29289 13.7071C5.90237 13.3166 5.90237 12.6834 6.29289 12.2929L8.58579 10L6.29289 7.70711C5.90237 7.31658 5.90237 6.68342 6.29289 6.29289C6.68342 5.90237 7.31658 5.90237 7.70711 6.29289L10 8.58579L12.2929 6.29289C12.6834 5.90237 13.3166 5.90237 13.7071 6.29289C14.0976 6.68342 14.0976 7.31658 13.7071 7.70711L11.4142 10L13.7071 12.2929C14.0976 12.6834 14.0976 13.3166 13.7071 13.7071C13.3166 14.0976 12.6834 14.0976 12.2929 13.7071L10 11.4142L7.70711 13.7071Z" fill="#EE3939"/>`,
            Critical: `<path xmlns="http://www.w3.org/2000/svg" fill-rule="evenodd" clip-rule="evenodd" d="M11.8619 0.49298C11.6823 0.187541 11.3544 0 11 0C10.6456 0 10.3177 0.187541 10.1381 0.49298L0.138066 17.493C-0.0438112 17.8022 -0.0461447 18.1851 0.13195 18.4965C0.310046 18.8079 0.641283 19 1 19H21C21.3587 19 21.69 18.8079 21.868 18.4965C22.0461 18.1851 22.0438 17.8022 21.8619 17.493L11.8619 0.49298ZM11 6C11.5523 6 12 6.44772 12 7V10C12 10.5523 11.5523 11 11 11C10.4477 11 10 10.5523 10 10V7C10 6.44772 10.4477 6 11 6ZM11 16C11.8284 16 12.5 15.3284 12.5 14.5C12.5 13.6716 11.8284 13 11 13C10.1716 13 9.5 13.6716 9.5 14.5C9.5 15.3284 10.1716 16 11 16Z" fill="#F58B00"/>`,
            Positive: `<path xmlns="http://www.w3.org/2000/svg" fill-rule="evenodd" clip-rule="evenodd" d="M0 10C0 15.5228 4.47715 20 10 20C15.5228 20 20 15.5228 20 10C20 4.47715 15.5228 0 10 0C4.47715 0 0 4.47715 0 10ZM14.7071 6.29289C14.3166 5.90237 13.6834 5.90237 13.2929 6.29289L8 11.5858L6.70711 10.2929C6.31658 9.90237 5.68342 9.90237 5.29289 10.2929C4.90237 10.6834 4.90237 11.3166 5.29289 11.7071L7.29289 13.7071C7.68342 14.0976 8.31658 14.0976 8.70711 13.7071L14.7071 7.70711C15.0976 7.31658 15.0976 6.68342 14.7071 6.29289Z" fill="#36A41D"/>`,
            Information: `<path xmlns="http://www.w3.org/2000/svg" fill-rule="evenodd" clip-rule="evenodd" d="M3 0C1.34315 0 0 1.34315 0 3V15C0 16.6569 1.34315 18 3 18H15C16.6569 18 18 16.6569 18 15V3C18 1.34315 16.6569 0 15 0H3ZM9 6.5C9.82843 6.5 10.5 5.82843 10.5 5C10.5 4.17157 9.82843 3.5 9 3.5C8.17157 3.5 7.5 4.17157 7.5 5C7.5 5.82843 8.17157 6.5 9 6.5ZM9 8.5C9.55228 8.5 10 8.94772 10 9.5V13.5C10 14.0523 9.55228 14.5 9 14.5C8.44771 14.5 8 14.0523 8 13.5V9.5C8 8.94772 8.44771 8.5 9 8.5Z" fill="#1B90FF"/>`,
        };
        if (this.valueState !== ValueState.None) {
            return `
			<svg xmlns="http://www.w3.org/2000/svg" width="24" height="20" viewBox="0 0 20 20" fill="none">
				${iconPerValueState[this.valueState]};
			</svg>
			`;
        }
        return "";
    }
    /**
     * This method is relevant for sap_horizon theme only
     */
    get _valueStateMessageInputIcon() {
        const iconPerValueState = {
            Negative: "error",
            Critical: "alert",
            Positive: "sys-enter-2",
            Information: "information",
        };
        return this.valueState !== ValueState.None ? iconPerValueState[this.valueState] : "";
    }
};
__decorate([
    property({ type: Boolean })
], InputField.prototype, "disabled", void 0);
__decorate([
    property()
], InputField.prototype, "placeholder", void 0);
__decorate([
    property({ type: Boolean })
], InputField.prototype, "readonly", void 0);
__decorate([
    property({ type: Boolean })
], InputField.prototype, "required", void 0);
__decorate([
    property()
], InputField.prototype, "type", void 0);
__decorate([
    property()
], InputField.prototype, "value", void 0);
__decorate([
    property()
], InputField.prototype, "valueState", void 0);
__decorate([
    property()
], InputField.prototype, "name", void 0);
__decorate([
    property({ type: Number })
], InputField.prototype, "maxlength", void 0);
__decorate([
    property()
], InputField.prototype, "accessibleName", void 0);
__decorate([
    property()
], InputField.prototype, "accessibleNameRef", void 0);
__decorate([
    property()
], InputField.prototype, "accessibleDescription", void 0);
__decorate([
    property()
], InputField.prototype, "accessibleDescriptionRef", void 0);
__decorate([
    property({ type: Boolean })
], InputField.prototype, "showClearIcon", void 0);
__decorate([
    property({ type: Boolean })
], InputField.prototype, "_effectiveShowClearIcon", void 0);
__decorate([
    property({ type: Boolean })
], InputField.prototype, "focused", void 0);
__decorate([
    property()
], InputField.prototype, "hint", void 0);
__decorate([
    property({ type: Boolean })
], InputField.prototype, "valueStateOpen", void 0);
__decorate([
    property({ type: Object })
], InputField.prototype, "_inputAccInfo", void 0);
__decorate([
    property({ type: Object })
], InputField.prototype, "_nativeInputAttributes", void 0);
__decorate([
    property({ type: Number })
], InputField.prototype, "_inputWidth", void 0);
__decorate([
    property({ type: Boolean, noAttribute: true })
], InputField.prototype, "_inputIconFocused", void 0);
__decorate([
    property({ noAttribute: true })
], InputField.prototype, "_associatedLabelsTexts", void 0);
__decorate([
    property({ noAttribute: true })
], InputField.prototype, "_accessibleLabelsRefTexts", void 0);
__decorate([
    property({ noAttribute: true })
], InputField.prototype, "_associatedDescriptionRefTexts", void 0);
__decorate([
    property({ type: Array, noAttribute: true })
], InputField.prototype, "_linksListenersArray", void 0);
__decorate([
    property({ type: Boolean, noAttribute: true })
], InputField.prototype, "_isComposing", void 0);
__decorate([
    slot()
], InputField.prototype, "icon", void 0);
__decorate([
    slot({
        type: HTMLElement,
        invalidateOnChildChange: true,
    })
], InputField.prototype, "valueStateMessage", void 0);
__decorate([
    i18n("@ui5/webcomponents")
], InputField, "i18nBundle", void 0);
InputField = InputField_1 = __decorate([
    customElement({
        tag: "ui5-input-field",
        languageAware: true,
        formAssociated: true,
        renderer: jsxRenderer,
        template: InputFieldTemplate,
        styles: [
            inputFieldStyles,
            ResponsivePopoverCommonCss,
            ValueStateMessageCss,
        ],
    })
    /**
     * Fired when the input operation has finished, either by pressing Enter or on focusout.
     * @public
     */
    ,
    event("change", {
        bubbles: true,
    }),
    event("_request-submit", {
        bubbles: true,
    })
    /**
     * Fired when the value of the component changes with each keystroke.
     * @public
     */
    ,
    event("input", {
        bubbles: true,
        cancelable: true,
    })
    /**
     * Fired when some text has been selected.
     *
     * @since 2.0.0
     * @public
     */
    ,
    event("select", {
        bubbles: true,
    })
], InputField);
export default InputField;
export { INPUT_ACTIONS, };
//# sourceMappingURL=InputField.js.map