import type { DetailedHTMLProps, HTMLAttributes } from "react";

// Minimal intrinsic-element declarations so TS/Vite accept the UI5 custom
// elements used in App.tsx. This is a scratch validation app, so the props
// are loosely typed.
type UI5Element = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
	[attr: string]: unknown;
};

declare module "react" {
	namespace JSX {
		interface IntrinsicElements {
			"ui5-tooltip": UI5Element;
			"ui5-button": UI5Element;
		}
	}
}
