import type Locale from "@ui5/webcomponents-base/dist/locale/Locale.js";
import type { LocaleType } from "./types.js";
import LocaleData from "./LocaleData.js";

const cache = new Map<Locale, LocaleData>();

const getCachedLocaleDataInstance = (locale: Locale) => {
	if (!cache.has(locale)) {
		// eslint-disable-next-line @typescript-eslint/no-unsafe-argument
		cache.set(locale, new LocaleData(locale as unknown as LocaleType));
	}

	return cache.get(locale)!;
};

export default getCachedLocaleDataInstance;
