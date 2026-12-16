import type Button from "./Button.js";
import Icon from "./Icon.js";
import BusyIndicator from "./BusyIndicator.js";
import BusyIndicatorSize from "./types/BusyIndicatorSize.js";
import Tooltip from "./Tooltip.js";

export default function ButtonTemplate(this: Button, injectedProps?: {
		ariaPressed?: boolean,
		ariaValueMax?: number,
		ariaValueMin?: number,
		ariaValueNow?: number,
		ariaValueText?: string,
}) {
	return (<>
		<button
			id={`${this._id}-root`}
			type="button"
			class={{
				"ui5-button-root": true,
				"ui5-button-badge-placement-end": this.badge[0]?.design === "InlineText",
				"ui5-button-badge-placement-end-top": this.badge[0]?.design === "OverlayText",
				"ui5-button-badge-dot": this.badge[0]?.design === "AttentionDot"
			}}
			disabled={this.disabled}
			data-sap-focus-ref
			data-ui5-has-tooltip={this.buttonTitle ? `${this._id}-tooltip` : undefined}
			aria-pressed={injectedProps?.ariaPressed}
			aria-valuemin={injectedProps?.ariaValueMin}
			aria-valuemax={injectedProps?.ariaValueMax}
			aria-valuenow={injectedProps?.ariaValueNow}
			aria-valuetext={injectedProps?.ariaValueText}
			onFocusOut={this._onfocusout}
			onClick={this._onclick}
			onMouseDown={this._onmousedown}
			onKeyDown={this._onkeydown}
			onKeyUp={this._onkeyup}
			onTouchStart={this._ontouchstart}
			onTouchEnd={this._ontouchend}
			tabindex={this.tabIndexValue}
			aria-expanded={this._computedAccessibilityAttributes?.expanded}
			aria-controls={this._computedAccessibilityAttributes?.controls}
			aria-haspopup={this._computedAccessibilityAttributes?.hasPopup}
			aria-label={this._computedAccessibilityAttributes?.ariaLabel}
			aria-keyshortcuts={this._computedAccessibilityAttributes?.ariaKeyShortcuts}
			aria-description={this.ariaDescriptionText}
			aria-busy={this.loading ? "true" : undefined}
			part="button"
			role={this.effectiveAccRole}
		>
			{ this.icon &&
				<Icon
					class="ui5-button-icon"
					name={this.icon}
					mode="Decorative"
					part="icon"
				/>
			}

			<span id={`${this._id}-content`} class="ui5-button-text">
				<bdi>
					<slot></slot>
				</bdi>
			</span>

			{this.endIcon &&
				<Icon
					class="ui5-button-end-icon"
					name={this.endIcon}
					mode="Decorative"
					part="endIcon"
				/>
			}

			{this.shouldRenderBadge &&
				<slot name="badge"/>
			}
			{this.buttonTitle &&
				// Review (double-announcement): Button already exposes the tooltip text
				// to screen readers via `aria-description={this.ariaDescriptionText}` on
				// the root button (guarded by `ariaLabelText !== buttonTitle` in
				// Button.ts). So we intentionally do NOT add `aria-describedby` here —
				// that would announce the same text twice. The tooltip provides the
				// visual only; `data-ui5-has-tooltip` on the button drives the gesture.
				<Tooltip id={`${this._id}-tooltip`}>{this.buttonTitle}</Tooltip>
			}
		</button>
		{this.loading &&
			<BusyIndicator
				id={`${this._id}-button-busy-indicator`}
				class="ui5-button-busy-indicator"
				size={this.iconOnly ? BusyIndicatorSize.S : BusyIndicatorSize.M}
				active={true}
				delay={this.loadingDelay}
				inert={this.loading}
			/>
		}
	</>);
}
