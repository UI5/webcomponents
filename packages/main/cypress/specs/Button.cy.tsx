import { setNoConflict } from "@ui5/webcomponents-base/dist/config/NoConflict.js";
import Avatar from "../../src/Avatar.js";
import Button from "../../src/Button.js";
import Label from "../../src/Label.js";
import ButtonBadge from "../../src/ButtonBadge.js";
import download from "@ui5/webcomponents-icons/dist/download.js";
import employee from "@ui5/webcomponents-icons/dist/employee.js";

import {
	BUTTON_ARIA_TYPE_EMPHASIZED,
	BUTTON_ROLE_DESCRIPTION,
	LINK_ROLE_DESCRIPTION,
} from "../../src/generated/i18n/i18n-defaults.js";

describe("Button general interaction", () => {
	it("tests button's text rendering", () => {
		cy.mount(<Button icon={download} design="Negative">Action Bar Button</Button>);

		cy.get<Button>("[ui5-button]")
			.shadow()
			.find(".ui5-button-text>bdi>slot")
			.should("have.length", 1, "Button text is not rendered");
	});

	it("tests button's icon rendering", () => {
		cy.mount(<Button icon={download} design="Emphasized">Action Bar Button</Button>);

		cy.get("[ui5-button]")
			.as("button");

		cy.get("@button")
			.then($button => {
				$button.attr("icon", "add");
			});

		cy.get("@button")
			.shadow()
			.find(".ui5-button-icon")
			.should("exist", "icon is present");

		cy.get("@button")
			.then($button => {
				$button.attr("icon", "");
			});

		cy.get("@button")
			.shadow()
			.find(".ui5-button-icon")
			.should("not.exist", "icon is not present");
	});

	it("tests button's endIon rendering", () => {
		cy.mount(<Button>Action Bar Button</Button>);

		cy.get("[ui5-button]")
			.as("button");

		cy.get("@button")
			.then($button => {
				$button.attr("end-icon", "add");
			});

		cy.get("@button")
			.shadow()
			.find(".ui5-button-end-icon")
			.should("exist", "endIon is present");

		cy.get("@button")
			.then($button => {
				$button.attr("end-icon", "");
			});

		cy.get("@button")
			.shadow()
			.find(".ui5-button-end-icon")
			.should("not.exist", "endIon is not present");
	});

	it("tests click event", () => {
		cy.mount(<Button icon="home" design="Emphasized">Action Bar Button</Button>);

		cy.get("[ui5-button]")
			.as("button");

		cy.get("@button")
			.then(button => {
				button.get(0).addEventListener("click", cy.stub().as("clicked"));
			});

		cy.get("@button")
			.realClick();

		cy.realPress("Space");

		cy.realPress("Enter");

		cy.get("@clicked")
			.should("have.been.calledThrice");
	});

	it("tests keyboard shortcuts used to prevent a click event", () => {
		cy.mount(<Button>Text</Button>);

		cy.get("[ui5-button]")
			.as("button");

		cy.get("@button")
			.realClick();

		cy.get("@button")
			.then(button => {
				button.get(0).addEventListener("click", cy.stub().as("clicked"));
			});

		cy.realPress(["Space", "Shift"]);
		cy.realPress(["Space", "Escape"]);

		cy.get("@clicked")
			.should("not.been.called");
	});

	it("tests button's icon only rendering", () => {
		cy.mount(<Button icon="home"></Button>);

		cy.get("[ui5-button]")
			.should("have.attr", "icon-only");
	});

	it("tests button's icon only rendering", () => {
		cy.mount(<Button icon="text"> </Button>);

		cy.get("[ui5-button]")
			.should("have.attr", "icon-only");
	});

	it("tests button's slot rendering", () => {
		cy.mount(
			<Button>
				<Avatar id="btnImage" size="XS">
					<img src="https://sdk.openui5.org/test-resources/sap/f/images/Woman_avatar_01.png" />
				</Avatar>
			</Button>
		);
		cy.get("[ui5-button]")
			.should("be.visible", "Btn image is rendered");
	});

	it("tests clicking on disabled button", () => {
		cy.mount(<Button disabled>Inactive</Button>);

		cy.get("[ui5-button]")
			.as("button");

		cy.get("@button")
			.then(button => {
				button.get(0).addEventListener("click", cy.stub().as("clicked"));
			});

		// don't test space and enter, as wdio always fires a click but the browser not.
		// await button.keys("Space");
		// await button.keys("Enter");
		cy.get("@button")
			.realClick();

		cy.get("@clicked")
			.should("not.called");

		cy.get("@button")
			.shadow()
			.find("button")
			.as("nativeButton");

		cy.get("@nativeButton")
			.should("have.attr", "disabled");

		cy.get("@nativeButton")
			.should("not.have.attr", "tabindex");
	});

	it("tests clicking on disabled button with Icon", () => {
		cy.mount(<Button icon={employee} disabled></Button>);

		cy.get("[ui5-button]")
			.as("button");

		cy.get("@button")
			.then(button => {
				button.get(0).addEventListener("click", cy.stub().as("clicked"));
			});

		cy.get("@button")
			.scrollIntoView();

		cy.get("@button")
			.realClick();

		cy.get("@clicked")
			.should("not.called");

		cy.get("@button")
			.shadow()
			.find("[ui5-icon]")
			.should("be.visible")
			.realClick();

		cy.get("@clicked")
			.should("not.called");
	});

	it("tests clicking on button with busy indicator", () => {
		cy.mount(<Button loading></Button>);

		cy.get("[ui5-button]")
			.as("button");

		cy.get("@button")
			.then(button => {
				button.get(0).addEventListener("click", cy.stub().as("clicked"));
			});

		cy.get("@button")
			.shadow()
			.find("[ui5-busy-indicator]")
			.should("be.visible");

		cy.get("@button")
			.realClick();

		cy.get("@clicked")
			.should("not.called");
	});

	it("tests button with text icon role", () => {
		cy.mount(<Button design="Attention" icon="message-warning">Warning</Button>);

		cy.get("[ui5-button]")
			.as("button");

		cy.get("@button")
			.shadow()
			.find("[ui5-icon]")
			.should("have.attr", "mode", "Decorative");
	});

	it("Prevents native behavior when click event is prevented", () => {
		cy.mount(<a href="#navigation">
			<Button onClick={e => e.preventDefault()}>Click me</Button>
		</a>);

		cy.location("hash")
			.should("not.eq", "#navigation");

		cy.get("[ui5-button]")
			.realClick();

		cy.location("hash")
			.should("not.eq", "#navigation");
	});

	it("Allows native behavior when click event is not prevented", () => {
		cy.mount(<a href="#navigation">
			<Button>Click me</Button>
		</a>);

		cy.location("hash")
			.should("not.eq", "#navigation");

		cy.get("[ui5-button]")
			.realClick();

		cy.location("hash")
			.should("eq", "#navigation");
	});

	it("Native event is always fired", () => {
		cy.mount(<div onClick={cy.stub().as("nativeClick")}>
			<Button>Click me</Button>
		</div>);

		cy.wrap({ setNoConflict })
			.invoke("setNoConflict", true)

		cy.get("[ui5-button]")
			.realClick();

		cy.get("@nativeClick")
			.should("have.been.calledOnce")
			.and("be.calledWithMatch", {
				type: "click"
			});

		cy.get('@nativeClick')
			.invoke('resetHistory')

		cy.wrap({ setNoConflict })
			.invoke("setNoConflict", false)

		cy.get("[ui5-button]")
			.realClick();

		cy.get("@nativeClick")
			.should("have.been.calledOnce")
			.and("be.calledWithMatch", {
				type: "click"
			});
	});
});

describe("Accessibility", () => {
	it("setting tooltip on the host is reflected on the enhanced tooltip", () => {
		cy.mount(<Button icon="message-information" tooltip="Go home"></Button>);

		cy.get("[ui5-button]")
			.shadow()
			.find("[ui5-tooltip]")
			.should("have.text", "Go home");

		// The opener button points at the tooltip via data-ui5-has-tooltip.
		cy.get("[ui5-button]")
			.shadow()
			.find("button[data-ui5-has-tooltip]")
			.should("exist");
	});

	it("tooltip from inner icon is propagated", () => {
		cy.mount(<Button icon="download" accessibleName="Download application"></Button>);

		cy.get("[ui5-button]")
			.shadow()
			.find("[ui5-tooltip]")
			.should("have.text", "Download");
	});

	it("tooltip not displayed when there is a text", () => {
		cy.mount(<Button icon="home">Action</Button>);

		cy.get("[ui5-button]")
			.shadow()
			.find("[ui5-tooltip]")
			.should("not.exist");
	});

	it("aria-label is properly applied on the button tag", () => {
		cy.mount(<Button design="Emphasized">Action</Button>);

		cy.get("[ui5-button]")
			.shadow()
			.find("button")
			.as("button");

		cy.get("@button")
			.should("have.attr", "aria-label", "Action");

		cy.get("@button")
			.should("have.attr", "aria-description", Button.i18nBundle.getText(BUTTON_ARIA_TYPE_EMPHASIZED));
	});

	it("aria-label uses accessibleName when both text and accessibleName are provided", () => {
		cy.mount(<Button accessibleName="Custom Action Label">Button Text</Button>);

		cy.get("[ui5-button]")
			.shadow()
			.find("button")
			.as("button");

		cy.get("@button")
			.should("have.attr", "aria-label", "Custom Action Label");
	});

	it("aria-expanded is properly applied on the button tag", () => {
		cy.mount(<Button icon="home" design="Emphasized">Action Bar Button</Button>);

		cy.get("[ui5-button]")
			.as("button");

		cy.get<Button>("@button")
			.then($el => {
				$el.get(0).accessibilityAttributes = {
					expanded: "true",
				};
			});

		cy.get("@button")
			.shadow()
			.find("button")
			.should("have.attr", "aria-expanded", "true");

		cy.get<Button>("@button")
			.then($el => {
				$el.get(0).accessibilityAttributes = {
					expanded: "false",
				};
			});

		cy.get("@button")
			.shadow()
			.find("button")
			.should("have.attr", "aria-expanded", "false");
	});

	it("setting accessible-role on the host is reflected on the button tag", () => {
		cy.mount(<Button accessibleRole="Link"> Navigation Button </Button>);

		cy.get("[ui5-button]")
			.shadow()
			.find("button")
			.as("button");

		cy.get("@button")
			.should("have.attr", "role", "link");
	});

	it("not setting accessible-role on the host keeps the correct role on the button tag", () => {
		cy.mount(<Button icon="home" design="Emphasized">Action Bar Button</Button>);

		cy.get("[ui5-button]")
			.shadow()
			.find("button")
			.as("button");

		cy.get("@button")
			.should("have.attr", "role", "button");
	});

	it("accessibleDescription in combination with design property applied on the button tag", () => {
		cy.mount(<Button design="Negative" accessibleDescription="Decline">Content</Button>);

		cy.get("[ui5-button]")
			.shadow()
			.find("button")
			.as("button");

		cy.get("@button")
			.should("have.attr", "aria-description", "Decline Negative Action");
	});


	it("accessibleName when the button has a ui5-button-badge with more than 1 items", () => {
		cy.mount(
			<Button accessibleName="Download">
				<ButtonBadge design="OverlayText" text="999+" slot="badge"></ButtonBadge>
			</Button>
		);
		cy.get("[ui5-button]")
			.shadow()
			.find("button")
			.as("button");

		cy.get("@button")
			.should("have.attr", "aria-label", `Download 999+ items`);
	});

	it("accessibleName when the button has a ui5-button-badge with 1 item", () => {
		cy.mount(
			<Button design="Emphasized" accessibleName="Download">
				<ButtonBadge text="1" design="InlineText" slot="badge"></ButtonBadge>
			</Button>
		);
		cy.get("[ui5-button]")
			.shadow()
			.find("button")
			.as("button");

		cy.get("@button")
			.should("have.attr", "aria-label", `Download 1 item`);

		cy.get("@button")
			.should("have.attr", "aria-description", Button.i18nBundle.getText(BUTTON_ARIA_TYPE_EMPHASIZED));
	});

	it("setting accessible-name-ref on the host is reflected on the button tag", () => {
		cy.mount(
			<>
				<Button icon="download" accessibleName="Help me" accessibleNameRef="1download-text"></Button>
				<Label id="1download-text">Download Application</Label>
			</>
		);

		cy.get("[ui5-button]")
			.shadow()
			.find("button")
			.as("button");

		cy.get("@button")
			.should("have.attr", "aria-label", "Download Application");
	});

	it("aria-haspopup and aria-controls are properly applied on the button tag", () => {
		cy.mount(<Button>Show Registration Dialog</Button>);

		cy.get("[ui5-button]")
			.as("button");

		cy.get<Button>("@button")
			.then($el => {
				$el.get(0).accessibilityAttributes = {
					hasPopup: "dialog",
					controls: "registration-dialog",
				};
			});

		cy.get("@button")
			.shadow()
			.find("button")
			.should("have.attr", "aria-haspopup", "dialog");

		cy.get("@button")
			.shadow()
			.find("button")
			.should("have.attr", "aria-controls", "registration-dialog");
	});

	it("aria-label and aria-keyshortcuts are properly applied on the button tag", () => {
		cy.mount(<Button accessibilityAttributes={{ariaKeyShortcuts: "Alt+G", ariaLabel: "Some text"}}>Show Registration Dialog</Button>);

		cy.get("[ui5-button]")
			.as("button");

		cy.get<Button>("@button")
			.then($el => {
				$el.get(0).accessibilityAttributes = {
					ariaKeyShortcuts: "Alt+G",
					ariaLabel: "Some text",
				};
			});

		cy.get("@button")
			.shadow()
			.find("button")
			.should("have.attr", "aria-label", "Some text");

		cy.get("@button")
			.shadow()
			.find("button")
			.should("have.attr", "aria-keyshortcuts", "Alt+G");
	});

	it("aria-busy is properly applied on the button with busy indicator", () => {
		cy.mount(<Button loading></Button>);

		cy.get("[ui5-button]")
			.as("button");

		cy.get("@button")
			.shadow()
			.find("button")
			.should("have.attr", "aria-busy", "true");
	});

	it("setting accessible-description is applied to button tag", () => {
		cy.mount(<Button accessibleDescription="A long description."></Button>);

		cy.get("[ui5-button]")
			.shadow()
			.find("button")
			.as("button");

		cy.get("@button")
			.should("have.attr", "aria-description", "A long description.");
	});

	it("tooltip text is merged into aria-description on a text button", () => {
		cy.mount(<Button tooltip="Saves the document">Save</Button>);

		cy.get("[ui5-button]")
			.shadow()
			.find("button")
			.as("button");

		cy.get("@button")
			.should("have.attr", "aria-description", "Saves the document");
	});

	it("tooltip text is appended after accessible-description and type in aria-description", () => {
		cy.mount(<Button design="Emphasized" accessibleDescription="Decline" tooltip="Saves the document">Save</Button>);

		cy.get("[ui5-button]")
			.shadow()
			.find("button")
			.as("button");

		cy.get("@button")
			.should("have.attr", "aria-description", `Decline ${Button.i18nBundle.getText(BUTTON_ARIA_TYPE_EMPHASIZED)} Saves the document`);
	});

	it("tooltip serving as the accessible name is not duplicated into aria-description", () => {
		cy.mount(<Button icon={employee} tooltip="Employee"></Button>);

		cy.get("[ui5-button]")
			.shadow()
			.find("button")
			.as("button");

		cy.get("@button")
			.should("have.attr", "aria-label", "Employee");

		cy.get("@button")
			.should("not.have.attr", "aria-description");
	});

	it("button with a badge", () => {
		cy.mount(
			<Button design="Emphasized" icon={employee}>Emphasized
				<ButtonBadge design="OverlayText" text="999+" slot="badge"></ButtonBadge>
			</Button>
		);

		cy.get("[ui5-button]")
			.find("ui5-button-badge")
			.as("badge");

		cy.get("@badge")
			.shadow()
			.find("ui5-tag")
			.as("tag");

		cy.get("@tag")
			.should("have.attr", "design", "Critical");

		cy.get("@tag")
			.should("have.text", "999+");
	});

	it("accessibilityInfo returns correct properties for different button states", () => {
		cy.mount(<Button design="Emphasized" accessibleDescription="Submit form">Submit</Button>);

		cy.get<Button>("[ui5-button]")
			.then($button => {
				const button = $button.get(0);
				const info = button.accessibilityInfo;

				expect(info.description).to.include("Submit form");
				expect(info.description).to.include(Button.i18nBundle.getText(BUTTON_ARIA_TYPE_EMPHASIZED));
				expect(info.role).to.equal("button");
				expect(info.type).to.equal(Button.i18nBundle.getText(BUTTON_ROLE_DESCRIPTION));
				expect(info.disabled).to.be.false;
			});
	});

	it("accessibilityInfo reflects custom role and disabled state", () => {
		cy.mount(<Button accessibleRole="Link" disabled>Navigate</Button>);

		cy.get<Button>("[ui5-button]")
			.then($button => {
				const button = $button.get(0);
				const info = button.accessibilityInfo;

				expect(info.role).to.equal("link");
				expect(info.type).to.equal(Button.i18nBundle.getText(LINK_ROLE_DESCRIPTION));
				expect(info.disabled).to.be.true;
				expect(info.description).to.be.undefined;
			});
	});

	it("accessibilityInfo updates when properties change", () => {
		cy.mount(<Button>Click me</Button>);

		cy.get<Button>("[ui5-button]")
			.as("button");

		cy.get<Button>("@button")
			.then($button => {
				const button = $button.get(0);
				expect(button.accessibilityInfo.disabled).to.be.false;
				expect(button.accessibilityInfo.role).to.equal("button");

				button.disabled = true;
				button.accessibleRole = "Link";
				button.design = "Negative";
			});

		cy.get<Button>("@button")
			.then($button => {
				const button = $button.get(0);
				const info = button.accessibilityInfo;

				expect(info.disabled).to.be.true;
				expect(info.role).to.equal("link");
				expect(info.description).to.include("Negative Action");
			});
	});
});

describe("Button form attribute", () => {
	it("should submit an external form using form attribute", () => {
		const submitSpy = cy.spy().as("submitSpy");

		cy.mount(
			<div>
				<form id="externalForm" onSubmit={e => {
					e.preventDefault();
					submitSpy();
				}}>
					<input name="test" defaultValue="value" />
				</form>
				<Button form="externalForm" type="Submit">Submit External Form</Button>
			</div>
		);

		cy.get("[ui5-button]")
			.realClick();

		cy.get("@submitSpy")
			.should("have.been.calledOnce");
	});

	it("should reset an external form using form attribute", () => {
		cy.mount(
			<div>
				<form id="resetForm">
					<input name="test" id="testInput" defaultValue="initial" />
				</form>
				<Button form="resetForm" type="Reset">Reset External Form</Button>
			</div>
		);

		// Change the input value
		cy.get("#testInput")
			.clear()
			.realType("changed");

		cy.get("#testInput")
			.should("have.value", "changed");

		// Click the reset button
		cy.get("[ui5-button]")
			.realClick();

		// Verify the form was reset
		cy.get("#testInput")
			.should("have.value", "initial");
	});

	it("should not submit when form attribute references non-existent form", () => {
		const submitSpy = cy.spy().as("submitSpy");

		cy.mount(
			<div>
				<form id="realForm" onSubmit={e => {
					e.preventDefault();
					submitSpy();
				}}>
					<input name="test" defaultValue="value" />
				</form>
				<Button form="nonExistentForm" type="Submit">Submit</Button>
			</div>
		);

		cy.get("[ui5-button]")
			.realClick();

		cy.get("@submitSpy")
			.should("not.have.been.called");
	});

	it("should prioritize form attribute over parent form", () => {
		const parentFormSubmitSpy = cy.spy().as("parentFormSubmit");
		const externalFormSubmitSpy = cy.spy().as("externalFormSubmit");

		cy.mount(
			<div>
				<form id="externalForm" onSubmit={e => {
					e.preventDefault();
					externalFormSubmitSpy();
				}}>
					<input name="external" defaultValue="external" />
				</form>
				<form id="parentForm" onSubmit={e => {
					e.preventDefault();
					parentFormSubmitSpy();
				}}>
					<input name="parent" defaultValue="parent" />
					<Button form="externalForm" type="Submit">Submit External</Button>
				</form>
			</div>
		);

		cy.get("[ui5-button]")
			.realClick();

		cy.get("@externalFormSubmit")
			.should("have.been.calledOnce");
		cy.get("@parentFormSubmit")
			.should("not.have.been.called");
	});

	it("should fall back to parent form when form attribute is not set", () => {
		const submitSpy = cy.spy().as("submitSpy");

		cy.mount(
			<form onSubmit={e => {
				e.preventDefault();
				submitSpy();
			}}>
				<input name="test" defaultValue="value" />
				<Button type="Submit">Submit Parent Form</Button>
			</form>
		);

		cy.get("[ui5-button]")
			.realClick();

		cy.get("@submitSpy")
			.should("have.been.calledOnce");
	});
});

describe("Button enhanced tooltip", () => {
	it("renders an enhanced (visual) tooltip reflecting the tooltip property", () => {
		cy.mount(<Button id="b" tooltip="Save the document">Save</Button>);

		cy.get("#b")
			.shadow()
			.find("[ui5-tooltip]")
			.should("exist")
			.and("have.text", "Save the document");
	});

	it("does not set the native title attribute", () => {
		cy.mount(<Button id="b2" tooltip="No native title">Save</Button>);
		cy.get("#b2").shadow().find("button").should("not.have.attr", "title");
	});

	it("renders no enhanced tooltip when there is no tooltip text", () => {
		cy.mount(<Button id="b3">Save</Button>);
		cy.get("#b3").shadow().find("[ui5-tooltip]").should("not.exist");
	});

	it("icon-only button exposes the tooltip as its accessible name", () => {
		cy.mount(<Button id="b4" icon="home" tooltip="Go home"></Button>);

		// With the native title gone, aria-label must carry the accessible name.
		cy.get("#b4")
			.shadow()
			.find("button")
			.should("have.attr", "aria-label", "Go home");
	});

	it("renders its tooltip inside the root button element", () => {
		cy.mount(<Button icon="edit" tooltip="Edit" />);
		cy.get("[ui5-button]").shadow().find("button.ui5-button-root [ui5-tooltip]")
			.should("exist");
	});
});
