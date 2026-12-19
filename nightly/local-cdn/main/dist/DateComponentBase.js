var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import UI5Element from "@ui5/webcomponents-base/dist/UI5Element.js";
import jsxRenderer from "@ui5/webcomponents-base/dist/renderer/JsxRenderer.js";
import customElement from "@ui5/webcomponents-base/dist/decorators/customElement.js";
import property from "@ui5/webcomponents-base/dist/decorators/property.js";
import i18n from "@ui5/webcomponents-base/dist/decorators/i18n.js";
import { getCalendarType, getSecondaryCalendarType } from "@ui5/webcomponents-base/dist/config/CalendarType.js";
import DateFormat from "@ui5/webcomponents-localization/dist/DateFormat.js";
import getCachedLocaleDataInstance from "@ui5/webcomponents-localization/dist/getCachedLocaleDataInstance.js";
import getLocale from "@ui5/webcomponents-base/dist/locale/getLocale.js";
import CalendarDate from "@ui5/webcomponents-localization/dist/dates/CalendarDate.js";
import { getMaxCalendarDate, getMinCalendarDate } from "@ui5/webcomponents-localization/dist/dates/ExtremeDates.js";
import UI5Date from "@ui5/webcomponents-localization/dist/dates/UI5Date.js";
/**
 * @class
 *
 * Abstract class that provides common functionality for date-related components (day picker, month picker, year picker, calendar, date picker, date range picker, date time picker)
 * This includes:
 *  - "languageAware: true" metadata setting, CLDR fetch and i18n initialization
 *  - common properties (primaryCalendar, minDate, maxDate and formatPattern) declaration and methods that operate on them
 *  - additional common methods
 * @constructor
 * @abstract
 * @extends UI5Element
 * @public
 */
let DateComponentBase = class DateComponentBase extends UI5Element {
    constructor() {
        super();
        /**
         * Determines the minimum date available for selection.
         *
         * **Note:** If the formatPattern property is not set, the minDate value must be provided in the ISO date format (yyyy-MM-dd).
         * @default ""
         * @since 1.0.0
         * @public
         */
        this.minDate = "";
        /**
         * Determines the maximum date available for selection.
         *
         * **Note:** If the formatPattern property is not set, the maxDate value must be provided in the ISO date format (yyyy-MM-dd).
         * @default ""
         * @since 1.0.0
         * @public
         */
        this.maxDate = "";
        /**
         * Defines how to calculate calendar weeks and first day of the week.
         * If not set, the calendar will be displayed according to the currently set global configuration.
         * @default "Default"
         * @since 2.2.0
         * @public
         */
        this.calendarWeekNumbering = "Default";
    }
    get _primaryCalendarType() {
        const localeData = getCachedLocaleDataInstance(getLocale());
        return this.primaryCalendarType || getCalendarType() || localeData.getPreferredCalendarType();
    }
    get _secondaryCalendarType() {
        return this.secondaryCalendarType || getSecondaryCalendarType();
    }
    get _minDate() {
        const key = `${this.minDate}__${this._primaryCalendarType}`;
        if (!this._cachedMinDate || this._cachedMinDate.key !== key) {
            const parsed = this.minDate ? this._getMinMaxCalendarDateFromString(this.minDate) : undefined;
            this._cachedMinDate = { key, value: parsed || getMinCalendarDate(this._primaryCalendarType) };
        }
        return this._cachedMinDate.value;
    }
    get _maxDate() {
        const key = `${this.maxDate}__${this._primaryCalendarType}`;
        if (!this._cachedMaxDate || this._cachedMaxDate.key !== key) {
            const parsed = this.maxDate ? this._getMinMaxCalendarDateFromString(this.maxDate) : undefined;
            this._cachedMaxDate = { key, value: parsed || getMaxCalendarDate(this._primaryCalendarType) };
        }
        return this._cachedMaxDate.value;
    }
    get _formatPattern() {
        return this.formatPattern || this.valueFormat; // get from config
    }
    get _isPattern() {
        return this._formatPattern !== "medium" && this._formatPattern !== "short" && this._formatPattern !== "long";
    }
    get _isValueFormatPattern() {
        return this._valueFormat !== "medium" && this._valueFormat !== "short" && this._valueFormat !== "long";
    }
    get _isDisplayFormatPattern() {
        return this._displayFormat !== "medium" && this._displayFormat !== "short" && this._displayFormat !== "long";
    }
    get initialFocusId() {
        return `${this._id}-calendar`;
    }
    get hasSecondaryCalendarType() {
        return !!this._secondaryCalendarType && this._secondaryCalendarType !== this._primaryCalendarType;
    }
    _getMinMaxCalendarDateFromString(date) {
        if (this.getFormat().parse(date)) {
            return this._getCalendarDateFromString(date);
        }
        const jsDate = this.getISOFormat().parse(date);
        if (jsDate) {
            return CalendarDate.fromLocalJSDate(jsDate, this._primaryCalendarType);
        }
    }
    _getCalendarDateFromString(value) {
        const jsDate = this.getValueFormat().parse(value);
        if (jsDate) {
            return CalendarDate.fromLocalJSDate(jsDate, this._primaryCalendarType);
        }
    }
    _getCalendarDateFromStringDisplayValue(value) {
        const jsDate = this.getDisplayFormat().parse(value);
        if (jsDate) {
            return CalendarDate.fromLocalJSDate(jsDate, this._primaryCalendarType);
        }
    }
    _getTimeStampFromString(value) {
        const calDate = this._getCalendarDateFromString(value);
        if (calDate) {
            return calDate.toUTCJSDate().valueOf();
        }
    }
    _getStringFromTimestamp(timestamp) {
        if (!timestamp) {
            return "";
        }
        const localDate = UI5Date.getInstance(timestamp);
        return this.getFormat().format(localDate, true);
    }
    _getDisplayStringFromTimestamp(timestamp) {
        if (!timestamp) {
            return "";
        }
        const localDate = UI5Date.getInstance(timestamp);
        return this.getDisplayFormat().format(localDate, true);
    }
    _getValueStringFromTimestamp(timestamp) {
        if (!timestamp) {
            return "";
        }
        const localDate = UI5Date.getInstance(timestamp);
        return this.getValueFormat().format(localDate, true);
    }
    getFormat(formatOptions) {
        const base = {
            strictParsing: true,
            calendarType: this._primaryCalendarType,
            ...formatOptions,
        };
        return this._isPattern
            ? DateFormat.getDateInstance({ ...base, pattern: this._formatPattern })
            : DateFormat.getDateInstance({ ...base, style: this._formatPattern });
    }
    get _displayFormat() {
        if (this.displayFormat) {
            return this.displayFormat;
        }
        return this._formatPattern;
    }
    get _valueFormat() {
        if (this.valueFormat) {
            return this.valueFormat;
        }
        if (this._formatPattern) {
            return this._formatPattern;
        }
        return "";
    }
    _getIsoDateFormatOptions() {
        return {
            strictParsing: true,
            pattern: "yyyy-MM-dd",
            calendarType: this._primaryCalendarType,
        };
    }
    getDisplayFormat(formatOptions) {
        return this._isDisplayFormatPattern
            ? DateFormat.getDateInstance({
                strictParsing: true,
                pattern: this._displayFormat,
                calendarType: this._primaryCalendarType,
                ...formatOptions,
            })
            : DateFormat.getDateInstance({
                strictParsing: true,
                style: this._displayFormat,
                calendarType: this._primaryCalendarType,
                ...formatOptions,
            });
    }
    getValueFormat(formatOptions) {
        if (!this._valueFormat) {
            return formatOptions
                ? DateFormat.getDateInstance({ ...this._getIsoDateFormatOptions(), ...formatOptions })
                : this.getISOFormat();
        }
        return this._isValueFormatPattern
            ? DateFormat.getDateInstance({
                strictParsing: true,
                pattern: this._valueFormat,
                calendarType: this._primaryCalendarType,
                ...formatOptions,
            })
            : DateFormat.getDateInstance({
                strictParsing: true,
                style: this._valueFormat,
                calendarType: this._primaryCalendarType,
                ...formatOptions,
            });
    }
    getISOFormat() {
        if (!this._isoFormatInstance) {
            this._isoFormatInstance = DateFormat.getDateInstance(this._getIsoDateFormatOptions());
        }
        return this._isoFormatInstance;
    }
};
__decorate([
    property()
], DateComponentBase.prototype, "primaryCalendarType", void 0);
__decorate([
    property()
], DateComponentBase.prototype, "secondaryCalendarType", void 0);
__decorate([
    property()
], DateComponentBase.prototype, "formatPattern", void 0);
__decorate([
    property()
], DateComponentBase.prototype, "displayFormat", void 0);
__decorate([
    property()
], DateComponentBase.prototype, "valueFormat", void 0);
__decorate([
    property()
], DateComponentBase.prototype, "minDate", void 0);
__decorate([
    property()
], DateComponentBase.prototype, "maxDate", void 0);
__decorate([
    property()
], DateComponentBase.prototype, "calendarWeekNumbering", void 0);
__decorate([
    i18n("@ui5/webcomponents")
], DateComponentBase, "i18nBundle", void 0);
DateComponentBase = __decorate([
    customElement({
        languageAware: true,
        cldr: true,
        renderer: jsxRenderer,
    })
], DateComponentBase);
export default DateComponentBase;
//# sourceMappingURL=DateComponentBase.js.map