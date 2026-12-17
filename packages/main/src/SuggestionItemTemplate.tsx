import ListItemBaseTemplate from "./ListItemBaseTemplate.js";
import type SuggestionItem from "./SuggestionItem.js";
import highlightText from "@ui5/webcomponents-base/dist/util/highlightText.js";

export default function SuggestionItemTemplate(this: SuggestionItem) {
	return [ListItemBaseTemplate.call(this, { listItemContent }, { role: "option" })];
}

function listItemContent(this: SuggestionItem) {
	const text = this.text ?? "";
	const highlightedMarkup = this.markupText ? highlightText(text, this.markupText) : undefined;

	return <div part="content" id="content" class="ui5-li-content">
		<div class="ui5-li-text-wrapper">
			{highlightedMarkup
				? <span part="title" className="ui5-li-title" dir="auto" dangerouslySetInnerHTML={{ __html: highlightedMarkup }}></span>
				: <span part="title" className="ui5-li-title" dir="auto">{text}</span>
			}
			{this.additionalText &&
				<span part="additional-text" class="ui5-li-additional-text" dir="auto">{this.additionalText}</span>
			}
		</div>
	</div>;
}
