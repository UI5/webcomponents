import Tooltip from "../../../src/Tooltip.js";

describe("Tooltip visual", () => {
	it("open bubble", () => {
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt" style={{ margin: "3rem" }}>Opener</button>
				<Tooltip id="tt">Some text</Tooltip>
			</>
		);

		// Force open via the public imperative API — no hover timing in a visual test.
		cy.get("#tt").then($el => {
			($el[0] as Tooltip).openTooltip();
		});

		// Wait for the inner popover bubble to render before capturing.
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "open");
		cy.screenshot();
	});
});
