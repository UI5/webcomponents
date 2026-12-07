import Generic from "../../test/test-elements/Generic.js";
import NoShadowDOM from "../../test/test-elements/NoShadowDOM.js";

describe("The framework can define web components", () => {
	it("Tests that element's Shadow DOM is rendered if it has a template", () => {
		cy.mount(<Generic></Generic>);

		cy.get("[ui5-test-generic]")
			.as("testGeneric")
			.then($element => {
				return !!$element.get(0).shadowRoot;
			})
			.should("be.true");

		cy.get("@testGeneric")
			.shadow()
			.find("div > p")
			.should("exist");
	});

	it("adopts shared instance styles after native styles across rerenders and removes them independently", () => {
		cy.mount(<>
			<Generic id="styled-first" />
			<Generic id="styled-second" />
			<Generic id="unstyled" />
		</>);

		let shared: CSSStyleSheet;
		let native: CSSStyleSheet[];

		cy.get<Generic>("#styled-first").then($element => {
			const element = $element[0];
			shared = new element.ownerDocument.defaultView!.CSSStyleSheet();
			shared.replaceSync(":host { border-color: rgb(1, 2, 3); }");
			native = [...element.shadowRoot!.adoptedStyleSheets];
		});

		cy.get<Generic>("#styled-first, #styled-second").then($elements => {
			$elements.each((_, element) => {
				let contributions: readonly CSSStyleSheet[] = [];
				Object.defineProperty(element, "additionalStyleSheets", {
					get: () => contributions,
				});
				cy.stub(element, "onBeforeRendering").callsFake(() => {
					contributions = element.boolProp ? [shared] : [];
				});
				cy.spy(element, "onAfterRendering").as(`${element.id}-rendered`);
				element.boolProp = true;
			});
		});

		cy.get("@styled-first-rendered").should("have.been.calledOnce");
		cy.get("@styled-second-rendered").should("have.been.calledOnce");
		cy.get<Generic>("#styled-first, #styled-second").should($elements => {
			$elements.each((_, element) => {
				expect(element.shadowRoot!.adoptedStyleSheets).to.have.ordered.members([...native, shared]);
			});
		}).and("have.css", "border-top-color", "rgb(1, 2, 3)");
		cy.get("#styled-second").should("have.css", "border-top-color", "rgb(1, 2, 3)");

		cy.get<Generic>("#styled-first, #styled-second, #unstyled").then($elements => {
			$elements.each((_, element) => {
				element.strProp = "ordinary rerender";
			});
		});

		cy.get("@styled-first-rendered").should("have.been.calledTwice");
		cy.get("@styled-second-rendered").should("have.been.calledTwice");
		cy.get<Generic>("#styled-first, #styled-second").should($elements => {
			$elements.each((_, element) => {
				expect(element.shadowRoot!.adoptedStyleSheets).to.have.ordered.members([...native, shared]);
			});
		});

		cy.get<Generic>("#styled-first").then($element => {
			$element[0].boolProp = false;
		});
		cy.get<Generic>("#styled-first, #unstyled").should($elements => {
			$elements.each((_, element) => {
				expect(element.shadowRoot!.adoptedStyleSheets).to.have.ordered.members(native);
			});
		}).and("have.css", "border-top-color", "rgb(0, 0, 0)");
		cy.get<Generic>("#styled-second").should($element => {
			expect($element[0].shadowRoot!.adoptedStyleSheets).to.have.ordered.members([...native, shared]);
		}).and("have.css", "border-top-color", "rgb(1, 2, 3)");
	});

	it("Tests that element's Shadow DOM is not rendered if it has no template", () => {
		cy.mount(<NoShadowDOM></NoShadowDOM>);

		cy.get("[ui5-test-no-shadow]")
			.then($element => {
				return !!$element.get(0).shadowRoot;
			})
			.should("be.false");
	});
});
