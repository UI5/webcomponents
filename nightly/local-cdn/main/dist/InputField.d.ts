import UI5Element from "@ui5/webcomponents-base/dist/UI5Element.js";
import type { Slot } from "@ui5/webcomponents-base/dist/UI5Element.js";
import type { AriaAutoComplete, AriaRole, AriaHasPopup, ClassMap } from "@ui5/webcomponents-base/dist/types.js";
import type { ResizeObserverCallback } from "@ui5/webcomponents-base/dist/delegate/ResizeHandler.js";
import ValueState from "@ui5/webcomponents-base/dist/types/ValueState.js";
import type I18nBundle from "@ui5/webcomponents-base/dist/i18nBundle.js";
import type { IFormInputElement } from "@ui5/webcomponents-base/dist/features/InputElementsFormSupport.js";
import InputType from "./types/InputType.js";
import type Popover from "./Popover.js";
import type { IIcon } from "./Icon.js";
import type { ToolbarArrowNavState, IToolbarArrowNavProvider } from "./IToolbarArrowNavProvider.js";
import type InputKeyHint from "./types/InputKeyHint.js";
import type InputComposition from "./features/InputComposition.js";
type NativeInputAttributes = {
    min?: number;
    max?: number;
    step?: number;
};
type InputAccInfo = {
    ariaRoledescription?: string;
    ariaDescribedBy?: string;
    ariaHasPopup?: AriaHasPopup;
    ariaAutoComplete?: AriaAutoComplete;
    role?: AriaRole;
    ariaControls?: string;
    ariaRequired?: boolean;
    ariaExpanded?: boolean;
    ariaDescription?: string;
    ariaLabel?: string;
    ariaInvalid?: boolean;
};
declare enum INPUT_ACTIONS {
    ACTION_ENTER = "enter",
    ACTION_USER_INPUT = "input"
}
type InputEventDetail = {
    inputType: string;
};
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
declare abstract class InputField extends UI5Element implements IFormInputElement, IToolbarArrowNavProvider {
    eventDetails: {
        "change": InputEventDetail;
        "input": InputEventDetail;
        "select": void;
        "_request-submit": void;
    };
    /**
     * Defines whether the component is in disabled state.
     *
     * **Note:** A disabled component is completely noninteractive.
     * @default false
     * @public
     */
    disabled: boolean;
    /**
     * Defines a short hint intended to help the user with data entry when the
     * component has no value.
     * @default undefined
     * @public
     */
    placeholder?: string;
    /**
     * Defines whether the component is read-only.
     *
     * **Note:** A read-only component is not editable,
     * but still provides visual feedback upon user interaction.
     * @default false
     * @public
     */
    readonly: boolean;
    /**
     * Defines whether the component is required.
     * @default false
     * @public
     * @since 1.0.0
     */
    required: boolean;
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
    type: `${InputType}`;
    /**
     * Defines the value of the component.
     *
     * **Note:** The property is updated upon typing.
     * @default ""
     * @formEvents change input
     * @formProperty
     * @public
     */
    value: string;
    /**
     * Defines the value state of the component.
     * @default "None"
     * @public
     */
    valueState: `${ValueState}`;
    /**
     * Determines the name by which the component will be identified upon submission in an HTML form.
     *
     * **Note:** This property is only applicable within the context of an HTML Form element.
     * @default undefined
     * @public
     */
    name?: string;
    /**
     * Sets the maximum number of characters available in the input field.
     *
     * **Note:** This property is not compatible with the ui5-input type InputType.Number. If the ui5-input type is set to Number, the maxlength value is ignored.
     * @default undefined
     * @since 1.0.0
     * @public
     */
    maxlength?: number;
    /**
     * Defines the accessible ARIA name of the component.
     * @default undefined
     * @public
     * @since 1.0.0
     */
    accessibleName?: string;
    /**
     * Receives ID (or many IDs) of the elements that label the input.
     * @default undefined
     * @public
     * @since 1.0.0
     */
    accessibleNameRef?: string;
    /**
     * Defines the accessible description of the component.
     * @default undefined
     * @public
     * @since 2.9.0
     */
    accessibleDescription?: string;
    /**
     * Receives ID (or many IDs) of the elements that describe the input.
     * @default undefined
     * @public
     * @since 2.9.0
     */
    accessibleDescriptionRef?: string;
    /**
     * Defines whether the clear icon of the input will be shown.
     * @default false
     * @public
     * @since 1.2.0
     */
    showClearIcon: boolean;
    /**
     * Defines whether the clear icon is visible.
     * @default false
     * @private
     * @since 1.2.0
     */
    _effectiveShowClearIcon: boolean;
    /**
     * @private
     */
    focused: boolean;
    /**
     * Used to define enterkeyhint of the inner input.
     *For more information, see https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/enterkeyhint
     *
     * @private
     */
    hint?: `${InputKeyHint}`;
    valueStateOpen: boolean;
    _inputAccInfo: InputAccInfo;
    _nativeInputAttributes: NativeInputAttributes;
    _inputWidth?: number;
    _inputIconFocused: boolean;
    /**
     * Constantly updated value of texts collected from the associated labels
     * @private
     */
    _associatedLabelsTexts?: string;
    /**
     * Constantly updated value of texts collected from the accessibleNameRef elements
     * @private
     */
    _accessibleLabelsRefTexts?: string;
    /**
     * Constantly updated value of texts collected from the associated labels
     * @private
     */
    _associatedDescriptionRefTexts?: string;
    /**
     * @private
     */
    _linksListenersArray: Array<(args: any) => void>;
    /**
     * Indicates whether IME composition is currently active
     * @default false
     * @private
     */
    _isComposing: boolean;
    /**
     * Defines the icon to be displayed in the component.
     * @public
     */
    icon: Slot<IIcon>;
    /**
     * Defines the value state message that will be displayed as pop up under the component.
     * The value state message slot should contain only one root element.
     *
     * **Note:** If not specified, a default text (in the respective language) will be displayed.
     *
     * **Note:** The `valueStateMessage` would be displayed,
     * when the component is in `Information`, `Critical` or `Negative` value state.
     * @since 1.0.0
     * @public
     */
    valueStateMessage: Slot<HTMLElement>;
    previousValue: string;
    firstRendering: boolean;
    lastConfirmedValue: string;
    isTyping: boolean;
    _handleResizeBound: ResizeObserverCallback;
    _enterKeyDown?: boolean;
    _clearIconClicked?: boolean;
    _focusedAfterClear: boolean;
    _valueStateLinks: Array<HTMLElement>;
    _composition?: InputComposition;
    static i18nBundle: I18nBundle;
    static composition: typeof InputComposition;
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
    _handleLinkNavigationValue: boolean;
    get _handleLinkNavigation(): boolean;
    set _handleLinkNavigation(value: boolean);
    constructor();
    get formValidityMessage(): string | undefined;
    get formValidity(): ValidityStateFlags;
    formElementAnchor(): Promise<HTMLElement | undefined>;
    get formFormattedValue(): FormData | string | null;
    onEnterDOM(): void;
    onExitDOM(): void;
    onBeforeRendering(): void;
    onAfterRendering(): void;
    _onkeydown(e: KeyboardEvent): void;
    _onkeyup(e: KeyboardEvent): void;
    _handleEscape(): void;
    _handleCtrlAltF8(): void;
    _onfocusin(e: FocusEvent): void;
    /**
     * Called on "focusin" of the native input HTML Element.
     * **Note:** implemented in subclasses like MultiInput.
     */
    innerFocusIn(): void | undefined;
    _onfocusout(e: FocusEvent): void;
    _click(): void;
    _handleChange(): void;
    _clear(): void;
    _iconMouseDown(): void;
    _handleSelect(): void;
    _handleInput(e: CustomEvent<InputEventDetail>): void;
    _handleNativeInput(e: InputEvent): void;
    _input(e: CustomEvent<InputEventDetail> | InputEvent, eventType: string): void;
    fireEventByAction(action: INPUT_ACTIONS, e: InputEvent): void;
    getInputValue(): string;
    getInputDOMRef(): HTMLInputElement | null;
    getInputDOMRefSync(): HTMLInputElement | null;
    getArrowNavState(): ToolbarArrowNavState | undefined;
    /**
     * Returns a reference to the native input element
     * @protected
     */
    get nativeInput(): HTMLInputElement | null;
    _handleResize(): void;
    _updateAssociatedLabelsTexts(): void;
    openValueStatePopover(): void;
    closeValueStatePopover(): void;
    _handleValueStatePopoverAfterClose(): void;
    _getValueStatePopover(): Popover;
    /**
     * Enables IME composition handling.
     * Dynamically loads the InputComposition feature and sets up event listeners.
     * @private
     */
    _enableComposition(): void;
    _addLinksEventListeners(): void;
    _removeLinksEventListeners(): void;
    /**
     * Returns the caret position inside the native input
     * @protected
     */
    getCaretPosition(): number | null;
    /**
     * Sets the caret to a certain position inside the native input
     * @protected
     */
    setCaretPosition(pos: number | null): void;
    /**
     * Removes the fractional part of floating-point number.
     * @param value the numeric value of Input of type "Number"
     */
    removeFractionalPart(value: string): string;
    /**
     * Called in `_onfocusout` to allow subclasses to skip focusout handling
     * (for example, when clicking inside a suggestion popover)
     */
    _shouldSkipFocusOut(toBeFocused: HTMLElement): boolean;
    get valueStateTypeMappings(): {
        Positive: string;
        Information: string;
        Negative: string;
        Critical: string;
    };
    valueStateTextMappings(): {
        Positive: string;
        Information: string;
        Negative: string;
        Critical: string;
    };
    get _readonly(): boolean;
    get clearIconAccessibleName(): string;
    get inputType(): `${InputType}`;
    get inputNativeType(): Lowercase<`${InputType}`>;
    get isTypeNumber(): boolean;
    get valueStateTextId(): "" | "valueStateDesc";
    get _accInfoAriaDescription(): string;
    get _accInfoAriaDescriptionId(): "" | "descr";
    get ariaDescriptionText(): string | undefined;
    get ariaDescriptionTextId(): "" | "accessibleDescription";
    get ariaDescribedByIds(): string;
    get accInfo(): {
        ariaRoledescription: string | undefined;
        ariaDescribedBy: string | undefined;
        ariaInvalid: boolean | undefined;
        ariaHasPopup: AriaHasPopup | undefined;
        ariaAutoComplete: AriaAutoComplete;
        role: import("@ui5/webcomponents-base/dist/thirdparty/preact/jsx.js").JSXInternal.AriaRole | undefined;
        ariaControls: string | undefined;
        ariaDescription: string;
        accessibleDescription: string | undefined;
        ariaLabel: string | undefined;
    };
    get nativeInputAttributes(): {
        min: number | undefined;
        max: number | undefined;
        step: string | number | undefined;
    };
    get ariaValueStateHiddenText(): string | undefined;
    get linksInAriaValueStateHiddenText(): HTMLElement[];
    get valueStateLinksShortcutsTextAcc(): string;
    get _valueStateLinksShortcutsTextAccId(): "" | "hiddenText-value-state-link-shortcut";
    get iconsCount(): number;
    get classes(): ClassMap;
    get styles(): {
        innerInput: {
            padding: string;
        };
    };
    get shouldDisplayOnlyValueStateMessage(): boolean;
    get shouldDisplayDefaultValueStateMessage(): boolean;
    get hasValueState(): boolean;
    get hasValueStateMessage(): boolean;
    get valueStateText(): string | undefined;
    get step(): "any" | undefined;
    get _isPhone(): boolean;
    /**
     * Returns the placeholder value.
     * @protected
     */
    get _placeholder(): string | undefined;
    /**
     * This method is relevant for sap_horizon theme only
     */
    get _valueStateInputIcon(): string;
    /**
     * This method is relevant for sap_horizon theme only
     */
    get _valueStateMessageInputIcon(): string;
}
export default InputField;
export { INPUT_ACTIONS, };
export type { InputAccInfo, InputEventDetail, NativeInputAttributes, };
