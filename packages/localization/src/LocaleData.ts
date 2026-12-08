import type { LocaleDataType } from "./types.js";
// @ts-ignore
import LocaleDataNative from "./sap/ui/core/LocaleData.js";

const LocaleDataWrapped = LocaleDataNative as typeof LocaleDataType;
class LocaleData extends LocaleDataWrapped {}

export default LocaleData;
