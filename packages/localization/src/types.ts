// Inline type declarations for SAP OpenUI5 types used by localization wrappers.
// Declared here to avoid leaking "sap/" module paths to consumers of this package.
/* eslint-disable max-classes-per-file */

export declare enum CalendarType {
	Buddhist = "Buddhist",
	Gregorian = "Gregorian",
	Islamic = "Islamic",
	Japanese = "Japanese",
	Persian = "Persian",
}

export declare enum CalendarWeekNumbering {
	Default = "Default",
	ISO_8601 = "ISO_8601",
	MiddleEastern = "MiddleEastern",
	WesternTraditional = "WesternTraditional",
}

export declare class LocaleType {
	constructor(sLocale: string);
	getLanguage(): string;
	getRegion(): string | null;
	getScript(): string | null;
	getVariant(): string | null;
	getVariants(): string[];
	getExtension(): string | null;
	getExtensions(): string[];
	getPrivateUse(): string;
	getPrivateUseSubtags(): string[];
	hasPrivateUseSubtag(sSubtag: string): boolean;
	toString(): string;
}

export declare class LocaleDataType {
	constructor(oLocale: LocaleType);
	getOrientation(): string;
	getLanguages(): Record<string, string>;
	getScripts(): Record<string, string>;
	getTerritories(): Record<string, string>;
	getMonths(sWidth: string, sSeason?: CalendarType | keyof typeof CalendarType): string[];
	getMonthsStandAlone(sWidth: string, sSeason?: CalendarType | keyof typeof CalendarType): string[];
	getDays(sWidth: string, sSeason?: CalendarType | keyof typeof CalendarType): string[];
	getDaysStandAlone(sWidth: string, sSeason?: CalendarType | keyof typeof CalendarType): string[];
	getQuarters(sWidth: string, sSeason?: CalendarType | keyof typeof CalendarType): string[];
	getDayPeriods(sWidth: string): string[];
	getDatePattern(sStyle: string, sSeason?: CalendarType | keyof typeof CalendarType): string;
	getTimePattern(sStyle: string, sSeason?: CalendarType | keyof typeof CalendarType): string;
	getDateTimePattern(sStyle: string, sSeason?: CalendarType | keyof typeof CalendarType): string;
	getCombinedDateTimePattern(sDateStyle: string, sTimeStyle: string, sSeason?: CalendarType | keyof typeof CalendarType): string;
	getCustomDateTimePattern(sSkeleton: string, sSeason?: CalendarType | keyof typeof CalendarType): string;
	getIntervalPattern(sId: string, sSeason?: CalendarType | keyof typeof CalendarType): string;
	getCombinedIntervalPattern(sPattern: string, sSeason?: CalendarType | keyof typeof CalendarType): string;
	getDefaultCalendarName(): string;
	getEras(sWidth: string, sSeason?: CalendarType | keyof typeof CalendarType): string[];
	getFirstDayOfWeek(): number;
	getWeekendStart(): number;
	getWeekendEnd(): number;
	getPreferredCalendarType(): CalendarType | keyof typeof CalendarType;
	getPreferredHourSymbol(): string;
	getPluralCategories(): string[];
	getPluralCategory(sNumber: string | number): string;
	getDecimalPattern(): string;
	getScientificPattern(): string;
	getPercentPattern(): string;
	getMiscPattern(sName: string): string;
	getNumberSymbol(sType: string): string;
	getDecimalSigns(): string[];
	getAbsolutePreference(): string;
	getRelativePatterns(aPatterns: string[], sScale: string): object;
	getRelativePattern(sScale: string, iDiff: number, bFuture?: boolean, sStyle?: string): string;
	getRelativeSecond(iDiff: number, sStyle?: string): string;
	getRelativeMinute(iDiff: number, sStyle?: string): string;
	getRelativeHour(iDiff: number, sStyle?: string): string;
	getRelativeDay(iDiff: number, sStyle?: string): string;
	getRelativeWeek(iDiff: number, sStyle?: string): string;
	getRelativeMonth(iDiff: number, sStyle?: string): string;
	getRelativeYear(iDiff: number, sStyle?: string): string;
	getDisplayName(sType: string, sSeason?: CalendarType | keyof typeof CalendarType): string;
	getLenientNumberSymbols(sType: string): string;
	getCalendarWeek(sStyle: string, iWeekNumber: number): string;
	getTimezoneTranslations(): Record<string, string | Record<string, string>>;
	getInstance(oLocale?: LocaleType): LocaleDataType;
}

export declare class DateFormatType {
	protected constructor();
	static getDateInstance(oFormatOptions?: object, oLocale?: LocaleType): DateFormatType;
	static getDateInstance(oLocale?: LocaleType): DateFormatType;
	static getDateTimeInstance(oFormatOptions?: object, oLocale?: LocaleType): DateFormatType;
	static getDateTimeInstance(oLocale?: LocaleType): DateFormatType;
	static getTimeInstance(oFormatOptions?: object, oLocale?: LocaleType): DateFormatType;
	static getTimeInstance(oLocale?: LocaleType): DateFormatType;
	format(vJSDate: Date | Date[], bUTC?: boolean): string;
	parse(sValue: string, bUTC?: boolean, bStrict?: boolean): Date | Date[] | object;
	parseRelative(sValue: string, bUTC?: boolean): object | null;
}

export declare class NumberFormatType {
	protected constructor();
	static getInstance(oFormatOptions?: object, oLocale?: LocaleType): NumberFormatType;
	static getFloatInstance(oFormatOptions?: object, oLocale?: LocaleType): NumberFormatType;
	static getIntegerInstance(oFormatOptions?: object, oLocale?: LocaleType): NumberFormatType;
	static getCurrencyInstance(oFormatOptions?: object, oLocale?: LocaleType): NumberFormatType;
	static getPercentInstance(oFormatOptions?: object, oLocale?: LocaleType): NumberFormatType;
	static getUnitInstance(oFormatOptions?: object, oLocale?: LocaleType): NumberFormatType;
	format(vValue: number | string, sMeasure?: string): string;
	parse(sValue: string): number | string | string[];
}

export interface CalendarUtilsType {
	getWeekConfigurationValues(
		sCalendarWeekNumbering?: CalendarWeekNumbering | keyof typeof CalendarWeekNumbering,
		oLocale?: LocaleType
	): { firstDayOfWeek: number; minimalDaysInFirstWeek: number } | undefined;
}

export declare class UI5DateType extends Date {
	protected constructor();
	static getInstance(
		vYearOrValue?: number | string | Date | UI5DateType | null,
		vMonthIndex?: number | string,
		vDay?: number | string,
		vHours?: number | string,
		vMinutes?: number | string,
		vSeconds?: number | string,
		vMilliseconds?: number | string
	): Date | UI5DateType;
}
