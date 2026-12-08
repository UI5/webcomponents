import type { LocaleType } from "./types.js";
// @ts-ignore
import LocaleNative from "./sap/ui/core/Locale.js";

const LocaleWrapped = LocaleNative as typeof LocaleType;
class Locale extends LocaleWrapped { }

export default Locale;
