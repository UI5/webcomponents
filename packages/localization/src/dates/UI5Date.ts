import type { UI5DateType } from "../types.js";
// @ts-ignore
import UI5DateNative from "../sap/ui/core/date/UI5Date.js";

const UI5DateWrapped = UI5DateNative as typeof UI5DateType;
class UI5Date extends UI5DateWrapped {}

export default UI5Date;
