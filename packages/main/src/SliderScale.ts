import UI5Element from "@ui5/webcomponents-base/dist/UI5Element.js";
import slot from "@ui5/webcomponents-base/dist/decorators/slot.js";
import customElement from "@ui5/webcomponents-base/dist/decorators/customElement.js";
import property from "@ui5/webcomponents-base/dist/decorators/property.js";
import jsxRenderer from "@ui5/webcomponents-base/dist/renderer/JsxRenderer.js";
import ResizeHandler from "@ui5/webcomponents-base/dist/delegate/ResizeHandler.js";
import type { ResizeObserverCallback } from "@ui5/webcomponents-base/dist/delegate/ResizeHandler.js";
import SliderBase from "./SliderBase.js";
import SliderScaleTemplate from "./SliderScaleTemplate.js";

import SliderScaleCss from "./generated/themes/SliderScale.css.js";
import type SliderHandle from "./SliderHandle.js";
import type { AriaRole } from "@ui5/webcomponents-base/dist/types.js";

type Tickmark = {
		value: number;
		label?: string;
};

enum SliderScaleOrientation {
	/**
	 * Horizontal orientation
	 * @public
	 */
	Horizontal = "Horizontal",

	/**
	 * Vertical orientation
	 * @private
	 */
	Vertical = "Vertical",
}

@customElement({
	tag: "ui5-slider-scale",
	renderer: jsxRenderer,
	styles: SliderScaleCss,
	template: SliderScaleTemplate,
})
class SliderScale extends UI5Element {
	/**
	 * Defines the start value of the progress bar.
	 * @default 0
	 * @private
	 */
	@property({ type: Number })
	startValue = 0;

	/**
	 * Defines the end value of the progress bar.
	 * @default 100
	 * @private
	 */
	@property({ type: Number })
	endValue = 100;

	/**
	 * Defines the minimum value of the scale.
	 * @default 0
	 * @private
	 */
	@property({ type: Number })
	min = 0;

	/**
	 * Defines the maximum value of the scale.
	 * @default 100
	 * @private
	 */
	@property({ type: Number })
	max = 100;

	/**
	 * Defines the step value for tickmarks.
	 * @default 1
	 * @private
	 */
	@property({ type: Number })
	step = 1;

	/**
	 * Determines whether tickmarks should be displayed.
	 * @default false
	 * @private
	 */
	@property({ type: Boolean })
	showTickmarks = false;

	/**
	 * Defines the orientation of the scale.
	 * @default "Horizontal"
	 * @private
	 */
	@property()
	orientation: `${SliderScaleOrientation}` = "Horizontal";

	/**
	 * Defines custom tickmarks to be displayed on the scale.
	 * @default []
	 * @private
	 */
	@property({ type: Array })
	tickmarks: Array<Tickmark> = [];

	/**
	 * Defines the interval for displaying labels on tickmarks.
	 * @default 0
	 * @private
	 */
	@property({ type: Number })
	labelInterval = 0;

	/**
	 * Tab index for the progress bar.
	 * @default -1
	 * @private
	 */
	@property({ type: Number })
	progressTabIndex = -1;

	/**
	 * ARIA role for the progress bar.
	 * @private
	 */
	@property()
	progressRole?: AriaRole;

	/**
	 * ARIA aria-valuenow for the progress bar.
	 * @private
	 */
	@property({ type: Number })
	progressAriaValueNow?: number;

	/**
	 * ARIA aria-valuetext for the progress bar.
	 * @private
	 */
	@property()
	progressAriaValueText?: string;

	/**
	 * ARIA aria-label for the progress bar.
	 * @private
	 */
	@property()
	progressAriaLabel?: string;

	/**
	 * ARIA aria-disabled for the progress bar.
	 * @private
	 */
	@property({ type: Boolean })
	progressAriaDisabled?: boolean;

	/**
	 * Indicates that the progress bar is being pressed/dragged.
	 * Used to show the focus outline during mouse interaction.
	 * @default false
	 * @private
	 */
	@property({ type: Boolean })
	progressPressed = false;

	/**
	 * Indicates that the progress bar should show as focused.
	 * Set by parent component (RangeSlider) when the progress bar has focus.
	 * @default false
	 * @private
	 */
	@property({ type: Boolean })
	progressFocused = false;

	/**
	 * @private
	 */
	@property({ type: Boolean })
	desktop = false;

	/**
	 * Indicates that the progress bar is being hovered.
	 * @default false
	 * @private
	 */
	@property({ type: Boolean })
	progressHovered = false;
	/**
	 * @private
	 */
	@property({ type: Number })
	_labelInterval = 1;

	/**
	 * The interval (in tickmark indices) between two consecutive visible labels.
	 * Starts from `labelInterval` and is widened on resize so that labels fit and
	 * always land on visible tickmarks. A value of 0 means no labels are shown.
	 * @private
	 */
	@property({ type: Number })
	_labelStep = 0;

	@property({ type: Boolean })
	_hiddenTickmarks = false;

	/**
	 * MIN_SPACE_BETWEEN_TICKMARKS expressed as a percentage of the current scale size.
	 * Used to keep the last (max) tickmark at least 8px clear of its neighbour, since
	 * the max tickmark may sit at an irregular distance from the regular grid.
	 * @private
	 */
	@property({ type: Number })
	_minTickmarkGapPercent = 0;

	/**
	 * The minimum centre-to-centre distance a label needs from the start/end labels
	 * (label width + MIN_LABEL_DISTANCE) expressed as a percentage of the scale size.
	 * Used to decide whether an interior label near an endpoint actually has room.
	 * @private
	 */
	@property({ type: Number })
	_minLabelGapPercent = 0;

	/**
	 * The stride by which generated tickmarks are thinned out so that a subset
	 * remains visible when there is not enough space to display all of them.
	 * A value of 1 means every tickmark is shown.
	 * @private
	 */
	@property({ type: Number })
	_tickmarksStep = 1;

	_resizeHandler: ResizeObserverCallback;
	_notResized = true;

	/**
	 * Defines the component items.
	 * @public
	 */
	@slot({
		type: HTMLElement,
		"default": true,
	})
	handles!: Array<SliderHandle>;

	static get MIN_LABEL_DISTANCE() {
		return 16;
	}

	static get LABEL_WIDTH() {
		return 32;
	}

	static get MIN_SPACE_BETWEEN_TICKMARKS() {
		return 8;
	}

	static get TICKMARK_BORDER_WIDTH() {
		return 1;
	}

	/**
	 * Minimum centre-to-centre (left-to-left) distance between two tickmarks: the
	 * required 8px of empty space plus the 1px tickmark border, so the gap excluding
	 * the border is MIN_SPACE_BETWEEN_TICKMARKS.
	 */
	static get MIN_TICKMARK_DISTANCE() {
		return SliderScale.MIN_SPACE_BETWEEN_TICKMARKS + SliderScale.TICKMARK_BORDER_WIDTH;
	}

	constructor() {
		super();
		this._resizeHandler = this._handleResize.bind(this);
	}

	onEnterDOM() {
		ResizeHandler.register(this, this._resizeHandler);
	}

	onExitDOM() {
		ResizeHandler.deregister(this, this._resizeHandler);
	}

	onAfterRendering() {
		if (this._notResized) {
			this._handleResize();
		}
	}

	/**
	 * Returns the size of the tickmarks container along the relevant axis (width for
	 * horizontal, height for vertical). The tickmarks are positioned within this
	 * container, so it is the correct reference frame for their spacing. Falls back
	 * to the host element when the container is not in the DOM yet.
	 * @private
	 */
	_getScaleSize(): number {
		const container = this.shadowRoot?.querySelector<HTMLElement>(".ui5-slider-scale-tickmarks-container");
		const rect = (container || this).getBoundingClientRect();
		return this.orientation === SliderScaleOrientation.Horizontal ? rect.width : rect.height;
	}

	/**
	 * Handle the responsiveness of the SliderScale's UI elements when resizing
	 * @private
	 */
	_handleResize() {
		if (!this.showTickmarks) {
			this._hiddenTickmarks = false;
			this._labelStep = 0;
			return;
		}

		// Mark resizing to avoid unnecessary calls to that function after rendering
		this._notResized = false;

		const containerSize = this._getScaleSize();

		// 8px of empty space (plus the 1px tickmark border) as a percentage of the
		// scale, used to keep the last tickmark clear of its neighbour
		this._minTickmarkGapPercent = containerSize > 0
			? (SliderScale.MIN_TICKMARK_DISTANCE / containerSize) * 100
			: 0;

		// Minimum label-to-endpoint distance (label width + 16px gap) as a percentage,
		// used to decide whether an interior label near the start/end actually has room
		const labelWidth = Math.min(this._getMaxLabelSize(), SliderScale.LABEL_WIDTH);
		this._minLabelGapPercent = containerSize > 0
			? ((labelWidth + SliderScale.MIN_LABEL_DISTANCE) / containerSize) * 100
			: 0;

		const tickmarksCount = this._tickmarksCount;

		// Check if tickmarks should be hidden due to insufficient space
		if (tickmarksCount > 1) {
			const spaceBetweenTickmarks = containerSize / tickmarksCount;
			this._hiddenTickmarks = spaceBetweenTickmarks < SliderScale.MIN_TICKMARK_DISTANCE;
		} else {
			this._hiddenTickmarks = false;
		}

		// Compute by how much the generated tickmarks should be thinned out so a
		// subset remains visible instead of hiding all but the first and last ones
		this._tickmarksStep = this._calculateTickmarksStep(containerSize);

		// Compute the interval between visible labels so that as many labels as fit
		// are shown (a subset of the `labelInterval` labels), all on visible tickmarks
		this._labelStep = this._calculateLabelStep(containerSize);
	}

	/**
	 * Calculates space between tickmarks
	 * @private
	 */
	_spaceBetweenTickmarks() {
		const tickmarksCount = this._tickmarksCount;
		if (tickmarksCount <= 1) {
			return 0;
		}

		return this._getScaleSize() / tickmarksCount;
	}

	/**
	 * Calculates by how much the generated tickmarks should be thinned out so that
	 * the remaining visible subset fits within the available space.
	 *
	 * Mirrors the sizing rule: the scale can hold `floor(width / MIN_TICKMARK_DISTANCE) + 1`
	 * tickmarks (8px of empty space plus the 1px border between them). While the generated
	 * tickmarks exceed that, the visible count is halved (the stride is doubled) until they fit.
	 *
	 * This reduction is only applied to tickmarks generated from `step`. When custom
	 * tickmarks are provided via the `tickmarks` property, no reduction takes place
	 * and `1` is returned.
	 * @private
	 */
	_calculateTickmarksStep(containerSize: number): number {
		// Do not thin out custom tickmarks provided via the `tickmarks` property
		if (this.tickmarks.length > 0) {
			return 1;
		}

		const intervals = this._tickmarksCount;
		if (intervals <= 1) {
			return 1;
		}

		// How many tickmarks the scale can physically hold while keeping 8px of empty
		// space between them (the 1px tickmark border is excluded from that 8px)
		const numFittingTickmarks = Math.floor(containerSize / SliderScale.MIN_TICKMARK_DISTANCE) + 1;

		let step = 1;
		// Halve the number of visible tickmarks (double the stride) until they fit
		while (step < intervals && Math.floor(intervals / step) + 1 > numFittingTickmarks) {
			step *= 2;
		}

		return step;
	}

	/**
	 * Measures the largest rendered label and returns its footprint along the axis
	 * on which adjacent labels can collide: the width for horizontal orientation and
	 * the height for vertical orientation.
	 *
	 * Falls back to the `LABEL_WIDTH` estimate (2rem) when no labels are rendered yet,
	 * so the first overlap calculation still has a sensible value to work with.
	 * @private
	 */
	_getMaxLabelSize(): number {
		const labels = this.shadowRoot?.querySelectorAll<HTMLElement>(".ui5-slider-scale-tickmark-label");
		if (!labels || !labels.length) {
			return SliderScale.LABEL_WIDTH;
		}

		const isHorizontal = this.orientation === SliderScaleOrientation.Horizontal;
		let maxSize = 0;
		labels.forEach(label => {
			const rect = label.getBoundingClientRect();
			maxSize = Math.max(maxSize, isHorizontal ? rect.width : rect.height);
		});

		return maxSize || SliderScale.LABEL_WIDTH;
	}

	/**
	 * Calculates the interval (in tickmark indices) between two consecutive visible
	 * labels so that only as many labels as actually fit are shown.
	 *
	 * Follows the sizing rule: the start and end labels are always shown, so 2rem is
	 * reserved for each of them; the remaining width holds the middle labels, each
	 * needing its own width plus a 1rem gap (MIN_LABEL_DISTANCE). The resulting label
	 * count is turned into an interval that is a multiple of `labelInterval` (so labels
	 * stay a subset of the original ones) and of `_tickmarksStep` (so every label lands
	 * on a visible tickmark). Returns 0 when no labels should be shown.
	 * @private
	 */
	_calculateLabelStep(containerSize: number): number {
		// The fitting logic does not apply to custom tickmarks - each carries its own label
		if (this.tickmarks.length > 0) {
			return 0;
		}

		if (this.labelInterval <= 0) {
			return 0;
		}

		const intervals = this._tickmarksCount;

		// Smallest interval that keeps labels both a subset of `labelInterval`
		// positions and aligned to the visible tickmarks
		const baseStep = SliderScale._leastCommonMultiple(this.labelInterval, this._tickmarksStep);

		if (intervals <= 0 || containerSize <= 0) {
			return baseStep;
		}

		// A standard label is at most 2rem/32px wide (LABEL_WIDTH, enforced by the
		// max-width guard) and must keep a 1rem/16px gap (MIN_LABEL_DISTANCE) from its
		// neighbour. Use the measured width but never assume more than the 32px cap.
		const labelWidth = Math.min(this._getMaxLabelSize(), SliderScale.LABEL_WIDTH);

		// Reserve space for the always-visible start and end labels, then fit the
		// middle labels into what is left (each needs its width plus the 16px gap)
		const remainingWidth = containerSize - (2 * labelWidth);
		const perLabelWidth = labelWidth + SliderScale.MIN_LABEL_DISTANCE;
		const middleLabels = remainingWidth > 0 ? Math.floor(remainingWidth / perLabelWidth) : 0;

		// Total labels that fit, including the reserved start and end labels
		const maxLabels = middleLabels + 2;
		if (maxLabels <= 2) {
			// Only the start and end labels fit
			return Math.max(baseStep, intervals);
		}

		// Spread `maxLabels` labels evenly, then widen to the nearest aligned interval
		const idealStep = Math.ceil(intervals / (maxLabels - 1));
		return Math.max(baseStep, Math.ceil(idealStep / baseStep) * baseStep);
	}

	static _greatestCommonDivisor(a: number, b: number): number {
		while (b !== 0) {
			[a, b] = [b, a % b];
		}
		return a;
	}

	static _leastCommonMultiple(a: number, b: number): number {
		if (a === 0 || b === 0) {
			return Math.max(a, b, 1);
		}
		return (a * b) / SliderScale._greatestCommonDivisor(a, b);
	}

	_onProgressMouseEnter() {
		if (!this.desktop) {
			return;
		}
		this.progressHovered = true;
		this.handles.forEach(handle => {
			if (!handle.active) {
				handle.hovered = true;
			}
		});
	}

	_onProgressMouseLeave() {
		if (!this.desktop) {
			return;
		}
		this.progressHovered = false;
		this.handles.forEach(handle => {
			handle.hovered = false;
		});
	}

	get _tickmarksCount() {
		if (this.tickmarks.length > 0) {
			return this.tickmarks.length - 1;
		}

		if (this.step === 0) {
			return 0;
		}

		const steps = Math.floor((this.max - this.min) / this.step);
		// Add one interval for the extra tickmark rendered at `max` when `max` is not
		// reachable from `min` by a whole number of steps
		const hasExtraMaxTickmark = (this.min + (steps * this.step)) < this.max;
		return steps + (hasExtraMaxTickmark ? 1 : 0);
	}

	get _visibleLabels() {
		return this._tickmarks.filter(tick => tick.showLabel);
	}

	get _progressStyle() {
		const range = this.max - this.min;
		// Clamp startValue and endValue to be within min/max bounds
		const clampedStartValue = Math.max(this.min, Math.min(this.startValue, this.max));
		const clampedEndValue = Math.max(this.min, Math.min(this.endValue, this.max));

		const start = ((clampedStartValue - this.min) / range) * 100;
		const end = ((clampedEndValue - this.min) / range) * 100;

		if (this.orientation === SliderScaleOrientation.Vertical) {
			return {
				top: "auto",
				bottom: `${start}%`,
				height: `${end - start}%`,
			};
		}

		return {
			insetInlineStart: `${start}%`,
			width: `${end - start}%`,
		};
	}

	get _allTickmarks() {
		// If custom tickmarks are provided, use them
		if (this.tickmarks.length > 0) {
			return this.tickmarks;
		}

		// Otherwise, generate tickmarks based on step
		if (!this.showTickmarks) {
			return [];
		}

		if (this.step === 0) {
			return [];
		}

		const values = [];
		for (let value = this.min; value <= this.max; value += this.step) {
			values.push({ value });
		}

		// Ensure the max value is always marked, even when it is not reachable from
		// min by a whole number of steps (e.g. min=0, max=47, step=3 stops at 45)
		if (values.length && values[values.length - 1].value < this.max) {
			values.push({ value: this.max });
		}

		return values;
	}

	get _tickmarks() {
		const allTickmarks = this._allTickmarks;
		const stepPrecision = SliderBase._getDecimalPrecisionOfNumber(this.step);
		const formatLabelPrecision = stepPrecision > 0 ? stepPrecision : 0;

		if (allTickmarks.length === 0) {
			return [];
		}

		return allTickmarks.map((tm, index) => {
			const value = tm.value;
			const lastIndex = allTickmarks.length - 1;
			const isFirstOrLast = index === 0 || index === lastIndex;
			const position = ((value - this.min) / (this.max - this.min)) * 100;

			// Determine if this tickmark should be visible
			let shouldShowTickmark;
			if (this.tickmarks.length > 0) {
				// Custom tickmarks: show all, or only the first and last when space is insufficient
				shouldShowTickmark = this._hiddenTickmarks ? isFirstOrLast : true;
			} else {
				// Generated tickmarks: show a reduced subset based on the computed step
				shouldShowTickmark = isFirstOrLast || index % this._tickmarksStep === 0;

				// Keep the last (max) tickmark at least MIN_SPACE_BETWEEN_TICKMARKS clear:
				// drop a regular tickmark that crowds it, since the max can sit at an
				// irregular distance from the grid (e.g. min=0, max=47, step=3 → 45 then 47)
				if (shouldShowTickmark && !isFirstOrLast && (100 - position) < this._minTickmarkGapPercent) {
					shouldShowTickmark = false;
				}
			}

			// Determine if the label should be visible.
			let showLabel;
			if (this.tickmarks.length > 0) {
				// Custom tickmarks: each one carries its own label and the fitting logic
				// does not apply - show the label whenever the tickmark is visible
				showLabel = shouldShowTickmark && !!tm.label;
			} else {
				// Generated tickmarks: labels require `labelInterval` to be set; when it
				// is, the start and end labels (the slider's min and max) are always shown.
				// Interior labels appear on visible tickmarks spaced by `_labelStep`, and
				// are shown as long as they keep at least the minimum label gap from the
				// start and end labels (so a label is not dropped when it still has room).
				// Before the first resize measurement `_labelStep` is 0, so fall back to
				// `labelInterval`.
				const labelStep = this._labelStep > 0 ? this._labelStep : this.labelInterval;
				const isInteriorLabel = index % labelStep === 0
					&& position >= this._minLabelGapPercent
					&& position <= 100 - this._minLabelGapPercent;
				showLabel = shouldShowTickmark && this.labelInterval > 0 && (isFirstOrLast || isInteriorLabel);
			}

			return {
				value,
				label: tm.label || value.toFixed(formatLabelPrecision),
				isInRange: value >= this.startValue && value <= this.endValue,
				position,
				showLabel,
				visible: shouldShowTickmark,
			};
		}).filter(tick => tick.visible);
	}
}

SliderScale.define();

export default SliderScale;
export { SliderScaleOrientation };
export type { Tickmark };
