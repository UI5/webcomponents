var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var DateRangePicker_1;
import customElement from "@ui5/webcomponents-base/dist/decorators/customElement.js";
import property from "@ui5/webcomponents-base/dist/decorators/property.js";
import { renderFinished } from "@ui5/webcomponents-base/dist/Render.js";
import CalendarDate from "@ui5/webcomponents-localization/dist/dates/CalendarDate.js";
import UI5Date from "@ui5/webcomponents-localization/dist/dates/UI5Date.js";
import modifyDateBy from "@ui5/webcomponents-localization/dist/dates/modifyDateBy.js";
import getTodayUTCTimestamp from "@ui5/webcomponents-localization/dist/dates/getTodayUTCTimestamp.js";
import { DATERANGE_DESCRIPTION, DATERANGEPICKER_POPOVER_ACCESSIBLE_NAME, DATERANGE_VALUE_MISSING, DATERANGE_PATTERN_MISMATCH, DATERANGE_UNDERFLOW, DATERANGE_OVERFLOW, CALENDAR_FOOTER_CANCEL_BUTTON, CALENDAR_FOOTER_OK_BUTTON, } from "./generated/i18n/i18n-defaults.js";
import DateRangePickerTemplate from "./DateRangePickerTemplate.js";
// Styles
import DateRangePickerCss from "./generated/themes/DateRangePicker.css.js";
import DatePicker from "./DatePicker.js";
import { isPhone } from "@ui5/webcomponents-base/dist/Device.js";
const DEFAULT_DELIMITER = "-";
/**
 * @class
 *
 * ### Overview
 * The DateRangePicker enables the users to enter a localized date range using touch, mouse, keyboard input, or by selecting a date range in the calendar.
 *
 * ### Usage
 * The user can enter a date by:
 * Using the calendar that opens in a popup or typing it in directly in the input field (not available for mobile devices).
 * For the `ui5-daterange-picker`:
 *
 * **Note:** Relative date values such as "today", "yesterday", or "tomorrow" are not supported.
 * Entering a relative date sets the component to an error state.
 * ### ES6 Module Import
 *
 * `import "@ui5/webcomponents/dist/DateRangePicker.js";`
 *
 * ### Keyboard Handling
 * The `ui5-daterange-picker` provides advanced keyboard handling.
 *
 * When the `ui5-daterange-picker` input field is focused the user can
 * increment or decrement respectively the range start or end date, depending on where the cursor is.
 * The following shortcuts are available:
 *
 * - [Page Down] - Decrements the corresponding day of the month by one
 * - [Shift] + [Page Down] - Decrements the corresponding month by one
 * - [Shift] + [Ctrl] + [Page Down] - Decrements the corresponding year by one
 * - [Page Up] - Increments the corresponding day of the month by one
 * - [Shift] + [Page Up] - Increments the corresponding month by one
 * - [Shift] + [Ctrl] + [Page Up] - Increments the corresponding year by one
 * @constructor
 * @extends DatePicker
 * @since 1.0.0
 * @public
 */
let DateRangePicker = DateRangePicker_1 = class DateRangePicker extends DatePicker {
    get formValidityMessage() {
        const validity = this.formValidity;
        if (validity.valueMissing) {
            // @ts-ignore oFormatOptions is a private API of DateFormat
            return DateRangePicker_1.i18nBundle.getText(DATERANGE_VALUE_MISSING, this.getFormat().oFormatOptions.pattern);
        }
        if (validity.patternMismatch) {
            // @ts-ignore oFormatOptions is a private API of DateFormat
            return DateRangePicker_1.i18nBundle.getText(DATERANGE_PATTERN_MISMATCH, this.getFormat().oFormatOptions.pattern);
        }
        if (validity.rangeUnderflow) {
            return DateRangePicker_1.i18nBundle.getText(DATERANGE_UNDERFLOW, this.minDate);
        }
        if (validity.rangeOverflow) {
            return DateRangePicker_1.i18nBundle.getText(DATERANGE_OVERFLOW, this.maxDate);
        }
        return "";
    }
    get formValidity() {
        return {
            valueMissing: this.required && !this.value,
            patternMismatch: !!this.value && !this.isValidValue(this.value),
            rangeUnderflow: !!this.value && !this.isValidMin(this.value),
            rangeOverflow: !!this.value && !this.isValidMax(this.value),
        };
    }
    get formFormattedValue() {
        const values = this._splitValueByDelimiter(this.value || "").filter(Boolean);
        if (values.length && this.name) {
            const formData = new FormData();
            for (let i = 0; i < values.length; i++) {
                formData.append(this.name, values[i]);
            }
            return formData;
        }
        return this.value;
    }
    constructor() {
        super();
        /**
        * Determines the symbol which separates the dates.
        * If not supplied, the default time interval delimiter for the current locale will be used.
        * @default "-"
        * @public
        */
        this.delimiter = "-";
        /**
         * Defines whether the component displays two months side by side in the picker popup.
         *
         * When enabled, two consecutive months are shown, making it easier to select date ranges
         * that span multiple months without the need to navigate between months.
         *
         * **Note:** On mobile devices only a single month
         * will be displayed regardless of this setting.
         *
         * @default false
         * @public
         * @since 2.22.0
         */
        this.showTwoMonths = false;
        this._prevDelimiter = null;
    }
    /**
     * Checks if a date string is a relative date (e.g. "today", "tomorrow")
     * that would be resolved by DateFormat.parseRelative().
     * Relative dates are not supported in DateRangePicker.
     * @private
     */
    _isRelativeValue(dateString, format) {
        const trimmed = dateString.trim();
        if (!trimmed) {
            return false;
        }
        const parsed = format.parse(trimmed);
        if (!parsed) {
            return false;
        }
        const formatted = format.format(parsed);
        return formatted !== trimmed;
    }
    /**
     * **Note:** The getter method is inherited and not supported. If called it will return an empty value.
     * @public
     * @default null
     */
    get dateValue() {
        return null;
    }
    /**
     * **Note:** The getter method is inherited and not supported. If called it will return an empty value.
     * @public
     * @default null
     */
    get dateValueUTC() {
        return null;
    }
    get _startDateTimestamp() {
        return this._extractFirstTimestamp(this.value);
    }
    get _endDateTimestamp() {
        return this._extractLastTimestamp(this.value);
    }
    get _tempTimestamp() {
        return this._tempValue && this.getValueFormat().parse(this._tempValue, true).getTime() / 1000; // valueformat
    }
    /**
     * Required by DatePicker.js
     * @override
     */
    get _calendarSelectionMode() {
        return "Range";
    }
    /**
     * Required by DatePicker.js - set the calendar focus on the first selected date (or today if not set)
     * @override
     */
    get _calendarTimestamp() {
        return this._tempTimestamp || this._startDateTimestamp || getTodayUTCTimestamp(this._primaryCalendarType);
    }
    /**
     * Required by DatePicker.js
     * @override
     */
    get _calendarSelectedDates() {
        if (this._tempValue) {
            return [this._tempValue];
        }
        if (this.value && this._checkValueValidity(this.value)) {
            return this._splitValueByDelimiter(this.value);
        }
        return [];
    }
    get _isPhone() {
        return isPhone();
    }
    /**
     * Returns the start date of the currently selected range as JavaScript Date instance.
     * @public
     * @default null
     */
    get startDateValue() {
        return CalendarDate.fromTimestamp(this._startDateTimestamp * 1000).toLocalJSDate();
    }
    /**
     * Returns the end date of the currently selected range as JavaScript Date instance.
     * @public
     * @default null
     */
    get endDateValue() {
        return CalendarDate.fromTimestamp(this._endDateTimestamp * 1000).toLocalJSDate();
    }
    get startValue() {
        return this._calendarSelectedDates[0] || "";
    }
    get endValue() {
        return this._calendarSelectedDates[1] || "";
    }
    get _lastDateRangeForTheCurrentYear() {
        const currentYear = UI5Date.getInstance().getFullYear();
        const lastDayOfTheYear = UI5Date.getInstance(currentYear, 11, 31, 23, 59, 59);
        const sevenDaysBeforeLastDayOfYear = UI5Date.getInstance(currentYear, 11, 24, 23, 59, 59);
        return `${this.getFormat().format(sevenDaysBeforeLastDayOfYear)} ${this._effectiveDelimiter} ${this.getFormat().format(lastDayOfTheYear)}`;
    }
    /**
     * @override
     */
    get _placeholder() {
        if (this.placeholder) {
            return this.placeholder;
        }
        const delimiter = ` ${this._effectiveDelimiter} `;
        const placeHolderFormatter = this.getFormat({
            interval: true,
            singleIntervalValue: true,
            intervalDelimiter: delimiter,
        });
        // @ts-expect-error getPlaceholderText is a runtime API not exposed in type definitions
        return placeHolderFormatter.getPlaceholderText(this._minDate.toLocalJSDate(), this._maxDate.toLocalJSDate());
    }
    get _submitDisabled() {
        return !this._startDateTimestamp || !this._endDateTimestamp;
    }
    get _cancelButtonText() {
        return DateRangePicker_1.i18nBundle.getText(CALENDAR_FOOTER_CANCEL_BUTTON);
    }
    get _okButtonText() {
        return DateRangePicker_1.i18nBundle.getText(CALENDAR_FOOTER_OK_BUTTON);
    }
    /**
     * Handles clicking on the `submit` button, within the picker`s footer in mobile devices.
     */
    _submitClick() {
        if (!this._startDateTimestamp || !this._endDateTimestamp) {
            return;
        }
        const newValue = this._buildValue(this._startDateTimestamp, this._endDateTimestamp);
        this._updateValueAndFireEvents(newValue, true, ["change", "value-changed"]);
        this._togglePicker();
    }
    /**
     * Handles clicking on the `cancel` button, within the picker`s footer,
     * that would disregard the user selection.
     */
    _cancelClick() {
        this._tempValue = "";
        this._togglePicker();
    }
    /**
     * @override
     */
    get roleDescription() {
        return DateRangePicker_1.i18nBundle.getText(DATERANGE_DESCRIPTION);
    }
    /**
     * @override
     */
    get pickerAccessibleName() {
        return DateRangePicker_1.i18nBundle.getText(DATERANGEPICKER_POPOVER_ACCESSIBLE_NAME, this.ariaLabelText);
    }
    /**
     * @override
     */
    onResponsivePopoverAfterClose() {
        this._tempValue = ""; // reset _tempValue on popover close
        super.onResponsivePopoverAfterClose();
    }
    /**
     * Checks if a value is valid against the current date format of the DatePicker.
     * @public
     * @param value A value to be tested against the current date format
     */
    isValid(value) {
        const parts = this._splitValueByDelimiter(value).filter(str => str.trim() !== "");
        if (parts.some(dateString => this._isRelativeValue(dateString, this.getFormat()))) {
            return false;
        }
        return parts.length <= 2 && parts.every(dateString => super.isValid(dateString)); // must be at most 2 dates and each must be valid
    }
    /**
     * Checks if a value is valid against the current date format of the DatePicker.
     * @public
     * @param value A value to be tested against the current date format
     */
    isValidValue(value) {
        const parts = this._splitValueByDelimiter(value).filter(str => str.trim() !== "");
        if (parts.some(dateString => this._isRelativeValue(dateString, this.getValueFormat()))) {
            return false;
        }
        return parts.length <= 2 && parts.every(dateString => super.isValidValue(dateString)); // must be at most 2 dates and each must be valid
    }
    /**
     * Checks if a value is valid against the current date format of the DatePicker.
     * @public
     * @param value A value to be tested against the current date format
     */
    isValidDisplayValue(value) {
        const parts = this._splitValueByDelimiter(value).filter(str => str.trim() !== "");
        if (parts.some(dateString => this._isRelativeValue(dateString, this.getDisplayFormat()))) {
            return false;
        }
        return parts.length <= 2 && parts.every(dateString => super.isValidDisplayValue(dateString)); // must be at most 2 dates and each must be valid
    }
    /**
     * Checks if a date is between the minimum and maximum date.
     * @public
     * @param value A value to be checked
     */
    isInValidRange(value) {
        const parts = this._splitValueByDelimiter(value).filter(str => str.trim() !== "");
        return parts.length <= 2 && parts.every(dateString => super.isInValidRange(dateString));
    }
    isValidMin(value) {
        const parts = this._splitValueByDelimiter(value).filter(str => str.trim() !== "");
        return parts.length <= 2 && parts.every(dateString => super.isValidMin(dateString));
    }
    isValidMax(value) {
        const parts = this._splitValueByDelimiter(value).filter(str => str.trim() !== "");
        return parts.length <= 2 && parts.every(dateString => super.isValidMax(dateString));
    }
    /**
     * Extract both dates as timestamps, flip if necessary, and build (which will use the desired format so we enforce the format too)
     * @override
     */
    normalizeValue(value) {
        const firstDateTimestamp = this._extractFirstTimestamp(value);
        const lastDateTimestamp = this._extractLastTimestamp(value);
        if (firstDateTimestamp && lastDateTimestamp && firstDateTimestamp > lastDateTimestamp) { // if both are timestamps (not undefined), flip if necessary
            return this._buildValue(lastDateTimestamp, firstDateTimestamp);
        }
        return this._buildValue(firstDateTimestamp, lastDateTimestamp);
    }
    /**
     * The parser understands many formats, but we need one format
     * @override
     * @protected
     */
    normalizeDisplayValue(value) {
        const values = this._splitValueByDelimiter(value);
        const firstDateTimestamp = this._exctractDisplayTimestamp(values[0]);
        const lastDateTimestamp = this._exctractDisplayTimestamp(values[1]);
        if (!firstDateTimestamp || !lastDateTimestamp) {
            return value;
        }
        if (firstDateTimestamp && lastDateTimestamp && firstDateTimestamp > lastDateTimestamp) { // if both are timestamps (not undefined), flip if necessary
            return this._buildDisplayValue(lastDateTimestamp, firstDateTimestamp);
        }
        return this._buildDisplayValue(firstDateTimestamp, lastDateTimestamp);
    }
    /**
     * @override
     */
    getValueFromDisplayValue(value) {
        const values = this._splitValueByDelimiter(value);
        const firstTimestamp = this._exctractDisplayTimestamp(values[0]);
        const lastTimestamp = this._exctractDisplayTimestamp(values[1]);
        if (!firstTimestamp || !lastTimestamp) {
            return value;
        }
        return this._buildValue(firstTimestamp, lastTimestamp);
    }
    /**
     * @override
     */
    onSelectedDatesChange(event) {
        event.preventDefault(); // never let the calendar update its own dates, the parent component controls them
        const values = event.detail.selectedValues;
        if (values.length === 0) {
            return;
        }
        if (values.length === 1) { // Do nothing until the user selects 2 dates, we don't change any state at all for one date
            this._tempValue = values[0];
            return;
        }
        const newValue = this._buildValue(event.detail.selectedDates[0], event.detail.selectedDates[1]); // the value will be normalized so we don't need to order them here
        if (!this._isPhone) { // on desktop we update the value immediately, on mobile we wait for the user to confirm the selection with the "OK" button
            this._updateValueAndFireEvents(newValue, true, ["change", "value-changed"]);
            this._togglePicker();
        }
        else {
            this._updateValueAndFireEvents(newValue, true, ["value-changed"]); // fire value-changed immediately on mobile so the app can react to the change (e.g. update the input field), but wait with firing "change" until the user clicks "OK"
        }
    }
    /**
     * @override
     */
    async _modifyDateValue(amount, unit, preserveDate) {
        if (!this._endDateTimestamp) { // If empty or only one date -> treat as datepicker entirely
            return super._modifyDateValue(amount, unit, preserveDate);
        }
        let caretPos = this._dateTimeInput.getCaretPosition(); // caret position is always number for input of type text;
        let newValue;
        if (caretPos <= this.value.indexOf(this._effectiveDelimiter)) { // The user is focusing the first date -> change it and keep the second date
            const startDateModified = modifyDateBy(CalendarDate.fromTimestamp(this._startDateTimestamp * 1000), amount, unit, preserveDate, this._minDate, this._maxDate);
            const newStartDateTimestamp = startDateModified.valueOf() / 1000;
            if (newStartDateTimestamp > this._endDateTimestamp) { // dates flipped -> move the caret to the same position but on the last date
                caretPos += Math.ceil(this.value.length / 2);
            }
            newValue = this._buildValue(newStartDateTimestamp, this._endDateTimestamp); // the value will be normalized so we don't try to order them here
        }
        else {
            const endDateModified = modifyDateBy(CalendarDate.fromTimestamp(this._endDateTimestamp * 1000), amount, unit, preserveDate, this._minDate, this._maxDate);
            const newEndDateTimestamp = endDateModified.valueOf() / 1000;
            newValue = this._buildValue(this._startDateTimestamp, newEndDateTimestamp); // the value will be normalized so we don't try to order them here
            if (newEndDateTimestamp < this._startDateTimestamp) { // dates flipped -> move the caret to the same position but on the first date
                caretPos -= Math.ceil(this.value.length / 2);
            }
        }
        this._updateValueAndFireEvents(newValue, true, ["change", "value-changed"]);
        await renderFinished();
        this._dateTimeInput.setCaretPosition(caretPos); // Return the caret to the previous (or the adjusted, if dates flipped) position after rendering
    }
    get _effectiveDelimiter() {
        return this.delimiter || DEFAULT_DELIMITER;
    }
    _getIntervalValueFormat() {
        const delimiter = ` ${this._prevDelimiter || this._effectiveDelimiter} `;
        return this.getValueFormat({
            interval: true,
            singleIntervalValue: true,
            intervalDelimiter: delimiter,
        });
    }
    _getIntervalDisplayFormat() {
        const delimiter = ` ${this._effectiveDelimiter} `;
        return this.getDisplayFormat({
            interval: true,
            singleIntervalValue: true,
            intervalDelimiter: delimiter,
        });
    }
    _splitValueByDelimiter(value) {
        const valuesArray = [];
        const partsArray = value.split(this._prevDelimiter || this._effectiveDelimiter);
        // if format successfully parse the value, the value contains only single date
        if (this.getValueFormat().parse(value)) {
            valuesArray[0] = partsArray.join(this._effectiveDelimiter);
            valuesArray[1] = "";
        }
        else {
            valuesArray[0] = partsArray.slice(0, partsArray.length / 2).join(this._effectiveDelimiter);
            valuesArray[1] = partsArray.slice(partsArray.length / 2).join(this._effectiveDelimiter);
        }
        return valuesArray;
    }
    /**
     * The parser understands many formats, but we need one format
     * @protected
     */
    normalizeFormattedValue(value) {
        if (value === "") {
            return value;
        }
        const normalizedValue = this._buildValue(this._extractFirstTimestamp(value), this._extractLastTimestamp(value));
        return normalizedValue || value;
    }
    /**
     * Returns a UTC timestamp, representing the first date in the value string or undefined if the value is empty
     * @private
     */
    _extractFirstTimestamp(value) {
        if (!value || !this._checkValueValidity(value)) {
            return undefined;
        }
        const parsedDates = this._getIntervalValueFormat().parse(value, true);
        if (!parsedDates || !parsedDates[0]) {
            return undefined;
        }
        return parsedDates[0].getTime() / 1000;
    }
    /**
     * Returns a UTC timestamp, representing the last date in the value string or undefined if the value is empty or there is just one date
     * @private
     */
    _extractLastTimestamp(value) {
        if (!value || !this._checkValueValidity(value)) {
            return undefined;
        }
        const rawDelimiter = (this._prevDelimiter || this._effectiveDelimiter).trim();
        const spacedDelimiter = ` ${rawDelimiter} `;
        const parsedDates = this._getIntervalValueFormat().parse(value, true);
        if (!parsedDates || parsedDates[0] === null) {
            return undefined;
        }
        // singleIntervalValue may collapse same-start-end to [date, null]; restore from spaced delimiter presence
        const lastDate = parsedDates[1] ?? (value.includes(spacedDelimiter) ? parsedDates[0] : null);
        return lastDate ? lastDate.getTime() / 1000 : undefined;
    }
    _exctractDisplayTimestamp(value) {
        if (!value || !this._checkDisplayValueValidity(value)) {
            return undefined;
        }
        if (value) {
            const parsedDate = this.getDisplayFormat().parse(value, true);
            return parsedDate.getTime() / 1000;
        }
    }
    /**
     * Builds a string value out of two UTC timestamps - this method is the counterpart to _extractFirstTimestamp/_extractLastTimestamp
     * @private
     */
    _buildValue(firstDateTimestamp, lastDateTimestamp) {
        this._prevDelimiter = this._effectiveDelimiter;
        if (firstDateTimestamp) {
            const firstDate = UI5Date.getInstance(firstDateTimestamp * 1000);
            const firstDateString = this._getIntervalValueFormat().format([firstDate, null], true);
            if (!lastDateTimestamp) {
                return firstDateString;
            }
            const lastDate = UI5Date.getInstance(lastDateTimestamp * 1000);
            const lastDateString = this._getIntervalValueFormat().format([lastDate, null], true);
            return `${firstDateString} ${this._effectiveDelimiter} ${lastDateString}`;
        }
        return "";
    }
    /**
     * Builds a string value out of two UTC timestamps - this method is the counterpart to _extractFirstTimestamp/_extractLastTimestamp
     * @private
     */
    _buildDisplayValue(firstDateTimestamp, lastDateTimestamp) {
        this._prevDelimiter = this._effectiveDelimiter;
        if (firstDateTimestamp) {
            const firstDate = UI5Date.getInstance(firstDateTimestamp * 1000);
            const firstDateString = this._getIntervalDisplayFormat().format([firstDate, null], true);
            if (!lastDateTimestamp) {
                return firstDateString;
            }
            const lastDate = UI5Date.getInstance(lastDateTimestamp * 1000);
            const lastDateString = this._getIntervalDisplayFormat().format([lastDate, null], true);
            return `${firstDateString} ${this._effectiveDelimiter} ${lastDateString}`;
        }
        return "";
    }
    getDisplayValueFromValue(value) {
        if (this.isLiveUpdate) {
            return value;
        }
        const displayValue = this._buildDisplayValue(this._extractFirstTimestamp(value), this._extractLastTimestamp(value));
        return displayValue || value;
    }
    get displayValue() {
        if (!this.value) {
            return "";
        }
        return this.getDisplayValueFromValue(this.value);
    }
};
__decorate([
    property()
], DateRangePicker.prototype, "delimiter", void 0);
__decorate([
    property({ type: Boolean })
], DateRangePicker.prototype, "showTwoMonths", void 0);
__decorate([
    property()
], DateRangePicker.prototype, "_tempValue", void 0);
DateRangePicker = DateRangePicker_1 = __decorate([
    customElement({
        tag: "ui5-daterange-picker",
        styles: [DatePicker.styles, DateRangePickerCss],
        template: DateRangePickerTemplate,
    })
], DateRangePicker);
DateRangePicker.define();
export default DateRangePicker;
//# sourceMappingURL=DateRangePicker.js.map