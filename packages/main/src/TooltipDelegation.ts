import getActiveElement from "@ui5/webcomponents-base/dist/util/getActiveElement.js";

/**
 * Minimal view of a `<ui5-tooltip>` the delegation needs.
 */
interface ITooltipTarget {
	id: string;
	getRootNode(): Node;
	open: boolean;
	// Whether `node` is the tooltip or sits inside its bubble (for the hover-bridge).
	containsNode(node: Node): boolean;
	// Opt out of the touch long-press (e.g. links keep their native menu).
	readonly preventOnTouch: boolean;
}

const OPENER_ATTR = "data-ui5-has-tooltip";
const LONG_PRESS_MS = 500;
const HOVER_DELAY_MS = 500;

// Registered tooltips, keyed by id for opener → tooltip lookup.
const registry = new Map<string, ITooltipTarget>();

// Per-tooltip timers: moving from opener A to opener B must not cancel A's pending close.
const openTimers = new WeakMap<ITooltipTarget, ReturnType<typeof setTimeout>>();
const closeTimers = new WeakMap<ITooltipTarget, ReturnType<typeof setTimeout>>();

let longPressTimer: ReturnType<typeof setTimeout> | undefined;
// Whether the current touch gesture opened a tooltip via long-press (reset per touchstart).
let longPressFired = false;
// Opener carrying the inline selection-suppression styles, with its saved prior values.
let suppressedOpener: HTMLElement | undefined;
let savedInlineStyles: string[] = [];
// The tooltip currently shown or pending-open.
let activeTooltip: ITooltipTarget | undefined;
// Whether the active tooltip was opened by a touch long-press. Touch has no hover, so the
// synthetic mouse events the browser fires after a touch must not drive the mouse close path.
let activeOpenedByTouch = false;

// The document listener sees `event.target` retargeted to the outermost host, so the
// opener (possibly inside a shadow root) is only reachable via composedPath(). Match any
// Element with the attribute — openers can be HTML or SVG (e.g. the icon's <svg> root).
function openerFromEvent(e: Event): HTMLElement | undefined {
	const match = e.composedPath().find(
		node => node instanceof Element && node.hasAttribute(OPENER_ATTR),
	);
	return match as HTMLElement | undefined;
}

// Resolve the tooltip an opener points at, scoped to the same root (as aria-describedby).
function tooltipForOpener(opener: HTMLElement): ITooltipTarget | undefined {
	const id = opener.getAttribute(OPENER_ATTR);
	if (!id) {
		return undefined;
	}
	const tooltip = registry.get(id);
	if (tooltip && tooltip.getRootNode() === opener.getRootNode()) {
		return tooltip;
	}
	return undefined;
}

// Whether `node` is or sits inside `opener`, crossing shadow boundaries.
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

function pointInRect(x: number, y: number, el: HTMLElement): boolean {
	const r = el.getBoundingClientRect();
	return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
}

// Opening the tooltip promotes its popover to the top layer, which makes the browser
// re-hit-test and fire a spurious `mouseout` on the still-hovered opener. relatedTarget
// and elementFromPoint are unreliable here, so geometry is the signal: a pointer still
// inside the opener's box has not left, and closing would flicker / stick closed.
function pointerStillOnOpener(e: MouseEvent, opener: HTMLElement): boolean {
	return pointInRect(e.clientX, e.clientY, opener);
}

// A live selection in the opener/bubble means a drag-select; opening/closing would clear it.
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

function eventOnTooltip(e: Event, tooltip: ITooltipTarget): boolean {
	return e.composedPath().some(node => node instanceof Node && tooltip.containsNode(node));
}

function movingOntoTooltip(e: MouseEvent, tooltip: ITooltipTarget): boolean {
	const to = e.relatedTarget;
	return to instanceof Node && tooltip.containsNode(to);
}

function clearTooltipTimers(tooltip: ITooltipTarget) {
	clearTimeout(openTimers.get(tooltip));
	clearTimeout(closeTimers.get(tooltip));
	openTimers.delete(tooltip);
	closeTimers.delete(tooltip);
}

// Close the active tooltip immediately (activation/Escape, or another about to open).
function dismissActive() {
	if (activeTooltip) {
		clearTooltipTimers(activeTooltip);
		activeTooltip.open = false;
		activeTooltip = undefined;
	}
	activeOpenedByTouch = false;
	clearTimeout(longPressTimer);
}

function scheduleOpen(tooltip: ITooltipTarget) {
	// Moving onto a new opener dismisses the previous tooltip at once.
	if (activeTooltip && activeTooltip !== tooltip) {
		clearTooltipTimers(activeTooltip);
		activeTooltip.open = false;
	}
	clearTooltipTimers(tooltip);
	activeTooltip = tooltip;
	activeOpenedByTouch = false;
	openTimers.set(tooltip, setTimeout(() => { tooltip.open = true; }, HOVER_DELAY_MS));
}

function scheduleClose(tooltip: ITooltipTarget) {
	clearTimeout(openTimers.get(tooltip));
	openTimers.delete(tooltip);
	clearTimeout(closeTimers.get(tooltip));
	closeTimers.set(tooltip, setTimeout(() => {
		tooltip.open = false;
		if (activeTooltip === tooltip) {
			activeTooltip = undefined;
			activeOpenedByTouch = false;
		}
	}, HOVER_DELAY_MS));
}

function tooltipFromBubbleEvent(e: Event): ITooltipTarget | undefined {
	return [...registry.values()].find(tooltip => eventOnTooltip(e, tooltip));
}

const onMouseOver = (e: MouseEvent) => {
	const opener = openerFromEvent(e);
	const tooltip = opener && tooltipForOpener(opener);
	if (tooltip && opener) {
		if (hasTextSelectionWithin(opener, tooltip)) {
			return;
		}
		scheduleOpen(tooltip);
		return;
	}
	// Hovering the bubble cancels its pending close, so the pointer can rest on it.
	const bubbleTooltip = tooltipFromBubbleEvent(e);
	if (bubbleTooltip) {
		clearTimeout(closeTimers.get(bubbleTooltip));
		closeTimers.delete(bubbleTooltip);
	}
};

const onMouseOut = (e: MouseEvent) => {
	// A touch-opened tooltip has no hover to leave; ignore the synthetic mouseout the browser
	// fires after a touch, which would otherwise close it before the user can select its text.
	if (activeOpenedByTouch) {
		return;
	}
	const opener = openerFromEvent(e);
	const tooltip = opener && tooltipForOpener(opener);
	if (tooltip && opener) {
		// Ignore the spurious top-layer mouseout; keep open when moving onto the bubble.
		if (pointerStillOnOpener(e, opener) || movingOntoTooltip(e, tooltip)) {
			return;
		}
		scheduleClose(tooltip);
		return;
	}
	// Leaving the bubble: close (a following mouseover on the opener re-cancels it).
	const bubbleTooltip = tooltipFromBubbleEvent(e);
	if (bubbleTooltip) {
		scheduleClose(bubbleTooltip);
	}
};

const onMouseDown = (e: MouseEvent) => {
	if (e.button === 2) {
		return;
	}
	// A mousedown inside any tooltip bubble (to select/copy its text) must not dismiss —
	// independent of activeTooltip, which a pending close timer may already have cleared.
	if (tooltipFromBubbleEvent(e)) {
		return;
	}
	// Nor one that extends a live selection anchored in the opener/bubble.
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
	// The host delegates focus inward, so gate on the deepest active element's :focus-visible.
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

// Scrolling the page moves the opener away from the positioned bubble, so dismiss. A scroll
// originating inside the bubble (e.g. a selection drag auto-scrolling its own text) must not
// close it, nor should one while the user is selecting the opener's/bubble's text.
const onScroll = (e: Event) => {
	if (!activeTooltip) {
		return;
	}
	if (eventOnTooltip(e, activeTooltip)) {
		return;
	}
	const opener = openerFromEvent(e);
	if (opener) {
		const tooltip = tooltipForOpener(opener);
		if (tooltip && hasTextSelectionWithin(opener, tooltip)) {
			return;
		}
	}
	dismissActive();
};

// Suppress native selection / iOS callout on the opener during a touch so the long-press
// opens the tooltip. Applied as inline styles, not a class: an opener may live in any
// root, and inline styles work there without a stylesheet. Prior values are restored.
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
	longPressFired = false;
	const opener = openerFromEvent(e);
	const tooltip = opener && tooltipForOpener(opener);
	if (!tooltip || !opener) {
		// A touch starting inside the open bubble is a text-selection gesture: keep it open
		// (cancel any pending close) so the following synthetic mouse events don't dismiss it.
		const bubbleTooltip = tooltipFromBubbleEvent(e);
		if (bubbleTooltip) {
			clearTimeout(closeTimers.get(bubbleTooltip));
			closeTimers.delete(bubbleTooltip);
		}
		return;
	}
	// Opt-out (e.g. links): leave touch to the opener's native menu.
	if (tooltip.preventOnTouch) {
		return;
	}
	startSuppressSelection(opener);
	if (activeTooltip && activeTooltip !== tooltip) {
		clearTooltipTimers(activeTooltip);
		activeTooltip.open = false;
	}
	clearTimeout(longPressTimer);
	activeTooltip = tooltip;
	longPressTimer = setTimeout(() => {
		longPressFired = true;
		activeOpenedByTouch = true;
		tooltip.open = true;
	}, LONG_PRESS_MS);
};

const onTouchEnd = () => {
	clearTimeout(longPressTimer);
	stopSuppressSelection();
};

// iOS fires no contextmenu on long-press but synthesizes mousedown/click on release, which
// would dismiss the tooltip (and activate the opener). Cancelling the touchend suppresses them.
const onTouchRelease = (e: Event) => {
	onTouchEnd();
	if (longPressFired && e.cancelable) {
		e.preventDefault();
	}
};

// Block the native context menu only for a touch long-press (where the tooltip replaces the
// native callout). A desktop right-click must keep its menu, so gate on an active touch
// suppression rather than merely on the opener having a tooltip. Opt-out openers (e.g. links)
// always keep their native menu.
const onContextMenu = (e: Event) => {
	const opener = openerFromEvent(e);
	const tooltip = opener && tooltipForOpener(opener);
	if (tooltip && opener && !tooltip.preventOnTouch && suppressedOpener === opener) {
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
	// Capture: scroll events don't bubble, so a scroll on any inner scroller is only seen here.
	document.addEventListener("scroll", onScroll, true);
	document.addEventListener("contextmenu", onContextMenu);
	document.addEventListener("touchstart", onTouchStart);
	document.addEventListener("touchmove", onTouchEnd);
	// Non-passive: the release of a long-press is cancelled.
	document.addEventListener("touchend", onTouchRelease, { passive: false });
	document.addEventListener("touchcancel", onTouchEnd);
}

function detach() {
	document.removeEventListener("mouseover", onMouseOver);
	document.removeEventListener("mouseout", onMouseOut);
	document.removeEventListener("mousedown", onMouseDown);
	document.removeEventListener("focusin", onFocusIn);
	document.removeEventListener("focusout", onFocusOut);
	document.removeEventListener("keydown", onKeyDown);
	document.removeEventListener("scroll", onScroll, true);
	document.removeEventListener("contextmenu", onContextMenu);
	document.removeEventListener("touchstart", onTouchStart);
	document.removeEventListener("touchmove", onTouchEnd);
	document.removeEventListener("touchend", onTouchRelease);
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
