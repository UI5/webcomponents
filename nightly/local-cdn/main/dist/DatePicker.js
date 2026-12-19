var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var DatePicker_1;
import customElement from "@ui5/webcomponents-base/dist/decorators/customElement.js";
import property from "@ui5/webcomponents-base/dist/decorators/property.js";
import slot from "@ui5/webcomponents-base/dist/decorators/slot-strict.js";
import query from "@ui5/webcomponents-base/dist/decorators/query.js";
import event from "@ui5/webcomponents-base/dist/decorators/event-strict.js";
import i18n from "@ui5/webcomponents-base/dist/decorators/i18n.js";
import CalendarDate from "@ui5/webcomponents-localization/dist/dates/CalendarDate.js";
import UI5Date from "@ui5/webcomponents-localization/dist/dates/UI5Date.js";
import modifyDateBy from "@ui5/webcomponents-localization/dist/dates/modifyDateBy.js";
import getRoundedTimestamp from "@ui5/webcomponents-localization/dist/dates/getRoundedTimestamp.js";
import getTodayUTCTimestamp from "@ui5/webcomponents-localization/dist/dates/getTodayUTCTimestamp.js";
import ValueState from "@ui5/webcomponents-base/dist/types/ValueState.js";
import { getEffectiveAriaLabelText, getAssociatedLabelForTexts, getAllAccessibleNameRefTexts, getEffectiveAriaDescriptionText, getAllAccessibleDescriptionRefTexts, } from "@ui5/webcomponents-base/dist/util/AccessibilityTextsHelper.js";
import { submitForm } from "@ui5/webcomponents-base/dist/features/InputElementsFormSupport.js";
import willShowContent from "@ui5/webcomponents-base/dist/util/willShowContent.js";
import { isPageUp, isPageDown, isPageUpShift, isPageDownShift, isPageUpShiftCtrl, isPageDownShiftCtrl, isShow, isF4, isTabNext, isTabPrevious, isF6Next, isF6Previous, } from "@ui5/webcomponents-base/dist/Keys.js";
import { isPhone, isDesktop } from "@ui5/webcomponents-base/dist/Device.js";
import CalendarPickersMode from "./types/CalendarPickersMode.js";
import "@ui5/webcomponents-icons/dist/appointment-2.js";
import { DATEPICKER_OPEN_ICON_TITLE, DATEPICKER_OPEN_ICON_TITLE_OPENED, DATEPICKER_DATE_DESCRIPTION, DATEPICKER_MOBILE_HEADER_TITLE, DATEPICKER_POPOVER_ACCESSIBLE_NAME, VALUE_STATE_ERROR, VALUE_STATE_INFORMATION, VALUE_STATE_SUCCESS, VALUE_STATE_WARNING, DATEPICKER_VALUE_MISSING, DATEPICKER_PATTERN_MISSMATCH, DATEPICKER_RANGE_UNDERFLOW, DATEPICKER_RANGE_OVERFLOW, TIMEPICKER_CANCEL_BUTTON, } from "./generated/i18n/i18n-defaults.js";
import DateComponentBase from "./DateComponentBase.js";
import InputType from "./types/InputType.js";
import IconMode from "./types/IconMode.js";
import DatePickerTemplate from "./DatePickerTemplate.js";
// default calendar for bundling
import "@ui5/webcomponents-localization/dist/features/calendar/Gregorian.js";
// Styles
import datePickerCss from "./generated/themes/DatePicker.css.js";
import datePickerPopoverCss from "./generated/themes/DatePickerPopover.css.js";
import ResponsivePopoverCommonCss from "./generated/themes/ResponsivePopoverCommon.css.js";
import ValueStateMessageCss from "./generated/themes/ValueStateMessage.css.js";
/**
 * @class
 *
 * ### Overview
 *
 * The `ui5-date-picker` component provides an input field with assigned calendar which opens on user action.
 * The `ui5-date-picker` allows users to select a localized date using touch,
 * mouse, or keyboard input. It consists of two parts: the date input field and the
 * date picker.
 *
 * ### Usage
 *
 * The user can enter a date by:
 *
 * - Using the calendar that opens in a popup
 * - Typing it in directly in the input field
 *
 * When the user makes an entry and presses the enter key, the calendar shows the corresponding date.
 * When the user directly triggers the calendar display, the actual date is displayed.
 *
 * ### Formatting
 *
 * If a date is entered by typing it into
 * the input field, it must fit to the used date format.
 *
 * Supported format options are pattern-based on Unicode LDML Date Format notation.
 * For more information, see [UTS #35: Unicode Locale Data Markup Language](https://unicode.org/reports/tr35/tr35-dates.html#Date_Field_Symbol_Table).
 *
 * For example, if the valueFormat is "yyyy-MM-dd", the displayFormat is "MMM d, y", and the used locale is English, a valid value string is "2015-07-30", which leads to an output of "Jul 30, 2015".
 * If no placeholder is set to the DatePicker, the used displayFormat is displayed as a placeholder. If another placeholder is needed, it must be set.
 *
 * ### Relative date input
 *
 * The input field also accepts locale-aware relative date expressions sourced from the Unicode CLDR.
 * The following expressions are supported in English:
 *
 * - Day: "today", "yesterday", "tomorrow", "in N days", "N days ago"
 * - Week: "this week", "last week", "next week", "in N weeks", "N weeks ago"
 * - Month: "this month", "last month", "next month", "in N months", "N months ago"
 * - Year: "this year", "last year", "next year", "in N years", "N years ago"
 *
 * The recognized expressions are locale-specific — the equivalent terms in the user's language are used (for example, "heute" in German, "bugün" in Turkish).
 * Week, month, and year expressions resolve to an offset from today (for example, "next week" = today + 7 days).
 * For the full list of supported fields and patterns, see [CLDR Date Fields](https://unicode.org/reports/tr35/tr35-dates.html#Calendar_Fields).
 *
 * ### Keyboard Handling
 * The `ui5-date-picker` provides advanced keyboard handling.
 * If the `ui5-date-picker` is focused,
 * you can open or close the drop-down by pressing [F4], [Alt] + [Up] or [Alt] + [Down] keys.
 * Once the drop-down is opened, you can use the [Up], [Down], [Left] or [Right] arrow keys
 * to navigate through the dates and select one by pressing the `Space` or `Enter` keys. Moreover you can
 * use TAB to reach the buttons for changing month and year.
 *
 * If the `ui5-date-picker` input field is focused and its corresponding picker dialog is not opened,
 * then users can increment or decrement the date referenced by `dateValue` property
 * by using the following shortcuts:
 *
 * - [Page Down] - Decrements the corresponding day of the month by one
 * - [Shift] + [Page Down] - Decrements the corresponding month by one
 * - [Shift] + [Ctrl] + [Page Down] - Decrements the corresponding year by one
 * - [Page Up] - Increments the corresponding day of the month by one
 * - [Shift] + [Page Up] - Increments the corresponding month by one
 * - [Shift] + [Ctrl] + [Page Up] - Increments the corresponding year by one
 *
 * ### Calendar types
 * The component supports several calendar types - Gregorian, Buddhist, Islamic, Japanese and Persian.
 * By default the Gregorian Calendar is used. In order to use the Buddhist, Islamic, Japanese or Persian calendar,
 * you need to set the `primaryCalendarType` property and import one or more of the following modules:
 *
 * `import "@ui5/webcomponents-localization/dist/features/calendar/Buddhist.js";`
 *
 * `import "@ui5/webcomponents-localization/dist/features/calendar/Islamic.js";`
 *
 * `import "@ui5/webcomponents-localization/dist/features/calendar/Japanese.js";`
 *
 * `import "@ui5/webcomponents-localization/dist/features/calendar/Persian.js";`
 *
 * Or, you can use the global configuration and set the `calendarType` key:
 *
 * ```html
 * <script data-id="sap-ui-config" type="application/json">
 * 	{
 * 		"calendarType": "Japanese"
 * 	}
 * <script>
 * ```
 *
 * ### ES6 Module Import
 *
 * `import "@ui5/webcomponents/dist/DatePicker.js";`
 * @constructor
 * @extends DateComponentBase
 * @public
 * @csspart input - Used to style the input element. This part is forwarded to the underlying ui5-input element.
 */
let DatePicker = DatePicker_1 = class DatePicker extends DateComponentBase {
    constructor() {
        super(...arguments);
        /**
         * Defines a formatted date value.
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
         * Defines whether the component is required.
         * @since 1.0.0
         * @default false
         * @public
         */
        this.required = false;
        /**
         * Determines whether the component is displayed as disabled.
         * @default false
         * @public
         */
        this.disabled = false;
        /**
         * Determines whether the component is displayed as read-only.
         * @default false
         * @public
         */
        this.readonly = false;
        /**
         * Defines the visibility of the week numbers column.
         *
         * **Note:** For calendars other than Gregorian,
         * the week numbers are not displayed regardless of what is set.
         * @default false
         * @public
         * @since 1.0.0
         */
        this.hideWeekNumbers = false;
        /**
         * Defines the open or closed state of the popover.
         * @public
         * @default false
         * @since 2.0.0
         */
        this.open = false;
        /**
         * Defines whether the clear icon of the input will be shown.
         * @default false
         * @public
         * @since 2.20.0
         */
        this.showClearIcon = false;
        this._calendarCurrentPicker = "day";
    }
    get formValidityMessage() {
        const validity = this.formValidity;
        if (validity.valueMissing) {
            // @ts-ignore oFormatOptions is a private API of DateFormat
            return DatePicker_1.i18nBundle.getText(DATEPICKER_VALUE_MISSING, this.getFormat().oFormatOptions.pattern);
        }
        if (validity.patternMismatch) {
            // @ts-ignore oFormatOptions is a private API of DateFormat
            return DatePicker_1.i18nBundle.getText(DATEPICKER_PATTERN_MISSMATCH, this.getFormat().oFormatOptions.pattern);
        }
        if (validity.rangeUnderflow) {
            return DatePicker_1.i18nBundle.getText(DATEPICKER_RANGE_UNDERFLOW, this.minDate);
        }
        if (validity.rangeOverflow) {
            return DatePicker_1.i18nBundle.getText(DATEPICKER_RANGE_OVERFLOW, this.maxDate);
        }
        return "";
    }
    get formValidity() {
        return {
            valueMissing: this.required && !this.value,
            patternMismatch: !this.isValidValue(this.value),
            rangeUnderflow: !this.isValidMin(this.value),
            rangeOverflow: !this.isValidMax(this.value),
        };
    }
    async formElementAnchor() {
        return (await this.getFocusDomRefAsync())?.getFocusDomRefAsync();
    }
    get formFormattedValue() {
        return this.value;
    }
    /**
     * @protected
     */
    onResponsivePopoverAfterClose() {
        this.open = false;
        if (isPhone()) {
            this.blur(); // close device's keyboard and prevent further typing
        }
        else {
            this._dateTimeInput?.focus();
        }
        this.fireDecoratorEvent("close");
    }
    onResponsivePopoverAfterOpen() {
        this.fireDecoratorEvent("open");
    }
    onResponsivePopoverBeforeOpen() {
        this._calendar.timestamp = this._calendarTimestamp;
        this._calendarCurrentPicker = this.firstPicker;
    }
    onBeforeRendering() {
        ["minDate", "maxDate"].forEach((prop) => {
            const propValue = this[prop];
            if (!this.isValid(propValue)) {
                console.warn(`Invalid value for property "${prop}": ${propValue} is not compatible with the configured format pattern: "${this._displayFormat}"`); // eslint-disable-line
            }
        });
        if (!this.isLiveUpdate) {
            this.value = this.normalizeFormattedValue(this.value) || this.value;
        }
        this.liveValue = this.value;
    }
    /**
     * Override in derivatives to change calendar selection mode
     * @protected
     */
    get _calendarSelectionMode() {
        return "Single";
    }
    /**
     * Used to provide a timestamp to the Calendar (to focus it to a relevant date when open) based on the component's state
     * Override in derivatives to provide the calendar a timestamp based on their properties
     * By default focus the calendar on the selected date if set, or the current day otherwise
     * @protected
     */
    get _calendarTimestamp() {
        if (this.value && this.dateValueUTC && this._checkValueValidity(this.value)) {
            const millisecondsUTC = this.dateValueUTC.getTime();
            return getRoundedTimestamp(millisecondsUTC);
        }
        return getTodayUTCTimestamp(this._primaryCalendarType);
    }
    /**
     * Used to provide selectedDates to the calendar based on the component's state
     * Override in derivatives to provide different rules for setting the calendar's selected dates
     * @protected
     */
    get _calendarSelectedDates() {
        if (this.value && this._checkValueValidity(this.value)) {
            return [this.value];
        }
        return [];
    }
    _onkeydown(e) {
        if (isShow(e)) {
            if (!this._canOpenPicker()) {
                return;
            }
            e.preventDefault(); // Prevent scroll on Alt/Option + Arrow Up/Down
            if (this.open) {
                if (!isF4(e)) {
                    this._toggleAndFocusInput();
                }
            }
            else {
                this._toggleAndFocusInput();
            }
        }
        const target = e.target;
        if (target && this.open && this._dateTimeInput.id === target.id && (isTabNext(e) || isTabPrevious(e) || isF6Next(e) || isF6Previous(e))) {
            this._togglePicker();
        }
        if (this.open) {
            return;
        }
        if (!this._canOpenPicker()) {
            return;
        }
        if (isPageUpShiftCtrl(e)) {
            e.preventDefault();
            this._modifyDateValue(1, "year");
        }
        else if (isPageUpShift(e)) {
            e.preventDefault();
            this._modifyDateValue(1, "month");
        }
        else if (isPageUp(e)) {
            e.preventDefault();
            this._modifyDateValue(1, "day");
        }
        else if (isPageDownShiftCtrl(e)) {
            e.preventDefault();
            this._modifyDateValue(-1, "year");
        }
        else if (isPageDownShift(e)) {
            e.preventDefault();
            this._modifyDateValue(-1, "month");
        }
        else if (isPageDown(e)) {
            e.preventDefault();
            this._modifyDateValue(-1, "day");
        }
    }
    /**
     * @param amount
     * @param unit
     * @param preserveDate whether to preserve the day of the month (f.e. 15th of March + 1 month = 15th of April)
     * @protected
     */
    _modifyDateValue(amount, unit, preserveDate) {
        if (!this.dateValue) {
            return;
        }
        const modifiedDate = modifyDateBy(CalendarDate.fromLocalJSDate(this.dateValue), amount, unit, preserveDate, this._minDate, this._maxDate);
        const newValue = this.formatValue(modifiedDate.toUTCJSDate());
        this._updateValueAndFireEvents(newValue, true, ["change", "value-changed"]);
    }
    _updateValueAndFireEvents(value, normalizeValue, events, updateValue = true) {
        const valid = this._checkValueValidity(value);
        this.isLiveUpdate = !updateValue;
        if ((valid && normalizeValue) || !this.isLiveUpdate) { // in case that value is not valid we format it in change event
            value = this.getDisplayValueFromValue(value);
            value = this.normalizeDisplayValue(value); // transform valid values (in any format) to the correct format
        }
        let executeEvent = true;
        this.liveValue = value;
        const previousValue = this.value;
        if (updateValue) {
            this._dateTimeInput.value = value;
            this.value = this.getValueFromDisplayValue(value);
            this._updateValueState();
        }
        events.forEach(e => {
            if (!this.fireDecoratorEvent(e, { value: this.value, valid })) {
                executeEvent = false;
            }
        });
        if (!executeEvent && updateValue) {
            if (this.value !== previousValue && this.value !== this._dateTimeInput.value) {
                return; // If the value was changed in the change event, do not revert it
            }
            this._dateTimeInput.value = previousValue;
            this.value = previousValue;
        }
    }
    _updateValueState() {
        const valid = this._checkValueValidity(this.value);
        const previousValueState = this.valueState;
        this.valueState = valid ? ValueState.None : ValueState.Negative;
        const eventPrevented = !this.fireDecoratorEvent("value-state-change", { valueState: this.valueState, valid });
        if (eventPrevented) {
            this.valueState = previousValueState;
        }
    }
    getValueFromDisplayValue(value) {
        if (!this.getDisplayFormat().parse(value)) {
            return value;
        }
        return this.getValueFormat().format(this.getDisplayFormat().parse(value));
    }
    getDisplayValueFromValue(value) {
        if (!this.getValueFormat().parse(value)) {
            return value;
        }
        return this.getDisplayFormat().format(this.getValueFormat().parse(value));
    }
    /**
     * The ui5-input "submit" event handler - fire change event when the user presses enter
     * @protected
     */
    _onInputRequestSubmit() {
        if (this._internals.form) {
            submitForm(this);
        }
    }
    /**
     * The ui5-input "change" event handler - fire change event when the user focuses out of the input
     * @protected
     */
    _onInputChange(e) {
        this._updateValueAndFireEvents(e.target.value, true, ["change", "value-changed"]);
    }
    /**
     * The ui5-input "input" event handler - fire input even when the user types
     * @protected
     */
    _onInputInput(e) {
        this._updateValueAndFireEvents(e.target.value, false, ["input"], false);
    }
    /**
     * Checks if the provided value is valid and within valid range.
     * @protected
     * @param value
     */
    _checkValueValidity(value) {
        if (value === "") {
            return true;
        }
        return this.isValidValue(value) && this.isInValidRange(value);
    }
    /**
     * Checks if the provided value is valid and within valid range.
     * @protected
     * @param value
     */
    _checkDisplayValueValidity(value) {
        if (value === "") {
            return true;
        }
        return this.isValidDisplayValue(value) && this.isInValidRangeDisplayValue(value);
    }
    _click(e) {
        if (isPhone()) {
            this.responsivePopover.opener = this;
            this.responsivePopover.open = true;
            e.preventDefault(); // prevent immediate selection of any item
        }
    }
    /**
     * Checks if a value is valid against the current date format of the DatePicker.
     * @public
     * @param value A value to be tested against the current date format
     * @deprecated Use isValidValue or isValidDisplayValue instead
     */
    isValid(value) {
        if (value === "" || value === undefined) {
            return true;
        }
        return !!this.getFormat().parse(value);
    }
    /**
     * Checks if a value is valid against the current date format of the DatePicker.
     * @public
     * @param value A value to be tested against the current date format
     */
    isValidValue(value) {
        if (value === "" || value === undefined) {
            return true;
        }
        return !!this.getValueFormat().parse(value);
    }
    /**
     * Checks if a value is valid against the current date format of the DatePicker.
     * @public
     * @param value A value to be tested against the current date format
     */
    isValidDisplayValue(value) {
        if (value === "" || value === undefined) {
            return true;
        }
        return !!this.getDisplayFormat().parse(value);
    }
    /**
     * Checks if a date is between the minimum and maximum date.
     * @public
     * @param value A value to be checked
     */
    isInValidRange(value) {
        if (value === "" || value === undefined) {
            return true;
        }
        const calendarDate = this._getCalendarDateFromString(value);
        if (!calendarDate || !this._minDate || !this._maxDate) {
            return false;
        }
        return calendarDate.valueOf() >= this._minDate.valueOf() && calendarDate.valueOf() <= this._maxDate.valueOf();
    }
    isValidMin(value) {
        if (value === "" || value === undefined) {
            return true;
        }
        const calendarDate = this._getCalendarDateFromString(value);
        if (!calendarDate || !this._minDate) {
            return false;
        }
        return calendarDate.valueOf() >= this._minDate.valueOf();
    }
    isValidMax(value) {
        if (value === "" || value === undefined) {
            return true;
        }
        const calendarDate = this._getCalendarDateFromString(value);
        if (!calendarDate || !this._maxDate) {
            return false;
        }
        return calendarDate.valueOf() <= this._maxDate.valueOf();
    }
    isInValidRangeDisplayValue(value) {
        if (value === "" || value === undefined) {
            return true;
        }
        const calendarDate = this._getCalendarDateFromStringDisplayValue(value);
        if (!calendarDate || !this._minDate || !this._maxDate) {
            return false;
        }
        return calendarDate.valueOf() >= this._minDate.valueOf() && calendarDate.valueOf() <= this._maxDate.valueOf();
    }
    /**
     * The parser understands many formats, but we need one format
     * @protected
     */
    normalizeValue(value) {
        if (value === "") {
            return value;
        }
        return this.getFormat().format(this.getFormat().parse(value, true), true); // it is important to both parse and format the date as UTC
    }
    /**
     * The parser understands many formats, but we need one format
     * @protected
     */
    normalizeFormattedValue(value) {
        if (!this.getValueFormat().parse(value, true)) {
            return "";
        }
        if (value === "") {
            return value;
        }
        return this.getValueFormat().format(this.getValueFormat().parse(value, true), true); // it is important to both parse and format the date as UTC
    }
    /**
     * The parser understands many formats, but we need one format
     * @protected
     */
    normalizeDisplayValue(value) {
        if (value === "" || !this.getDisplayFormat().parse(value, true)) {
            return value;
        }
        return this.getDisplayFormat().format(this.getDisplayFormat().parse(value, true), true); // it is important to both parse and format the date as UTC
    }
    get _lastDayOfTheYear() {
        const currentYear = UI5Date.getInstance().getFullYear();
        const lastDayOfTheYear = UI5Date.getInstance(currentYear, 11, 31, 23, 59, 59);
        return this.getFormat().format(lastDayOfTheYear);
    }
    /**
     * @protected
     */
    get _placeholder() {
        if (this.placeholder) {
            return this.placeholder;
        }
        // translatable placeholder – for example "e.g. 2025-12-31"
        // @ts-expect-error getPlaceholderText is a runtime API not exposed in type definitions
        return (this.getFormat()?.getPlaceholderText(this._minDate.toLocalJSDate(), this._maxDate.toLocalJSDate()));
    }
    get _headerTitleText() {
        return this.ariaLabelText || DatePicker_1.i18nBundle.getText(DATEPICKER_MOBILE_HEADER_TITLE);
    }
    get showHeader() {
        return isPhone();
    }
    get showFooter() {
        return isPhone();
    }
    get displayValue() {
        if (!this.getValueFormat().parse(this.value, true)) {
            return this.value;
        }
        if (!this.value) {
            return "";
        }
        if (this.isLiveUpdate) {
            return this.liveValue;
        }
        return this.getDisplayFormat().format(this.getValueFormat().parse(this.value, true), true);
    }
    get accInfo() {
        const accessibleDescText = getAllAccessibleDescriptionRefTexts(this) || getEffectiveAriaDescriptionText(this) || "";
        const ariaDescription = [this.roleDescription, accessibleDescText].filter(Boolean).join(" ");
        return {
            "ariaHasPopup": "grid",
            "ariaRequired": this.required,
            "ariaLabel": this.ariaLabelText || undefined,
            "ariaDescription": ariaDescription || undefined,
        };
    }
    get ariaLabelText() {
        return getAllAccessibleNameRefTexts(this) || getEffectiveAriaLabelText(this) || getAssociatedLabelForTexts(this) || "";
    }
    get valueStateDefaultText() {
        if (this.valueState === ValueState.None) {
            return;
        }
        return this.valueStateTextMappings[this.valueState];
    }
    get valueStateTextMappings() {
        return {
            [ValueState.Positive]: DatePicker_1.i18nBundle.getText(VALUE_STATE_SUCCESS),
            [ValueState.Negative]: DatePicker_1.i18nBundle.getText(VALUE_STATE_ERROR),
            [ValueState.Critical]: DatePicker_1.i18nBundle.getText(VALUE_STATE_WARNING),
            [ValueState.Information]: DatePicker_1.i18nBundle.getText(VALUE_STATE_INFORMATION),
        };
    }
    get shouldDisplayDefaultValueStateMessage() {
        return !willShowContent(this.valueStateMessage) && this.hasValueStateText;
    }
    get hasValueStateText() {
        return this.hasValueState && this.valueState !== ValueState.Positive;
    }
    get hasValueState() {
        return this.valueState !== ValueState.None;
    }
    get openIconTitle() {
        if (this.open) {
            return DatePicker_1.i18nBundle.getText(DATEPICKER_OPEN_ICON_TITLE_OPENED);
        }
        return DatePicker_1.i18nBundle.getText(DATEPICKER_OPEN_ICON_TITLE);
    }
    get openIconName() {
        return "appointment-2";
    }
    get roleDescription() {
        return DatePicker_1.i18nBundle.getText(DATEPICKER_DATE_DESCRIPTION);
    }
    get pickerAccessibleName() {
        return DatePicker_1.i18nBundle.getText(DATEPICKER_POPOVER_ACCESSIBLE_NAME, this.ariaLabelText);
    }
    get btnCancelLabel() {
        return DatePicker_1.i18nBundle.getText(TIMEPICKER_CANCEL_BUTTON);
    }
    /**
     * Defines whether the dialog on mobile should have header
     * @private
     */
    get _shouldHideHeader() {
        return false;
    }
    /**
     * Returns the first picker depending on the CalendarPickerMode
     */
    get firstPicker() {
        const calendarPickerMode = this._calendarPickersMode;
        let firstPicker = "day";
        if (calendarPickerMode === CalendarPickersMode.YEAR) {
            firstPicker = "year";
        }
        else if (calendarPickerMode === CalendarPickersMode.MONTH_YEAR) {
            firstPicker = "month";
        }
        return firstPicker;
    }
    /**
     * Defines whether the value help icon is hidden
     * @private
     */
    get _iconMode() {
        return isDesktop() ? IconMode.Decorative : IconMode.Interactive;
    }
    _canOpenPicker() {
        return !this.disabled && !this.readonly;
    }
    get _calendarPickersMode() {
        const format = this.getFormat();
        const patternSymbolTypes = format.aFormatArray.map(patternSymbolSettings => {
            return patternSymbolSettings.type.toLowerCase();
        });
        if (patternSymbolTypes.includes("day")) {
            return CalendarPickersMode.DAY_MONTH_YEAR;
        }
        if (patternSymbolTypes.includes("month") || patternSymbolTypes.includes("monthstandalone")) {
            return CalendarPickersMode.MONTH_YEAR;
        }
        return CalendarPickersMode.YEAR;
    }
    /**
     * The user selected a new date in the calendar
     * @param e
     * @protected
     */
    onSelectedDatesChange(e) {
        e.preventDefault();
        const newValue = e.detail.selectedValues && e.detail.selectedValues[0];
        this._updateValueAndFireEvents(newValue, true, ["change", "value-changed"]);
        this._togglePicker();
    }
    /**
     * The user clicked the "month" button in the header
     */
    onHeaderShowMonthPress() {
        this._calendarCurrentPicker = "month";
    }
    /**
     * The user clicked the "year" button in the header
     */
    onHeaderShowYearPress() {
        this._calendarCurrentPicker = "year";
    }
    /**
     * Formats a Java Script date object into a string representing a locale date
     * according to the `formatPattern` property of the DatePicker instance
     * @public
     * @param date A Java Script date object to be formatted as string
     * @returns The date as string
     */
    formatValue(date) {
        return this.getValueFormat().format(date);
    }
    _togglePicker() {
        this.open = !this.open;
    }
    _toggleAndFocusInput() {
        this._togglePicker();
        this._dateTimeInput.focus();
    }
    /**
     * Currently selected date represented as a Local JavaScript Date instance.
     * Note: this getter can only be reliably used after the component is fully defined. Use dateValueAsync which resolves only when this condition is met.
     * @public
     * @default null
     * @deprecated Use dateValueAsync instead
     */
    get dateValue() {
        return this.liveValue ? this.getValueFormat().parse(this.liveValue) : this.getValueFormat().parse(this.value);
    }
    /**
     * Promise that resolves to the currently selected date represented as a Local JavaScript Date instance.
     * @public
     * @default Promise
     */
    get dateValueAsync() {
        return this.definePromise.then(() => {
            return this.dateValue;
        });
    }
    get dateValueUTC() {
        return this.liveValue ? this.getValueFormat().parse(this.liveValue, true) : this.getValueFormat().parse(this.value);
    }
    get dateValueUTCAsync() {
        return this.definePromise.then(() => {
            return this.dateValueUTC;
        });
    }
    get styles() {
        return {
            main: {
                width: "100%",
            },
        };
    }
    get type() {
        return InputType.Text;
    }
};
__decorate([
    property()
], DatePicker.prototype, "value", void 0);
__decorate([
    property()
], DatePicker.prototype, "valueState", void 0);
__decorate([
    property({ type: Boolean })
], DatePicker.prototype, "required", void 0);
__decorate([
    property({ type: Boolean })
], DatePicker.prototype, "disabled", void 0);
__decorate([
    property({ type: Boolean })
], DatePicker.prototype, "readonly", void 0);
__decorate([
    property()
], DatePicker.prototype, "placeholder", void 0);
__decorate([
    property()
], DatePicker.prototype, "name", void 0);
__decorate([
    property({ type: Boolean })
], DatePicker.prototype, "hideWeekNumbers", void 0);
__decorate([
    property({ type: Boolean })
], DatePicker.prototype, "open", void 0);
__decorate([
    property()
], DatePicker.prototype, "accessibleName", void 0);
__decorate([
    property()
], DatePicker.prototype, "accessibleNameRef", void 0);
__decorate([
    property()
], DatePicker.prototype, "accessibleDescription", void 0);
__decorate([
    property()
], DatePicker.prototype, "accessibleDescriptionRef", void 0);
__decorate([
    property({ type: Boolean })
], DatePicker.prototype, "showClearIcon", void 0);
__decorate([
    property({ type: Object })
], DatePicker.prototype, "_respPopoverConfig", void 0);
__decorate([
    property()
], DatePicker.prototype, "_calendarCurrentPicker", void 0);
__decorate([
    slot()
], DatePicker.prototype, "valueStateMessage", void 0);
__decorate([
    query("[ui5-datetime-input]")
], DatePicker.prototype, "_dateTimeInput", void 0);
__decorate([
    query("[ui5-calendar]")
], DatePicker.prototype, "_calendar", void 0);
__decorate([
    i18n("@ui5/webcomponents")
], DatePicker, "i18nBundle", void 0);
DatePicker = DatePicker_1 = __decorate([
    customElement({
        tag: "ui5-date-picker",
        languageAware: true,
        formAssociated: true,
        template: DatePickerTemplate,
        styles: [
            datePickerCss,
            ResponsivePopoverCommonCss,
            datePickerPopoverCss,
            ValueStateMessageCss,
        ],
    })
    /**
     * Fired when the input operation has finished by pressing Enter or on focusout.
     * @public
     * @param {string} value The submitted value.
     * @param {boolean} valid Indicator if the value is in correct format pattern and in valid range.
     */
    ,
    event("change", {
        bubbles: true,
        cancelable: true,
    })
    /**
     * Fired when the value of the component is changed at each key stroke.
     * @public
     * @param {string} value The submitted value.
     * @param {boolean} valid Indicator if the value is in correct format pattern and in valid range.
     */
    ,
    event("input", {
        bubbles: true,
        cancelable: true,
    })
    /**
     * Fired before the value state of the component is updated internally.
     * The event is preventable, meaning that if it's default action is
     * prevented, the component will not update the value state.
     * @public
     * @param {string} valueState The new `valueState` that will be set.
     * @param {boolean} valid Indicator if the value is in correct format pattern and in valid range.
     */
    ,
    event("value-state-change", {
        bubbles: true,
        cancelable: true,
    })
    /**
     * Fired after the component's picker is opened.
     * @since 2.4.0
     * @public
     */
    ,
    event("open")
    /**
     * Fired after the component's picker is closed.
     * @since 2.4.0
     * @public
     */
    ,
    event("close")
], DatePicker);
DatePicker.define();
export default DatePicker;
//# sourceMappingURL=DatePicker.js.map