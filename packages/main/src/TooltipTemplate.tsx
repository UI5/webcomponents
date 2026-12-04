import type Tooltip from "./Tooltip.js";
import Popover from "./Popover.js";

export default function TooltipTemplate(this: Tooltip) {
	return (
		<Popover
			class="ui5-tooltip-popover"
			opener={this._getOpenerElement() ?? undefined}
			placement={this.placement}
			horizontalAlign={this.horizontalAlign}
			verticalAlign={this.verticalAlign}
			open={this._open}
			preventInitialFocus={true}
			preventFocusTrap={true}
			preventFocusRestore={true}
			onOpen={this._onPopoverOpen}
			onClose={this._onPopoverClose}
		>
			<span class="ui5-tooltip-text">{this.textContent}</span>
		</Popover>
	);
}
