import type { CalendarUtilsType } from "./types.js";
// @ts-ignore
import CalendarUtilsNative from "./sap/ui/core/date/CalendarUtils.js";

const CalendarUtils = CalendarUtilsNative as CalendarUtilsType;

export default CalendarUtils;
