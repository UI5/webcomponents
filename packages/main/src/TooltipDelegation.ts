import getActiveElement from "@ui5/webcomponents-base/dist/util/getActiveElement.js";

/**
 * Minimal view of a `<ui5-tooltip>` the delegation needs.
 */
interface ITooltipTarget {
	id: string;
	getRootNode(): Node;
	openTooltip(): void;
	closeTooltip(): void;
	isOpen(): boolean;
	// Whether `node` is the tooltip itself or sits inside its popover. Lets the
	// delegation treat the opener and its bubble as one hover region, so moving
	// onto the bubble keeps it open and its text can be hovered/selected.
	containsNode(node: Node): boolean;
	// Whether the tooltip opts out of the touch (long-press) gesture, so an
	// opener like a link keeps its native menu on touch devices.
	readonly preventOnTouch: boolean;
}

const OPENER_ATTR = "data-ui5-has-tooltip";
const LONG_PRESS_MS = 500;
// Open/close delay on hover and keyboard focus (touch and Escape act immediately).
const HOVER_DELAY_MS = 500;

// Registered tooltips, keyed by id for opener → tooltip lookup.
const registry = new Map<string, ITooltipTarget>();

// Per-tooltip open/close timers. Keeping them per-tooltip (rather than one shared
// pair) is essential: when the pointer or focus moves from tooltip A's opener to
// tooltip B's opener, scheduling B's open must not cancel A's pending close.
const openTimers = new WeakMap<ITooltipTarget, ReturnType<typeof setTimeout>>();
const closeTimers = new WeakMap<ITooltipTarget, ReturnType<typeof setTimeout>>();

let longPressTimer: ReturnType<typeof setTimeout> | undefined;
// Opener currently carrying the inline selection-suppression styles, and its
// saved prior inline values (parallel to SUPPRESS_PROPS), so they can be cleared
// / restored when the touch gesture ends.
let suppressedOpener: HTMLElement | undefined;
let savedInlineStyles: string[] = [];
// The tooltip currently shown or pending-open; used to dismiss it when another
// opens and to close on activation/Escape.
let activeTooltip: ITooltipTarget | undefined;

// Find the nearest [data-ui5-has-tooltip] on the event's composed path. A
// document-level listener sees `event.target` retargeted to the outermost host,
// so the opener (which may live inside a component's shadow root) is only
// reachable via composedPath(), which spans all shadow boundaries.
function openerFromEvent(e: Event): HTMLElement | undefined {
	const match = e.composedPath().find(
		node => node instanceof HTMLElement && node.hasAttribute(OPENER_ATTR),
	);
	return match as HTMLElement | undefined;
}

// Resolve the tooltip an opener points at, matching root scope.
function tooltipForOpener(opener: HTMLElement): ITooltipTarget | undefined {
	const id = opener.getAttribute(OPENER_ATTR);
	if (!id) {
		return undefined;
	}
	const tooltip = registry.get(id);
	// Same-root check: the id reference resolves within the opener's root,
	// mirroring aria-describedby IDREF scoping.
	if (tooltip && tooltip.getRootNode() === opener.getRootNode()) {
		return tooltip;
	}
	return undefined;
}

// Whether `node` is or sits inside `opener` (crossing shadow boundaries).
function isWithin(node: Node, opener: HTMLElement): boolean {
	let current: Node | null = node;
	while (current) {
		if (current === opener) {
			return true;
		}
		const parent: Node | null = current.parentNode;
		current = parent instanceof ShadowRoot ? parent.host : parent;
	}
	return false;
}

// Whether the given viewport point lies within the element's border box.
function pointInRect(x: number, y: number, el: HTMLElement): boolean {
	const r = el.getBoundingClientRect();
	return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
}

// Whether the pointer still sits over the opener at the event's coordinates.
// Opening the tooltip promotes its popover to the top layer, which makes the
// browser re-hit-test and emit a spurious `mouseout` on the still-hovered opener
// (relatedTarget is unreliable here, and elementFromPoint does not descend past a
// custom element's host). Geometry is the dependable signal: if the pointer is
// still inside the opener's box, it has not left and the close must be suppressed
// — otherwise the tooltip flickers open/closed and can get stuck closed on the
// next hover.
function pointerStillOnOpener(e: MouseEvent, opener: HTMLElement): boolean {
	return pointInRect(e.clientX, e.clientY, opener);
}

// Whether there is a non-empty text selection anchored inside the opener or the
// tooltip's own bubble. Guards the open/close gestures so selecting or copying
// text (on the opener or inside the bubble) does not clear the selection by
// opening/closing the tooltip.
function hasTextSelectionWithin(opener: HTMLElement, tooltip: ITooltipTarget): boolean {
	const selection = window.getSelection();
	if (!selection || selection.isCollapsed || !selection.toString().length) {
		return false;
	}
	const anchor = selection.anchorNode;
	if (!anchor) {
		return false;
	}
	return isWithin(anchor, opener) || tooltip.containsNode(anchor);
}

// Whether the event's composed path lands on (or inside) the tooltip's own
// bubble. Used so the opener and its bubble form one hover region.
function eventOnTooltip(e: Event, tooltip: ITooltipTarget): boolean {
	return e.composedPath().some(node => node instanceof Node && tooltip.containsNode(node));
}

// Whether the mouseout leaves the opener but lands on this tooltip's bubble
// (the hover-bridge). `relatedTarget` is the element the pointer moved to.
function movingOntoTooltip(e: MouseEvent, tooltip: ITooltipTarget): boolean {
	const to = e.relatedTarget;
	return to instanceof Node && tooltip.containsNode(to);
}

// Cancel both pending timers for a single tooltip.
function clearTooltipTimers(tooltip: ITooltipTarget) {
	clearTimeout(openTimers.get(tooltip));
	clearTimeout(closeTimers.get(tooltip));
	openTimers.delete(tooltip);
	closeTimers.delete(tooltip);
}

// Close the currently active tooltip immediately (used on activation/Escape, and
// when a different tooltip is about to open).
function dismissActive() {
	if (activeTooltip) {
		clearTooltipTimers(activeTooltip);
		activeTooltip.closeTooltip();
		activeTooltip = undefined;
	}
	clearTimeout(longPressTimer);
}

function scheduleOpen(tooltip: ITooltipTarget) {
	// Moving onto a new opener dismisses the previous tooltip at once, so two
	// tooltips are never shown and the previous one cannot leak open.
	if (activeTooltip && activeTooltip !== tooltip) {
		clearTooltipTimers(activeTooltip);
		activeTooltip.closeTooltip();
	}
	clearTooltipTimers(tooltip);
	activeTooltip = tooltip;
	openTimers.set(tooltip, setTimeout(() => tooltip.openTooltip(), HOVER_DELAY_MS));
}

function scheduleClose(tooltip: ITooltipTarget) {
	clearTimeout(openTimers.get(tooltip));
	openTimers.delete(tooltip);
	clearTimeout(closeTimers.get(tooltip));
	closeTimers.set(tooltip, setTimeout(() => {
		tooltip.closeTooltip();
		if (activeTooltip === tooltip) {
			activeTooltip = undefined;
		}
	}, HOVER_DELAY_MS));
}

// Find a registered tooltip whose bubble the event lands on, if any.
function tooltipFromBubbleEvent(e: Event): ITooltipTarget | undefined {
	for (const tooltip of registry.values()) {
		if (eventOnTooltip(e, tooltip)) {
			return tooltip;
		}
	}
	return undefined;
}

const onMouseOver = (e: MouseEvent) => {
	const opener = openerFromEvent(e);
	const tooltip = opener && tooltipForOpener(opener);
	if (tooltip && opener) {
		// A live selection anchored in the opener/bubble means a drag-select is in
		// progress; opening would clear it.
		if (hasTextSelectionWithin(opener, tooltip)) {
			return;
		}
		scheduleOpen(tooltip);
		return;
	}
	// Hovering the tooltip's own bubble cancels its pending close, so the pointer
	// can rest on the bubble and select its text without it closing.
	const bubbleTooltip = tooltipFromBubbleEvent(e);
	if (bubbleTooltip) {
		clearTimeout(closeTimers.get(bubbleTooltip));
		closeTimers.delete(bubbleTooltip);
	}
};

const onMouseOut = (e: MouseEvent) => {
	const opener = openerFromEvent(e);
	const tooltip = opener && tooltipForOpener(opener);
	if (tooltip && opener) {
		// Ignore the spurious mouseout the browser fires when opening the tooltip
		// promotes its popover to the top layer; the pointer is still on the opener.
		if (pointerStillOnOpener(e, opener)) {
			return;
		}
		// Bridge: moving from the opener onto its own bubble must not close it.
		if (movingOntoTooltip(e, tooltip)) {
			return;
		}
		scheduleClose(tooltip);
		return;
	}
	// Leaving the bubble itself: close unless the pointer returns to the opener
	// (a following mouseover on the opener re-cancels the close anyway).
	const bubbleTooltip = tooltipFromBubbleEvent(e);
	if (bubbleTooltip) {
		scheduleClose(bubbleTooltip);
	}
};

// Left activation closes immediately; right button left to the browser.
const onMouseDown = (e: MouseEvent) => {
	if (e.button === 2) {
		return;
	}
	// A mousedown inside the active tooltip's bubble starts a text selection there
	// (e.g. to copy the text) — it must not dismiss the tooltip.
	if (activeTooltip && tooltipFromBubbleEvent(e) === activeTooltip) {
		return;
	}
	// A mousedown that extends/collapses a live selection anchored in the opener or
	// bubble must not dismiss either.
	const opener = openerFromEvent(e);
	const tooltip = opener && tooltipForOpener(opener);
	if (tooltip && opener && hasTextSelectionWithin(opener, tooltip)) {
		return;
	}
	dismissActive();
};

const onFocusIn = (e: Event) => {
	const opener = openerFromEvent(e);
	const tooltip = opener && tooltipForOpener(opener);
	if (!tooltip || !opener) {
		return;
	}
	// Openers delegate focus into their shadow root, so the host never matches
	// :focus-visible. Resolve the deepest active element, gate on it, and confirm
	// it is within this opener.
	const active = getActiveElement();
	if (active && isWithin(active, opener) && active.matches(":focus-visible")) {
		scheduleOpen(tooltip);
	}
};

const onFocusOut = (e: Event) => {
	const opener = openerFromEvent(e);
	const tooltip = opener && tooltipForOpener(opener);
	if (tooltip) {
		scheduleClose(tooltip);
	}
};

const onKeyDown = (e: KeyboardEvent) => {
	if (e.key === "Escape") {
		dismissActive();
		return;
	}
	// Activation closes immediately; the key still propagates.
	if (e.key === "Enter" || e.key === " ") {
		dismissActive();
	}
};

// Suppress native text selection / iOS callout on the opener for the duration of
// a touch, so a long-press opens the tooltip instead of selecting text. Applied
// as inline styles (not a CSS class): an opener may live in the light DOM or deep
// in a shadow root, and inline styles take effect in any root without needing a
// stylesheet injected there. The previous inline values are saved and restored so
// an opener that set its own `user-select` is not clobbered.
const SUPPRESS_PROPS = ["user-select", "-webkit-user-select", "-webkit-touch-callout"] as const;

function startSuppressSelection(opener: HTMLElement) {
	stopSuppressSelection();
	savedInlineStyles = SUPPRESS_PROPS.map(prop => opener.style.getPropertyValue(prop));
	SUPPRESS_PROPS.forEach(prop => opener.style.setProperty(prop, "none"));
	suppressedOpener = opener;
}

function stopSuppressSelection() {
	if (!suppressedOpener) {
		return;
	}
	SUPPRESS_PROPS.forEach((prop, i) => {
		const prev = savedInlineStyles[i];
		if (prev) {
			suppressedOpener!.style.setProperty(prop, prev);
		} else {
			suppressedOpener!.style.removeProperty(prop);
		}
	});
	suppressedOpener = undefined;
	savedInlineStyles = [];
}

const onTouchStart = (e: Event) => {
	const opener = openerFromEvent(e);
	const tooltip = opener && tooltipForOpener(opener);
	if (!tooltip || !opener) {
		return;
	}
	// Opt-out (e.g. links): leave touch to the opener's native menu — no long-press
	// and no selection suppression, so the native context menu stays available.
	if (tooltip.preventOnTouch) {
		return;
	}
	// Suppress native text selection / callout so the long-press opens the tooltip.
	startSuppressSelection(opener);
	// Dismiss any other active tooltip, then arm the long-press.
	if (activeTooltip && activeTooltip !== tooltip) {
		clearTooltipTimers(activeTooltip);
		activeTooltip.closeTooltip();
	}
	clearTimeout(longPressTimer);
	activeTooltip = tooltip;
	longPressTimer = setTimeout(() => tooltip.openTooltip(), LONG_PRESS_MS);
};

const onTouchEnd = () => {
	clearTimeout(longPressTimer);
	stopSuppressSelection();
};

// On touch devices block the native context menu/callout for openers whose
// tooltip is active (so the tooltip wins), but allow it for openers that opt out
// of touch (e.g. links), where the native menu matters more.
const onContextMenu = (e: Event) => {
	const opener = openerFromEvent(e);
	const tooltip = opener && tooltipForOpener(opener);
	if (tooltip && !tooltip.preventOnTouch) {
		e.preventDefault();
	}
};

function attach() {
	document.addEventListener("mouseover", onMouseOver);
	document.addEventListener("mouseout", onMouseOut);
	document.addEventListener("mousedown", onMouseDown);
	document.addEventListener("focusin", onFocusIn);
	document.addEventListener("focusout", onFocusOut);
	document.addEventListener("keydown", onKeyDown);
	document.addEventListener("contextmenu", onContextMenu);
	document.addEventListener("touchstart", onTouchStart);
	document.addEventListener("touchmove", onTouchEnd);
	document.addEventListener("touchend", onTouchEnd);
	document.addEventListener("touchcancel", onTouchEnd);
}

function detach() {
	document.removeEventListener("mouseover", onMouseOver);
	document.removeEventListener("mouseout", onMouseOut);
	document.removeEventListener("mousedown", onMouseDown);
	document.removeEventListener("focusin", onFocusIn);
	document.removeEventListener("focusout", onFocusOut);
	document.removeEventListener("keydown", onKeyDown);
	document.removeEventListener("contextmenu", onContextMenu);
	document.removeEventListener("touchstart", onTouchStart);
	document.removeEventListener("touchmove", onTouchEnd);
	document.removeEventListener("touchend", onTouchEnd);
	document.removeEventListener("touchcancel", onTouchEnd);
	stopSuppressSelection();
	dismissActive();
}

/**
 * Registers a tooltip and attaches the shared document listeners on the first one.
 */
function registerTooltip(tooltip: ITooltipTarget): void {
	if (registry.size === 0) {
		attach();
	}
	registry.set(tooltip.id, tooltip);
}

/**
 * Deregisters a tooltip and detaches the shared listeners once the last one is gone.
 */
function deregisterTooltip(tooltip: ITooltipTarget): void {
	if (registry.get(tooltip.id) === tooltip) {
		registry.delete(tooltip.id);
	}
	// Cancel any pending timers for the removed tooltip so they can't fire after it
	// leaves the DOM.
	clearTooltipTimers(tooltip);
	if (activeTooltip === tooltip) {
		activeTooltip = undefined;
	}
	if (registry.size === 0) {
		detach();
	}
}

export { registerTooltip, deregisterTooltip };
export type { ITooltipTarget };
