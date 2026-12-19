import type InputField from "./InputField.js";
import type { JsxTemplateResult } from "@ui5/webcomponents-base/dist/index.js";
type TemplateHook = () => JsxTemplateResult;
export default function InputFieldTemplate(this: InputField, hooks?: {
    preContent?: TemplateHook;
    postContent?: TemplateHook;
    popoverTemplate?: TemplateHook;
}): import("@ui5/webcomponents-base/jsx-runtime").JSX.Element;
declare function ValueStatePopover(this: InputField): import("@ui5/webcomponents-base/jsx-runtime").JSX.Element;
declare function valueStateMessage(this: InputField): import("@ui5/webcomponents-base/jsx-runtime").JSX.Element;
declare function valueStateMessageInputIcon(this: InputField): "alert" | "" | "sys-enter-2" | "error" | "information";
export { valueStateMessage, valueStateMessageInputIcon, ValueStatePopover };
