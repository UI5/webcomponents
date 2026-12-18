import UI5Element from "@ui5/webcomponents-base/dist/UI5Element.js";
import type { DefaultSlot } from "@ui5/webcomponents-base/dist/UI5Element.js";
import jsxRenderer from "@ui5/webcomponents-base/dist/renderer/JsxRenderer.js";
import customElement from "@ui5/webcomponents-base/dist/decorators/customElement.js";
import property from "@ui5/webcomponents-base/dist/decorators/property.js";
import slot from "@ui5/webcomponents-base/dist/decorators/slot-strict.js";
import event from "@ui5/webcomponents-base/dist/decorators/event-strict.js";
import ResizeHandler from "@ui5/webcomponents-base/dist/delegate/ResizeHandler.js";
import type PopoverPlacement from "./types/PopoverPlacement.js";
import type PopoverHorizontalAlign from "./types/PopoverHorizontalAlign.js";
import type PopoverVerticalAlign from "./types/PopoverVerticalAlign.js";
import { registerTooltip, deregisterTooltip } from "./TooltipDelegation.js";
import type { ITooltipTarget } from "./TooltipDelegation.js";

// Template
import TooltipTemplate from "./TooltipTemplate.js";
// Styles
import TooltipCss from "./generated/themes/Tooltip.css.js";

const OPENER_ATTR = "data-ui5-has-tooltip";

/**
 * @class
 *
 * ### Overview
 *
 * The `ui5-tooltip` shows a short, non-interactive text near an element to
 * provide supplementary information. The element it describes points at the
 * tooltip with `data-ui5-has-tooltip="<id>"` (to drive the gestures) and
 * `aria-describedby="<id>"` (for the accessible description). The tooltip text
 * is the component's text content.
 *
 * It opens on hover, keyboard focus and long-press, and closes on Escape,
 * activation or when the pointer/focus leaves.
 *
 * **Note:** Many UI5 Web Components (for example `ui5-button`) have a built-in
 * `tooltip` property. Prefer it for those components; use `ui5-tooltip` for
 * other elements.
 *
 * ### Usage
 *
 * ```html
 * <button data-ui5-has-tooltip="t1" aria-describedby="t1">Save</button>
 * <ui5-tooltip id="t1">Save the document</ui5-tooltip>
 * ```
 *
 * ### ES6 Module Import
 *
 * `import "@ui5/webcomponents/dist/Tooltip.js";`
 * @constructor
 * @extends UI5Element
 * @public
 * @since 2.29.0
 */
@customElement({
	tag: "ui5-tooltip",
	renderer: jsxRenderer,
	template: TooltipTemplate,
	styles: TooltipCss,
})
/**
 * Fired after the tooltip is opened.
 * @public
 */
@event("open")
/**
 * Fired after the tooltip is closed.
 * @public
 */
@event("close")
class Tooltip extends UI5Element implements ITooltipTarget {
	eventDetails!: {
		open: void,
		close: void,
	};

	/**
	 * Defines the placement of the tooltip relative to its opener.
	 * @default "Bottom"
	 * @public
	 */
	@property()
	placement: `${PopoverPlacement}` = "Bottom";

	/**
	 * Defines the horizontal alignment of the tooltip relative to its opener.
	 *
	 * Applies to the `Top` and `Bottom` placements.
	 * @default "Center"
	 * @public
	 */
	@property()
	horizontalAlign: `${PopoverHorizontalAlign}` = "Center";

	/**
	 * Defines the vertical alignment of the tooltip relative to its opener.
	 *
	 * Applies to the `Start` and `End` placements.
	 * @default "Center"
	 * @public
	 */
	@property()
	verticalAlign: `${PopoverVerticalAlign}` = "Center";

	/**
	 * Prevents the tooltip from opening on touch devices (the long-press gesture).
	 *
	 * Set this for openers whose native touch behavior must win — for example a
	 * link, where the long-press context menu is more important than the tooltip.
	 * @default false
	 * @public
	 */
	@property({ type: Boolean })
	preventOnTouch = false;

	/**
	 * Defines whether the tooltip is open.
	 *
	 * Setting it to `true` shows the tooltip against its opener; `false` hides it.
	 *
	 * @default false
	 * @public
	 */
	@property({ type: Boolean })
	set open(value: boolean) {
		// The @property wrapper only calls this setter when the value changes.
		if (value && !this.textContent?.trim()) {
			return;
		}
		this._open = value;
		// Reflect to the host's native popover only when connected — the reactive setter can
		// run during upgrade/teardown, when showPopover()/hidePopover() would throw.
		if (value) {
			if (this.isConnected && !this.matches(":popover-open")) {
				this.showPopover();
			}
			// Fit the text once the bubble has rendered. Not tied to the popover's open event,
			// which waits for all pending page renders.
			requestAnimationFrame(() => this._startClampTracking());
			this.fireDecoratorEvent("open");
		} else {
			if (this.isConnected && this.matches(":popover-open")) {
				this.hidePopover();
			}
			this.fireDecoratorEvent("close");
		}
	}

	get open(): boolean {
		return this._open;
	}

	/**
	 * Backing state for the `open` property.
	 * @private
	 */
	@property({ type: Boolean, noAttribute: true })
	_open = false;

	/**
	 * Defines the text of the tooltip.
	 *
	 * **Note:** Only the text is shown; HTML elements in the slot are rendered as their plain text.
	 * @public
	 */
	@slot({ type: Node, "default": true })
	text!: DefaultSlot<Node>;

	// Popover content part observed for re-fitting the text while open.
	_clampObserved?: HTMLElement;

	/**
	 * Whether `node` is this tooltip (host) or sits inside its popover. Used by the
	 * delegation to treat the opener and the tooltip bubble as one hover region.
	 * @private
	 */
	containsNode(node: Node): boolean {
		let current: Node | null = node;
		while (current) {
			if (current === this) {
				return true;
			}
			const parent: Node | null = current.parentNode;
			current = parent instanceof ShadowRoot ? parent.host : parent;
		}
		return false;
	}

	onEnterDOM(): void {
		this.setAttribute("role", "tooltip");
		// Two popovers are in play: this host is popover="manual" purely to hide itself
		// (display:none when closed, no layout footprint) — the visible bubble is the
		// inner ui5-popover rendered in the template. Both reach the top layer when open.
		this.setAttribute("popover", "manual");
		registerTooltip(this);
	}

	onExitDOM(): void {
		// Reset so a detach-while-open then re-insert does not start rendered open. Silent
		// (backing field, not the setter): teardown should not fire a close event.
		this._open = false;
		this._stopClampTracking();
		deregisterTooltip(this);
	}

	// Recompute the line-clamp when the bubble opens, and keep it in sync while open.
	_onPopoverOpen = (): void => {
		this._startClampTracking();
	};

	// The inner popover closed itself (e.g. Escape handled there); reflect it to `open`.
	_onPopoverClose = (): void => {
		this._stopClampTracking();
		this.open = false;
	};

	_startClampTracking(): void {
		// Runs async after opening; skip if the tooltip closed meanwhile.
		if (!this.open) {
			return;
		}
		this._applyTextClamp();
		window.addEventListener("resize", this._applyTextClamp);
		// The popover resizes when it repositions (new max-height); re-fit the text then.
		const content = this._getPopoverContent();
		if (content && !this._clampObserved) {
			this._clampObserved = content;
			ResizeHandler.register(content, this._applyTextClamp);
		}
	}

	_stopClampTracking(): void {
		window.removeEventListener("resize", this._applyTextClamp);
		if (this._clampObserved) {
			ResizeHandler.deregister(this._clampObserved, this._applyTextClamp);
			this._clampObserved = undefined;
		}
	}

	_getPopoverContent(): HTMLElement | null | undefined {
		return this.shadowRoot?.querySelector(".ui5-tooltip-popover")?.shadowRoot?.querySelector<HTMLElement>("[part='content']");
	}

	// Clamp the text to the whole lines that fit the space the bubble actually gets, so overflow
	// ends with an ellipsis instead of being cut mid-line; no clamp when the text fits.
	_applyTextClamp = (): void => {
		const text = this.shadowRoot?.querySelector<HTMLElement>(".ui5-tooltip-text");
		const content = this._getPopoverContent();
		if (!text || !content) {
			return;
		}
		// Measure unclamped; set again below in the same frame, so nothing flickers.
		text.style.removeProperty("--_ui5_tooltip_text_lines");
		const lineHeight = parseFloat(getComputedStyle(text).lineHeight);
		const contentStyle = getComputedStyle(content);
		// The content part shrinks to the popover's max-height, so this is the room for the text.
		const available = content.clientHeight - parseFloat(contentStyle.paddingTop) - parseFloat(contentStyle.paddingBottom);
		if (!(lineHeight > 0) || text.scrollHeight <= available + 0.5) {
			return;
		}
		const lines = Math.max(1, Math.floor(available / lineHeight));
		text.style.setProperty("--_ui5_tooltip_text_lines", `${lines}`);
	};

	// Resolve the element pointing at this tooltip within the same root.
	_getOpenerElement(): HTMLElement | null {
		const root = this.getRootNode() as Document | ShadowRoot;
		return root.querySelector?.(`[${OPENER_ATTR}="${this.id}"]`) ?? null;
	}
}

Tooltip.define();

export default Tooltip;
