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
	 * When labels collapse to the minimum and maximum values, also keep the current
	 * value's label visible.
	 * @default false
	 * @private
	 */
	@property({ type: Boolean })
	showCurrentLabelOnOverflow = false;

	/**
	 * When set, the scale has two handles (range mode), so both the start and the end
	 * value labels are treated as current and kept visible on overflow.
	 * @default false
	 * @private
	 */
	@property({ type: Boolean })
	startValueCurrent = false;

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

	@property({ type: Boolean })
	_labelsOverlapping = false;

	@property({ type: Boolean })
	_hiddenTickmarks = false;

	// Reactive so a resize that keeps _labelsOverlapping unchanged still re-renders and
	// re-evaluates the current-vs-min/max collision against the new width.
	@property({ type: Number })
	_containerSize = 0;

	_resizeHandler: ResizeObserverCallback;
	// Widest rendered label, and the summed width of the full label set. Measured from the
	// DOM so overlap math reflects the real label text. Cached so the values survive once
	// labels collapse and are no longer all in the DOM.
	_maxLabelWidth = 0;
	_allLabelsWidth = 0;
	// Becomes true once the labels have been measured at least once.
	_labelsMeasured = false;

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

	static get MIN_SPACE_BETWEEN_TICKMARKS() {
		return 8;
	}

	// Parts the scale forwards out of its shadow root, shared by Slider and RangeSlider so
	// both expose the same scale and tickmark-label parts.
	static get EXPORT_PARTS() {
		return "inner: scale-inner, progress: progress-bar, tickmark-label, current-tickmark-label, min-max-tickmark-label";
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
		// The first render always shows every label (overlap defaults to false), so the
		// labels are in the DOM and can be measured here. Once measured, overlap is driven
		// by the real widths; later resizes are handled by the ResizeHandler.
		if (!this._labelsMeasured) {
			this._handleResize();
		}
	}

	/**
	 * Handle the responsiveness of the SliderScale's UI elements when resizing
	 * @private
	 */
	_handleResize() {
		if (!this.showTickmarks) {
			this._hiddenTickmarks = false;
			this._labelsOverlapping = false;
			return;
		}

		const containerSize = this.orientation === SliderScaleOrientation.Horizontal
			? this.getBoundingClientRect().width
			: this.getBoundingClientRect().height;

		this._containerSize = containerSize;

		const tickmarksCount = this._tickmarksCount;

		// Check if tickmarks should be hidden due to insufficient space
		if (tickmarksCount > 1) {
			const spaceBetweenTickmarks = containerSize / tickmarksCount;
			this._hiddenTickmarks = spaceBetweenTickmarks < SliderScale.MIN_SPACE_BETWEEN_TICKMARKS;
		} else {
			this._hiddenTickmarks = false;
		}

		// Check if labels should be hidden due to insufficient space or overlapping
		if (this.labelInterval <= 0 || this._hiddenTickmarks) {
			this._labelsOverlapping = true;
			return;
		}

		const visibleLabelCount = Math.floor(tickmarksCount / this.labelInterval) + 1;
		this._measureLabels(visibleLabelCount);

		if (this._labelsMeasured) {
			this._labelsOverlapping = containerSize < this._allLabelsWidth;
		} else {
			// Not measured yet: keep every label visible so they are present in the DOM and
			// can be measured on the next rendering pass.
			this._labelsOverlapping = false;
		}
	}

	/**
	 * Measures the rendered tickmark labels and caches their total and widest width. Only
	 * refreshes the cache while the full set of labels is in the DOM, so the values stay
	 * meaningful after labels collapse down to the min/max/current subset.
	 * @private
	 */
	_measureLabels(visibleLabelCount: number) {
		const labels = this.shadowRoot?.querySelectorAll(".ui5-slider-scale-tickmark-label");
		if (!labels || labels.length !== visibleLabelCount) {
			return;
		}

		let sum = 0;
		let max = 0;
		labels.forEach(label => {
			const width = Math.ceil(label.getBoundingClientRect().width);
			sum += width;
			max = Math.max(max, width);
		});

		if (sum > 0) {
			this._allLabelsWidth = sum;
			this._maxLabelWidth = max;
			this._labelsMeasured = true;
		}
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

		const containerSize = this.orientation === SliderScaleOrientation.Horizontal
			? this.getBoundingClientRect().width
			: this.getBoundingClientRect().height;

		return containerSize / tickmarksCount;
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

		return (this.max - this.min) / this.step;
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
		return values;
	}

	get _tickmarks() {
		const allTickmarks = this._allTickmarks;
		const stepPrecision = SliderBase._getDecimalPrecisionOfNumber(this.step);
		const formatLabelPrecision = stepPrecision > 0 ? stepPrecision : 0;

		if (allTickmarks.length === 0) {
			return [];
		}

		// Pixel offset of each current value's label along the track, used to decide when a
		// current value's label would overlap the first (min) or last (max) label. In range
		// mode both handles count as current, so either one can push out a min/max label.
		const range = (this.max - this.min) || 1;
		const offsetPx = (value: number) => Math.min(Math.max((value - this.min) / range, 0), 1) * this._containerSize;
		const currentOffsets = [offsetPx(this.endValue)];
		if (this.startValueCurrent) {
			currentOffsets.push(offsetPx(this.startValue));
		}
		const currentOverlapsFirst = this.showCurrentLabelOnOverflow && currentOffsets.some(offset => offset < this._maxLabelWidth);
		const currentOverlapsLast = this.showCurrentLabelOnOverflow && currentOffsets.some(offset => (this._containerSize - offset) < this._maxLabelWidth);

		return allTickmarks.map((tm, index) => {
			const value = tm.value;
			const isFirst = index === 0;
			const isLast = index === allTickmarks.length - 1;
			const isFirstOrLast = isFirst || isLast;
			const isCurrent = value.toFixed(formatLabelPrecision) === this.endValue.toFixed(formatLabelPrecision)
				|| (this.startValueCurrent && value.toFixed(formatLabelPrecision) === this.startValue.toFixed(formatLabelPrecision));
			const position = ((value - this.min) / (this.max - this.min)) * 100;

			// Determine if this tickmark should be visible
			const shouldShowTickmark = this._hiddenTickmarks ? isFirstOrLast : true;

			// Determine if the label should be visible
			let showLabel = false;
			if (shouldShowTickmark && !this._labelsOverlapping) {
				if (this.labelInterval > 0) {
					showLabel = index % this.labelInterval === 0;
				} else {
					showLabel = true;
				}
			} else if (shouldShowTickmark && this._labelsOverlapping && this.labelInterval > 0) {
				if (this.showCurrentLabelOnOverflow) {
					// Keep the current value's label visible. The min and max labels are a pair: if
					// the current value's label would overlap either of them, both are hidden.
					if (isCurrent) {
						showLabel = true;
					} else if (isFirst) {
						showLabel = !currentOverlapsFirst && !currentOverlapsLast;
					} else if (isLast) {
						showLabel = !currentOverlapsLast && !currentOverlapsFirst;
					}
				} else {
					// When labels overlap, keep only the first and last labels.
					showLabel = isFirstOrLast;
				}
			}

			return {
				value,
				label: tm.label || value.toFixed(formatLabelPrecision),
				isInRange: value >= this.startValue && value <= this.endValue,
				isCurrent,
				isMinMax: isFirstOrLast,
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
