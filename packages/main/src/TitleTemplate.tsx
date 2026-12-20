import type Title from "./Title.js";
import Tooltip from "./Tooltip.js";

export default function TitleTemplate(this: Title) {
	return (
		<>
			{
				title.call(this, this.level)
			}
			{this._truncatedText &&
				// Sibling (not nested): the heading is produced by the title() helper per level; keeping the tooltip here avoids threading it through all cases.
				// The heading's own text content is the full (accessible) title even
				// when visually truncated, so no `aria-describedby` — the tooltip just
				// shows the full text on hover. `data-ui5-has-tooltip` on the heading
				// drives the gesture.
				<Tooltip
					id={`${this._id}-tooltip`}
					horizontalAlign="Start"
				>{this._truncatedText}</Tooltip>
			}
		</>
	);
}

function title(this: Title, titleLevel: string) {
	switch (titleLevel) {
	case "H1":
		return (
			<h1 id={`${this._id}-title`} class="ui5-title-root" aria-description={this._accDescription} data-ui5-has-tooltip={this._truncatedText ? `${this._id}-tooltip` : undefined}>
				{ titleInner.call(this) }
			</h1>
		);
	case "H2":
		return (
			<h2 id={`${this._id}-title`} class="ui5-title-root" aria-description={this._accDescription} data-ui5-has-tooltip={this._truncatedText ? `${this._id}-tooltip` : undefined}>
				{ titleInner.call(this) }
			</h2>
		);
	case "H3":
		return (
			<h3 id={`${this._id}-title`} class="ui5-title-root" aria-description={this._accDescription} data-ui5-has-tooltip={this._truncatedText ? `${this._id}-tooltip` : undefined}>
				{ titleInner.call(this) }
			</h3>
		);
	case "H4":
		return (
			<h4 id={`${this._id}-title`} class="ui5-title-root" aria-description={this._accDescription} data-ui5-has-tooltip={this._truncatedText ? `${this._id}-tooltip` : undefined}>
				{ titleInner.call(this) }
			</h4>
		);
	case "H5":
		return (
			<h5 id={`${this._id}-title`} class="ui5-title-root" aria-description={this._accDescription} data-ui5-has-tooltip={this._truncatedText ? `${this._id}-tooltip` : undefined}>
				{ titleInner.call(this) }
			</h5>
		);
	case "H6":
		return (
			<h6 id={`${this._id}-title`} class="ui5-title-root" aria-description={this._accDescription} data-ui5-has-tooltip={this._truncatedText ? `${this._id}-tooltip` : undefined}>
				{ titleInner.call(this) }
			</h6>
		);
	default:
		return (
			<h2 id={`${this._id}-title`} class="ui5-title-root" aria-description={this._accDescription} data-ui5-has-tooltip={this._truncatedText ? `${this._id}-tooltip` : undefined}>
				{ titleInner.call(this) }
			</h2>
		);
	}
}

function titleInner(this: Title) {
	return (
		<span id={`${this._id}-inner`}>
			<slot></slot>
		</span>
	);
}
