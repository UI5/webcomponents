# Example Specs

Five complete, copy-ready specs demonstrating all conventions. Use these as a starting point — adapt imports and assertions to the actual component.

---

## Basic component spec (Button)

Demonstrates: attribute selectors, TypeScript generics, `realClick` + separate `cy.realPress`, stub as JSX prop, disabled state, ARIA in shadow DOM.

```typescript
import Button from "../../src/Button.js";

describe("Button", () => {
	it("fires click event", () => {
		cy.mount(<Button onClick={cy.stub().as("click")}>Press</Button>);

		cy.get<Button>("[ui5-button]")
			.realClick();

		cy.get("@click")
			.should("have.been.calledOnce");
	});

	it("supports keyboard activation", () => {
		cy.mount(<Button onClick={cy.stub().as("click")}>Press</Button>);

		cy.get<Button>("[ui5-button]")
			.realClick();
		cy.get<Button>("[ui5-button]")
			.should("be.focused");
		cy.realPress("Space");
		cy.realPress("Enter");

		cy.get("@click")
			.should("have.been.calledThrice");
	});

	it("does not fire click when disabled", () => {
		cy.mount(<Button disabled onClick={cy.stub().as("click")}>Press</Button>);

		cy.get<Button>("[ui5-button]")
			.realClick({ force: true }); // force bypasses the pointer-events: none on disabled elements

		cy.get("@click")
			.should("not.have.been.called");
	});

	it("renders accessible name", () => {
		cy.mount(<Button accessibleName="Close dialog" />);

		cy.get<Button>("[ui5-button]")
			.shadow()
			.find("button")
			.should("have.attr", "aria-label", "Close dialog");
	});
});
```

---

## Popup component spec (Popover)

Demonstrates: `invoke("prop", "open", true)` for programmatic open, `ui5PopoverOpened` custom command, shadow DOM assertion, `cy.realPress` for keyboard close.

```typescript
import Popover from "../../src/Popover.js";
import Button from "../../src/Button.js";

describe("Popover", () => {
	it("opens and shows content", () => {
		cy.mount(
			<>
				<Button id="btn">Open</Button>
				<Popover opener="btn">
					<span>Content</span>
				</Popover>
			</>
		);

		cy.get<Popover>("[ui5-popover]")
			.invoke("prop", "open", true);

		cy.get<Popover>("[ui5-popover]")
			.ui5PopoverOpened();

		cy.get<Popover>("[ui5-popover]")
			.find("span")
			.should("have.text", "Content");
	});

	it("closes on Escape", () => {
		cy.mount(
			<>
				<Button id="btn">Open</Button>
				<Popover opener="btn">
					<span>Content</span>
				</Popover>
			</>
		);

		cy.get<Popover>("[ui5-popover]")
			.invoke("prop", "open", true);

		cy.get<Popover>("[ui5-popover]")
			.ui5PopoverOpened();

		cy.realPress("Escape");

		cy.get<Popover>("[ui5-popover]")
			.ui5PopoverClosed();
	});
});
```

---

## Input component spec (type and value)

Demonstrates: `realClick` to focus, standalone `cy.realType`, `have.prop` vs `have.attr`, shadow DOM inner element assertion.

```typescript
import Input from "../../src/Input.js";

describe("Input", () => {
	it("accepts typed text and reflects the value", () => {
		cy.mount(<Input />);

		cy.get<Input>("[ui5-input]")
			.as("input");

		cy.get("@input")
			.realClick();

		cy.get<Input>("@input")
			.should("be.focused");

		cy.realType("Hello World");

		cy.get("@input")
			.should("have.prop", "value", "Hello World");

		cy.get("@input")
			.shadow()
			.find("input")
			.should("have.value", "Hello World");
	});

	it("fires change event on Enter", () => {
		cy.mount(<Input onChange={cy.stub().as("change")} />);

		cy.get<Input>("[ui5-input]")
			.realClick();
		cy.get<Input>("[ui5-input]")
			.should("be.focused");

		cy.realType("changed");
		cy.realPress("Enter");

		cy.get("@change")
			.should("have.been.calledOnce");
	});

	it("does not accept input when disabled", () => {
		cy.mount(<Input disabled value="initial" onChange={cy.stub().as("change")} />);

		cy.get<Input>("[ui5-input]")
			.realClick({ force: true }); // force bypasses the pointer-events: none on disabled elements

		cy.get<Input>("[ui5-input]")
			.should("have.prop", "value", "initial");

		cy.get("@change")
			.should("not.have.been.called");
	});
});
```

---

## Dialog keyboard interaction spec

Demonstrates: `invoke("prop", "open", true)` to open programmatically, `ui5DialogOpened` custom command, focus assertion with `should("be.focused")`, TAB trap verification.

```typescript
import Dialog from "../../src/Dialog.js";
import ToolbarButton from "../../src/ToolbarButton.js";

describe("Dialog", () => {
	it("traps focus inside the dialog on Tab", () => {
		cy.mount(
			<Dialog id="dialog">
				<ToolbarButton id="btn" slot="footer" text="OK" />
			</Dialog>
		);

		cy.get("#dialog")
			.invoke("prop", "open", true);

		cy.get<Dialog>("#dialog")
			.ui5DialogOpened();

		cy.get("#btn")
			.should("be.focused");

		cy.realPress("Tab");

		cy.get("#btn")
			.should("be.focused");
	});

	it("closes on Escape", () => {
		cy.mount(
			<Dialog id="dialog">
				<ToolbarButton id="btn" slot="footer" text="OK" />
			</Dialog>
		);

		cy.get("#dialog")
			.invoke("prop", "open", true);

		cy.get<Dialog>("#dialog")
			.ui5DialogOpened();

		cy.realPress("Escape");

		cy.get<Dialog>("#dialog")
			.ui5DialogClosed();
	});
});
```

---

## ARIA attributes spec (MultiInput)

Demonstrates: shadow DOM traversal, i18n bundle import, ARIA attribute assertion without hardcoded strings.

```typescript
import MultiInput from "../../src/MultiInput.js";
import { MULTIINPUT_ROLEDESCRIPTION_TEXT } from "../../src/generated/i18n/i18n-defaults.js";

describe("MultiInput — ARIA", () => {
	it("inner input has correct aria-roledescription from i18n bundle", () => {
		cy.mount(<MultiInput />);

		cy.get<MultiInput>("[ui5-multi-input]")
			.shadow()
			.find("input")
			.should(
				"have.attr",
				"aria-roledescription",
				MultiInput.i18nBundle.getText(MULTIINPUT_ROLEDESCRIPTION_TEXT)
			)
			.and("not.have.attr", "aria-expanded");
	});
});
```

---

## Icon usage spec (Button with icon)

Demonstrates: named icon import, `name` prop passed as imported value (not a string literal), standalone `Icon` assertion.

```typescript
import Button from "../../src/Button.js";
import Icon from "../../src/Icon.js";
import edit from "@ui5/webcomponents-icons/dist/edit.js";
import home from "@ui5/webcomponents-icons/dist/home.js";

describe("Icon usage", () => {
	it("renders button with icon using the imported icon name", () => {
		cy.mount(<Button icon={edit}>Edit</Button>);

		cy.get<Button>("[ui5-button]")
			.shadow()
			.find("[ui5-icon]")
			.should("exist");
	});

	it("renders standalone icon with the imported icon name", () => {
		cy.mount(<Icon name={home} />);

		cy.get<Icon>("[ui5-icon]")
			.should("have.attr", "name", home);
	});
});
```
