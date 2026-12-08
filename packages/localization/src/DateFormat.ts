import type { DateFormatType, CalendarType, CalendarWeekNumbering } from "./types.js";
// @ts-ignore
import DateFormatNative from "./sap/ui/core/format/DateFormat.js";
import getLocale from "@ui5/webcomponents-base/dist/locale/getLocale.js";
import LocaleWrapped from "./Locale.js";

type DateFormatOptions = {
	calendarWeekNumbering?: CalendarWeekNumbering | keyof typeof CalendarWeekNumbering;
	firstDayOfWeek?: int;
	minimalDaysInFirstWeek?: int;
	format?: string;
	pattern?: string;
	style?: string;
	strictParsing?: boolean;
	relative?: boolean;
	relativeRange?: int[];
	relativeScale?: string;
	relativeStyle?: string;
	interval?: boolean;
	intervalDelimiter?: string;
	singleIntervalValue?: boolean;
	UTC?: boolean;
	calendarType?: CalendarType | keyof typeof CalendarType;
};

const DateFormatWrapped = DateFormatNative as typeof DateFormatType;

const _dateFormatCache = new Map<string, DateFormat>();

class DateFormat extends DateFormatWrapped {
	static getDateInstance(oFormatOptions?: DateFormatOptions, oLocale?: LocaleWrapped): DateFormat;
	static getDateInstance(oLocale?: LocaleWrapped): DateFormat;
	static getDateInstance(oFormatOptionsOrLocale?: DateFormatOptions | LocaleWrapped, oLocale?: LocaleWrapped): DateFormat {
		const locale = oLocale ?? new LocaleWrapped(getLocale().toString());

		if (oFormatOptionsOrLocale instanceof LocaleWrapped) {
			return DateFormatWrapped.getDateInstance(undefined, oFormatOptionsOrLocale) as DateFormat;
		}

		const cacheKey = `${JSON.stringify(oFormatOptionsOrLocale ?? {})}__${String(locale)}`;
		let instance = _dateFormatCache.get(cacheKey);
		if (!instance) {
			instance = DateFormatWrapped.getDateInstance(oFormatOptionsOrLocale, locale) as DateFormat;
			_dateFormatCache.set(cacheKey, instance);
		}
		return instance;
	}

	static getDateTimeInstance(oFormatOptions?: DateFormatOptions, oLocale?: LocaleWrapped): DateFormat;
	static getDateTimeInstance(oLocale?: LocaleWrapped): DateFormat;
	static getDateTimeInstance(oFormatOptionsOrLocale?: DateFormatOptions | LocaleWrapped, oLocale?: LocaleWrapped): DateFormat {
		const locale = oLocale ?? new LocaleWrapped(getLocale().toString());
		if (oFormatOptionsOrLocale instanceof LocaleWrapped) {
			return DateFormatWrapped.getDateTimeInstance(undefined, oFormatOptionsOrLocale) as DateFormat;
		}
		return DateFormatWrapped.getDateTimeInstance(oFormatOptionsOrLocale, locale) as DateFormat;
	}

	static getTimeInstance(oFormatOptions?: DateFormatOptions, oLocale?: LocaleWrapped): DateFormat;
	static getTimeInstance(oLocale?: LocaleWrapped): DateFormat;
	static getTimeInstance(oFormatOptionsOrLocale?: DateFormatOptions | LocaleWrapped, oLocale?: LocaleWrapped): DateFormat {
		const locale = oLocale ?? new LocaleWrapped(getLocale().toString());
		if (oFormatOptionsOrLocale instanceof LocaleWrapped) {
			return DateFormatWrapped.getTimeInstance(undefined, oFormatOptionsOrLocale) as DateFormat;
		}
		return DateFormatWrapped.getTimeInstance(oFormatOptionsOrLocale, locale) as DateFormat;
	}

	format(vJSDate: Date | Date[], bUTC?: boolean): string {
		return super.format(vJSDate, bUTC);
	}

	parse(sValue: string, bUTC?: boolean, bStrict?: boolean): Date | Date[] {
		return super.parse(sValue, bUTC, bStrict) as Date | Date[];
	}

	parseRelative(sValue: string, bUTC?: boolean): object | null {
		return (this as any).__proto__.parseRelative.call(this, sValue, bUTC);
	}
}

export type { DateFormatOptions };
export default DateFormat;
