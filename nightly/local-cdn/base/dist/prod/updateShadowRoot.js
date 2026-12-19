"use strict";import r from"./theming/getConstructableStyle.js";import{getComponentStyles as s}from"./theming/componentStyles.js";const n=o=>{const e=o.constructor,t=o.shadowRoot;if(!t){console.warn("There is no shadow root to update");return}t.adoptedStyleSheets=[s(),...r(e),...o.additionalStyleSheets],e.renderer(o,t)};export default n;
//# sourceMappingURL=updateShadowRoot.js.map
