import UI5Element from "@ui5/webcomponents-base/dist/UI5Element.js";
import type { Slot, DefaultSlot, ChangeInfo } from "@ui5/webcomponents-base/dist/UI5Element.js";
import customElement from "@ui5/webcomponents-base/dist/decorators/customElement.js";
import property from "@ui5/webcomponents-base/dist/decorators/property.js";
import slot from "@ui5/webcomponents-base/dist/decorators/slot-strict.js";
import i18n from "@ui5/webcomponents-base/dist/decorators/i18n.js";
import ResizeHandler from "@ui5/webcomponents-base/dist/delegate/ResizeHandler.js";
import type { ResizeObserverCallback } from "@ui5/webcomponents-base/dist/delegate/ResizeHandler.js";
import { attachThemeLoaded, detachThemeLoaded } from "@ui5/webcomponents-base/dist/Theming.js";
import { getIllustrationDataSync, getIllustrationData } from "@ui5/webcomponents-base/dist/asset-registries/Illustrations.js";
import { getEffectiveAriaLabelText } from "@ui5/webcomponents-base/dist/util/AccessibilityTextsHelper.js";
import type I18nBundle from "@ui5/webcomponents-base/dist/i18nBundle.js";
import jsxRenderer from "@ui5/webcomponents-base/dist/renderer/JsxRenderer.js";
import executeTemplate from "@ui5/webcomponents-base/dist/renderer/executeTemplate.js";
import type { IButton } from "@ui5/webcomponents/dist/Button.js";
import IllustrationMessageDesign from "./types/IllustrationMessageDesign.js";
import IllustrationMessageType from "./types/IllustrationMessageType.js";
// @ts-ignore - Side-effect import: registers the BeforeSearch illustration used as default inside this component.
import "./illustrations/BeforeSearch.js";

// Styles
import IllustratedMessageCss from "./generated/themes/IllustratedMessage.css.js";

// Template
import IllustratedMessageTemplate from "./IllustratedMessageTemplate.js";

const getEffectiveIllustrationName = (name: string): string => {
	if (name.startsWith("Tnt")) {
		return name.replace("Tnt", "tnt/");
	}

	if (name.includes("/")) {
		return name;
	}

	return `fiori/${name}`;
};

const MEDIA = {
	BASE: "base",
	DOT: "dot",
	SPOT: "spot",
	DIALOG: "dialog",
	SCENE: "scene",
} as const;

type Media = typeof MEDIA[keyof typeof MEDIA];

type DimensionsForMedia = {
	beforeRendering: { width: number; height: number; },
	afterRendering?: { width: number; height: number; },
};

/**
 * @class
 *
 * ### Overview
 * An IllustratedMessage is a recommended combination of a solution-oriented message, an engaging
 * illustration, and conversational tone to better communicate an empty or a success state than just show
 * a message alone.
 *
 * Each illustration has default internationalised title and subtitle texts. Also they can be managed with
 * `titleText` and `subtitleText` properties.
 *
 * To display the desired illustration, use the `name` property, where you can find the list of all available illustrations.
 *
 * **Note:** By default the “BeforeSearch” illustration is loaded. To use other illustrations, make sure you import them in addition, for example:
 *
 * `import "@ui5/webcomponents-fiori/dist/illustrations/NoData.js"`
 *
 * **Note:** Illustrations starting with the “Tnt” prefix are part of another illustration set. For example to use the “TntSuccess” illustration, add the following import::
 *
 * `import "@ui5/webcomponents-fiori/dist/illustrations/tnt/Success.js"`
 *
 * ### Structure
 * The IllustratedMessage consists of the following elements, which are displayed below each other in the following order:
 *
 * - Illustration
 * - Title
 * - Subtitle
 * - Actions
 *
 * ### Usage
 * `ui5-illustrated-message` is meant to be used inside container component, for example a `ui5-card`,
 * a `ui5-dialog` or a `ui5-page`
 *
 * ### ES6 Module Import
 *
 * `import "@ui5/webcomponents-fiori/dist/IllustratedMessage.js";`
 * @csspart subtitle - Used to style the subtitle wrapper of the `ui5-illustrated-message`
 * @constructor
 * @extends UI5Element
 * @public
 * @since 1.0.0
 */

@customElement({
	tag: "ui5-illustrated-message",
	languageAware: true,
	themeAware: true,
	renderer: jsxRenderer,
	styles: IllustratedMessageCss,
	template: IllustratedMessageTemplate,
})
class IllustratedMessage extends UI5Element {
	/**
	* Defines the illustration name that will be displayed in the component.
	*
	* Example:
	*
	* `name='BeforeSearch'`, `name='UnableToUpload'`, etc..
	*
	* **Note:** To use the TNT illustrations,
	* you need to set the `tnt` or `Tnt` prefix in front of the icon's name.
	*
	* Example:
	*
	* `name='tnt/Avatar'` or `name='TntAvatar'`.
	*
	* **Note:** By default the `BeforeSearch` illustration is loaded.
	* When using an illustration type, other than the default, it should be loaded in addition:
	*
	* `import "@ui5/webcomponents-fiori/dist/illustrations/NoData.js";`
	*
	* For TNT illustrations:
	*
	* `import "@ui5/webcomponents-fiori/dist/illustrations/tnt/SessionExpired.js";`
	* @default "BeforeSearch"
	* @public
	*/
	@property()
	name = "BeforeSearch";

	/**
	* Determines which illustration breakpoint variant is used.
	*
	* As `IllustratedMessage` adapts itself around the `Illustration`, the other
	* elements of the component are displayed differently on the different breakpoints/illustration designs.
	* @default "Auto"
	* @public
	* @since 2.0.0
	*/
	@property()
	design: `${IllustrationMessageDesign}` = "Auto";

	/**
	* Defines the subtitle of the component.
	*
	* **Note:** Using this property, the default subtitle text of illustration will be overwritten.
	*
	* **Note:** Using `subtitle` slot, the default of this property will be overwritten.
	* @default undefined
	* @public
	*/
	@property()
	subtitleText?: string;

	/**
	* Defines the title of the component.
	*
	* **Note:** Using this property, the default title text of illustration will be overwritten.
	* @default undefined
	* @public
	*/
	@property()
	titleText?: string;

	/**
	* Receives id(or many ids) of the elements that label the component.
	* @default undefined
	* @public
	* @since 1.7.0
	*/
	@property()
	accessibleNameRef?: string;

	/**
	* Illustration breakpoint variant for the <code>Dot</code> design.
	*
	* @private
	* @since 1.24.0
	*/
	@property({ noAttribute: true })
	dotSvg?: string;

	/**
	* Illustration breakpoint variant for the <code>Spot</code> design.
	*
	* @private
	* @since 1.9.0
	*/
	@property({ noAttribute: true })
	spotSvg?: string;

	/**
	* Illustration breakpoint variant for the `Scene` design.
	* @private
	* @since 1.9.0
	*/
	@property({ noAttribute: true })
	sceneSvg?: string;

	/**
	* Illustration breakpoint variant for the `Dialog` design.
	* @private
	* @since 1.9.0
	*/
	@property({ noAttribute: true })
	dialogSvg?: string;

	/**
	* Template function for the Dot design (safe variant).
	* @private
	* @since 2.16.0
	*/
	@property({ noAttribute: true })
	dotTemplate?: object;

	/**
	* Template function for the Spot design (safe variant).
	* @private
	* @since 2.16.0
	*/
	@property({ noAttribute: true })
	spotTemplate?: object;

	/**
	* Template function for the Scene design (safe variant).
	* @private
	* @since 2.16.0
	*/
	@property({ noAttribute: true })
	sceneTemplate?: object;

	/**
	* Template function for the Dialog design (safe variant).
	* @private
	* @since 2.16.0
	*/
	@property({ noAttribute: true })
	dialogTemplate?: object;

	/**
	* Determinates what is the current media of the component based on its width.
	* @private
	*/
	@property()
	media?: string;

	/**
 	* Defines whether the illustration is decorative.
	*
	* When set to `true`, the attributes `role="presentation"` and `aria-hidden="true"` are applied to the SVG element.
	* @default false
	* @public
 	* @since 2.10.0
	*/
	@property({ type: Boolean })
	decorative = false;

	/**
	* Defines the title of the component.
	*
	* **Note:** Using this slot, the default title text of illustration and the value of `title` property will be overwritten.
	* @public
	* @since 1.7.0
	*/
	@slot({ type: HTMLElement })
	title!: Slot<HTMLElement> & string;

	/**
	* Defines the subtitle of the component.
	*
	* **Note:** Using this slot, the default subtitle text of illustration and the value of `subtitleText` property will be overwritten.
	* @public
	* @since 1.0.0
	*/
	@slot({ type: HTMLElement })
	subtitle!: Slot<HTMLElement>;

	/**
	* Defines the component actions.
	*
	* **Note:** Not displayed when the `design` property is set to `Base`.
	* @public
	*/
	@slot({ type: HTMLElement, "default": true })
	actions!: DefaultSlot<IButton>;

	illustrationTitle?: string;
	illustrationSubtitle?: string;

	@i18n("@ui5/webcomponents-fiori")
	static i18nBundle: I18nBundle;
	_contentHeightForMedia: Record<string, number>;
	// tracks changes to the `media` property; cleared when the rendered media brings no further resizing;
	// required to prevent a circular chain of `media` changes (A -> B -> A -> ...) where a media change triggers a resize that reverts it to a previous media of same chained sequence.
	_ongoingMediaChange: Array<{ media: Media; dimensions: DimensionsForMedia }>;
	_handleResize: ResizeObserverCallback;
	_handleThemeLoaded: () => void;

	constructor() {
		super();

		this._handleResize = this.handleResize.bind(this);
		this._handleThemeLoaded = () => {
			// Cached content-height are theme-dependent, so clear them when the theme changes.
			// This hook is needed because `onInvalidation` does not fire when the theme changes
			this._contentHeightForMedia = {};
		};
		// this will store the height of the inner content of the IllustratedMessage (illustration + title + subtitle + actions) for a given media (e.g. "Spot")
		this._contentHeightForMedia = {};
		this._ongoingMediaChange = [];
	}

	static get BREAKPOINTS() {
		return {
			DIALOG: 681,
			SPOT: 360,
			DOT: 260,
			BASE: 160,
		};
	}

	static get MEDIA() {
		return MEDIA;
	}

	async onBeforeRendering() {
		// Gets the current illustration name given in the "name" attribute
		let effectiveName = getEffectiveIllustrationName(this.name);
		let illustrationData = getIllustrationDataSync(effectiveName);

		if (this.hasAttribute("name") && !this.isValidIllustration(effectiveName)) {
			effectiveName = getEffectiveIllustrationName(IllustrationMessageType.BeforeSearch);
			// eslint-disable-next-line
			console.warn(`The illustration "${effectiveName!}" does not exist. The default illustration "${IllustrationMessageType.BeforeSearch}" is loaded instead.`);
		}

		if (illustrationData === undefined) {
			illustrationData = await getIllustrationData(effectiveName);
		}

		// Check if illustration uses templates (safe variant)
		if (illustrationData && "dotTemplate" in illustrationData && illustrationData.dotTemplate) {
			this.dotTemplate = executeTemplate(illustrationData.dotTemplate, this);
		}
		if (illustrationData && "spotTemplate" in illustrationData && illustrationData.spotTemplate) {
			this.spotTemplate = executeTemplate(illustrationData.spotTemplate, this);
		}
		if (illustrationData && "dialogTemplate" in illustrationData && illustrationData.dialogTemplate) {
			this.dialogTemplate = executeTemplate(illustrationData.dialogTemplate, this);
		}
		if (illustrationData && "sceneTemplate" in illustrationData && illustrationData.sceneTemplate) {
			this.sceneTemplate = executeTemplate(illustrationData.sceneTemplate, this);
		}

		// Check if illustration uses SVG strings (unsafe variant)
		if (illustrationData && "dotSvg" in illustrationData) {
			this.dotSvg = illustrationData.dotSvg;
		}
		if (illustrationData && "spotSvg" in illustrationData) {
			this.spotSvg = illustrationData.spotSvg;
		}
		if (illustrationData && "dialogSvg" in illustrationData) {
			this.dialogSvg = illustrationData.dialogSvg;
		}
		if (illustrationData && "sceneSvg" in illustrationData) {
			this.sceneSvg = illustrationData.sceneSvg;
		}

		this.illustrationTitle = IllustratedMessage.i18nBundle.getText(illustrationData!.title);
		this.illustrationSubtitle = IllustratedMessage.i18nBundle.getText(illustrationData!.subtitle);

		if (this.design !== IllustrationMessageDesign.Auto) {
			this._handleCustomSize();
		}
	}

	onEnterDOM() {
		ResizeHandler.register(this, this._handleResize);
		attachThemeLoaded(this._handleThemeLoaded);
	}

	onExitDOM() {
		ResizeHandler.deregister(this, this._handleResize);
		detachThemeLoaded(this._handleThemeLoaded);
	}

	onInvalidation(changeInfo: ChangeInfo) {
		if (
			(changeInfo.type === "property" && ["name", "titleText", "subtitleText"].includes(changeInfo.name))
			|| (changeInfo.type === "slot" && ["title", "subtitle", "default"].includes(changeInfo.name))
		) {
			this._contentHeightForMedia = {};
		}
	}

	handleResize() {
		if (this.design === IllustrationMessageDesign.Auto) {
			this._checkHeightConstraints();
			this._applyMedia();
		}
	}

	/**
	 * Checks if the current height of the component is enough to display the illustration, title, subtitle and actions.
	 * If not, the minimum required height for the current media is stored in the `_contentHeightForMedia` object.
	 * @private
	 */
	_checkHeightConstraints() {
		// The `scrollHeight > clientHeight` guard is load-bearing: the cache must be populated ONLY
		// when the content genuinely overflows the container. When the host container has
		// `height: auto`, its clientHeight equals the content height and there is by definition no
		// real constraint — recording that height would falsely poison `_contentHeightForMedia` and
		// cause spurious downgrades on the next render (e.g. after a width shrink-and-grow).
		if (this.media && this.scrollHeight > this.clientHeight) { // needs vertical responsiveness
			const innerEl = this.shadowRoot!.querySelector<HTMLElement>(".ui5-illustrated-message-inner");
			const innerElHeight = innerEl ? innerEl.scrollHeight : 0;
			innerElHeight && (this._contentHeightForMedia[this.media] = innerElHeight);
		}
	}

	_applyMedia() {
		const width = this.offsetWidth;
		const height = this.offsetHeight;
		let media: Media = MEDIA.SCENE,
			mediaIndex = -1;

		if (width <= IllustratedMessage.BREAKPOINTS.BASE) {
			media = IllustratedMessage.MEDIA.BASE;
		} else if (width <= IllustratedMessage.BREAKPOINTS.DOT) {
			media = IllustratedMessage.MEDIA.DOT;
		} else if (width <= IllustratedMessage.BREAKPOINTS.SPOT) {
			media = IllustratedMessage.MEDIA.SPOT;
		} else if (width <= IllustratedMessage.BREAKPOINTS.DIALOG) {
			media = IllustratedMessage.MEDIA.DIALOG;
		} else {
			media = IllustratedMessage.MEDIA.SCENE;
		}

		mediaIndex = Object.values(IllustratedMessage.MEDIA).indexOf(media);

		while (mediaIndex > 0 && this._mediaExceedsContainerHeight(media)) {
			mediaIndex--;
			media = Object.values(IllustratedMessage.MEDIA)[mediaIndex];
		}

		if (this.media && this._wouldRevertLastMediaChange(media, width, height)) {
			// circular chain of media changes detected, so settle on the currently applied media to escape oscillation
			return;
		}

		if (media === this.media) {
			return; // no media change
		}

		this._ongoingMediaChange.push({ media, dimensions: { beforeRendering: { width, height } } }); // register media change step
		this._ongoingMediaChange = this._ongoingMediaChange.slice(-2); // we need to keep only the last two steps to detect oscillation
		this.media = media;
	}

	_wouldRevertLastMediaChange(media: Media, newWidth: number, newHeight: number): boolean {
		const steps = this._ongoingMediaChange;
		const currentAppliedMedia = steps.length >= 1 ? steps[steps.length - 1] : null;
		const previousAppliedMedia = steps.length >= 2 ? steps[steps.length - 2] : null;
		const newDimensions = { width: newWidth, height: newHeight };

		if (previousAppliedMedia?.media !== media
			|| !currentAppliedMedia?.dimensions.afterRendering
			|| !previousAppliedMedia?.dimensions.afterRendering) {
			return false;
		}

		// circular chain: previousApplied -> currentApplied -> previousApplied
		return this._dimensionsMatch(previousAppliedMedia.dimensions.beforeRendering, newDimensions)
			&& this._dimensionsMatch(previousAppliedMedia.dimensions.afterRendering, currentAppliedMedia.dimensions.beforeRendering)
			&& this._dimensionsMatch(currentAppliedMedia.dimensions.afterRendering, newDimensions);
	}

	_dimensionsMatch(dimensions1: { width: number; height: number }, dimensions2: { width: number; height: number }): boolean {
		return dimensions1.width === dimensions2.width
			&& dimensions1.height === dimensions2.height;
	}

	_trackMediaAfterRendering() {
		const steps = this._ongoingMediaChange;
		const lastStep = steps.length > 0 ? steps[steps.length - 1] : null;
		if (lastStep && this.media as Media === lastStep.media) {
			lastStep.dimensions.afterRendering = { width: this.offsetWidth, height: this.offsetHeight };

			if (this._dimensionsMatch(lastStep.dimensions.beforeRendering, lastStep.dimensions.afterRendering)) {
				this._ongoingMediaChange = []; // media settled (no further resize triggered)
			}
		}
	}

	_mediaExceedsContainerHeight(media: string): boolean {
		return !!this._contentHeightForMedia[media] && this.clientHeight < this._contentHeightForMedia[media];
	}

	_setSVGAccAttrs() {
		const svg = this.shadowRoot!.querySelector(".ui5-illustrated-message-illustration svg");

		if (!svg) {
			return;
		}

		if (this.decorative) {
			svg.setAttribute("role", "presentation");
			svg.setAttribute("aria-hidden", "true");
			svg.removeAttribute("aria-label");
		} else {
			svg.removeAttribute("role");
			svg.removeAttribute("aria-hidden");

			// Set aria-label only when not decorative and text exists
			if (this.ariaLabelText) {
				svg.setAttribute("aria-label", this.ariaLabelText);
			} else {
				svg.removeAttribute("aria-label");
			}
		}
	}

	onAfterRendering() {
		this._setSVGAccAttrs();
		if (this.design !== IllustrationMessageDesign.Auto) {
			return;
		}

		this._trackMediaAfterRendering();

		const heightMeasurementNeeded = this.media && !(this.media in this._contentHeightForMedia);
		const mightOverflow = this.scrollHeight > this.clientHeight;
		if (heightMeasurementNeeded || mightOverflow) {
			this._checkHeightConstraints();
			this._applyMedia();
		}
	}

	/**
	 * Modifies the IM styles in accordance to the `size` property's value.
	 * Note: The resize handler has no effect when size is different than "Auto".
	 * @private
	 * @since 1.5.0
	 */
	_handleCustomSize() {
		switch (this.design) {
		case IllustrationMessageDesign.Base:
			this.media = IllustratedMessage.MEDIA.BASE;
			return;
		case IllustrationMessageDesign.Dot:
			this.media = IllustratedMessage.MEDIA.DOT;
			return;
		case IllustrationMessageDesign.Spot:
			this.media = IllustratedMessage.MEDIA.SPOT;
			return;
		case IllustrationMessageDesign.Dialog:
			this.media = IllustratedMessage.MEDIA.DIALOG;
			return;
		case IllustrationMessageDesign.ExtraSmall:
			this.media = IllustratedMessage.MEDIA.DOT;
			return;
		case IllustrationMessageDesign.Small:
			this.media = IllustratedMessage.MEDIA.SPOT;
			return;
		case IllustrationMessageDesign.Medium:
			this.media = IllustratedMessage.MEDIA.DIALOG;
			return;
		default:
			this.media = IllustratedMessage.MEDIA.SCENE;
		}
	}

	get ariaLabelText(): string | undefined {
		return getEffectiveAriaLabelText(this);
	}

	get effectiveIllustration(): string | object | undefined {
		switch (this.media) {
		case IllustratedMessage.MEDIA.DOT:
			return this.dotTemplate || this.dotSvg;
		case IllustratedMessage.MEDIA.SPOT:
			return this.spotTemplate || this.spotSvg;
		case IllustratedMessage.MEDIA.DIALOG:
			return this.dialogTemplate || this.dialogSvg;
		case IllustratedMessage.MEDIA.SCENE:
			return this.sceneTemplate || this.sceneSvg;
		default:
			return "";
		}
	}

	get hasFormattedSubtitle(): boolean {
		return !!this.subtitle.length;
	}

	get hasFormattedTitle(): boolean {
		return !!this.title.length;
	}

	get effectiveTitleText(): string | undefined {
		return this.titleText ? this.titleText : this.illustrationTitle;
	}

	get effectiveSubitleText(): string | undefined {
		return this.subtitleText ? this.subtitleText : this.illustrationSubtitle;
	}

	get hasTitle(): boolean {
		return !!(this.hasFormattedTitle || this.titleText || this.illustrationTitle);
	}

	get hasSubtitle(): boolean {
		return !!(this.hasFormattedSubtitle || this.subtitleText || this.illustrationSubtitle);
	}

	get hasActions(): boolean {
		return !!this.actions.length && this.media !== IllustratedMessage.MEDIA.BASE;
	}

	isValidIllustration(currentIllustration: string): boolean {
		currentIllustration = currentIllustration.startsWith("tnt/") ? currentIllustration.replace("tnt/", "Tnt") : currentIllustration.replace("fiori/", "");

		return currentIllustration in IllustrationMessageType;
	}
}

IllustratedMessage.define();

export default IllustratedMessage;
