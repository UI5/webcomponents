import type { NumberFormatType } from "./types.js";
// @ts-ignore
import NumberFormatNative from "./sap/ui/core/format/NumberFormat.js";

const NumberFormatWrapped = NumberFormatNative as typeof NumberFormatType;
class NumberFormat extends NumberFormatWrapped {}

export default NumberFormat;
