// Theming assets (dist) register all themes so setTheme resolves dark/HC properly.
import "@ui5/webcomponents-theming/dist/Assets.js";
import { setTheme } from "@ui5/webcomponents-base/dist/config/Theme.js";
import Tooltip from "../../../src/Tooltip.js";

const THEMES = ["sap_horizon", "sap_horizon_dark", "sap_horizon_hcb", "sap_horizon_hcw"] as const;

const openBubble = () => {
	cy.get("#tt").then($el => ($el[0] as Tooltip).openTooltip());
	cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "open");
};

describe("Tooltip visual", () => {
	// One screenshot of the basic bubble per theme (light, dark, HCB, HCW).
	THEMES.forEach(theme => {
		it(`basic bubble — ${theme}`, () => {
			cy.wrap({ setTheme }).invoke("setTheme", theme);
			cy.mount(
				<>
					<button data-ui5-has-tooltip="tt" aria-describedby="tt" style={{ margin: "3rem" }}>Opener</button>
					<Tooltip id="tt">Some text</Tooltip>
				</>
			);
			openBubble();
			cy.screenshot();
		});
	});

	it("wrapped multi-line text", () => {
		cy.wrap({ setTheme }).invoke("setTheme", "sap_horizon");
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt" style={{ margin: "3rem" }}>Opener</button>
				<Tooltip id="tt">
					This is a noticeably longer tooltip text that wraps onto several lines within the 17rem max width.
				</Tooltip>
			</>
		);
		openBubble();
		cy.screenshot();
	});

	it("compact", () => {
		cy.wrap({ setTheme }).invoke("setTheme", "sap_horizon");
		cy.mount(
			<div data-ui5-compact-size>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt" style={{ margin: "3rem" }}>Opener</button>
				<Tooltip id="tt">Some text</Tooltip>
			</div>
		);
		openBubble();
		cy.screenshot();
	});

	it("truncated on a short viewport", () => {
		cy.wrap({ setTheme }).invoke("setTheme", "sap_horizon");
		cy.viewport(360, 200);
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Opener</button>
				<Tooltip id="tt">{"Sentence number one. ".repeat(80)}</Tooltip>
			</>
		);
		openBubble();
		cy.screenshot();
	});
});
