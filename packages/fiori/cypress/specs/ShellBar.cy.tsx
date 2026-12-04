import ShellBar from "../../src/ShellBar.js";
import ShellBarItem from "../../src/ShellBarItem.js";
import ShellBarSpacer from "../../src/ShellBarSpacer.js";
import activities from "@ui5/webcomponents-icons/dist/activities.js";
import navBack from "@ui5/webcomponents-icons/dist/nav-back.js";
import sysHelp from "@ui5/webcomponents-icons/dist/sys-help.js";
import da from "@ui5/webcomponents-icons/dist/da.js";
import "@ui5/webcomponents-icons/dist/accept.js";
import "@ui5/webcomponents-icons/dist/alert.js";
import "@ui5/webcomponents-icons/dist/feedback.js";
import "@ui5/webcomponents-icons/dist/disconnected.js";
import "@ui5/webcomponents-icons/dist/incoming-call.js";
import Input from "@ui5/webcomponents/dist/Input.js";
import Button from "@ui5/webcomponents/dist/Button.js";
import ToggleButton from "@ui5/webcomponents/dist/ToggleButton.js";
import ListItemStandard from "@ui5/webcomponents/dist/ListItemStandard.js";
import Avatar from "@ui5/webcomponents/dist/Avatar.js";
import Switch from "@ui5/webcomponents/dist/Switch.js";
import ShellBarBranding from "../../src/ShellBarBranding.js";
import ShellBarSearch from "../../src/ShellBarSearch.js";

const RESIZE_THROTTLE_RATE = 300; // ms

// Assert the tooltip the opener points at (data-ui5-has-tooltip) exists in the
// opener's root and has the expected text, replacing the old native-title check.
function expectTooltipText(opener: Element, expected: string) {
	const id = opener.getAttribute("data-ui5-has-tooltip");
	expect(id, "opener points at a tooltip").to.be.a("string").and.not.be.empty;
	const root = opener.getRootNode() as ShadowRoot;
	const tooltip = root.querySelector(`[ui5-tooltip]#${id}`);
	expect(tooltip, "related ui5-tooltip exists").to.exist;
	expect(tooltip!.textContent!.trim(), "tooltip text").to.equal(expected);
}

describe("Responsiveness", () => {
	function basicTemplate() {
		return <ShellBar
			id="shellbar"
			primaryTitle="Product Title"
			secondaryTitle="Solution name"
			notificationsCount="99+"
			showNotifications={true}
			showProductSwitch={true}
		>
			<ToggleButton id="assistant" icon={da} slot="assistant"></ToggleButton>

			<Avatar slot="profile">
				<img src="https://sdk.openui5.org/test-resources/sap/f/images/Woman_avatar_01.png" />
			</Avatar>

			<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />

			<Button icon={navBack} slot="startButton" id="start-button"></Button>

			<ShellBarItem id="disc" icon={activities} text="Disconnect"></ShellBarItem>
			<ShellBarItem id="call" icon={sysHelp} text="Incoming Calls" stable-dom-ref="call"></ShellBarItem>

			<Input placeholder="Instructions" slot="searchField" showSuggestions={true} valueState="Information">
				<div slot="valueStateMessage">Instructions</div>
			</Input>

			<Switch design="Textual" textOn="PR0" textOff="PR0" slot="startContent"></Switch>
			{/* <ToggleButton slot="endContent" text="PR2" data-hide-order="2">PR2</ToggleButton> */}
			<ToggleButton slot="endContent" data-hide-order="2">PR2</ToggleButton>
		</ShellBar>;
	}

	function templateWithMenuItems() {
		return <ShellBar
			id="shellbar"
			primaryTitle="Product Title"
			secondaryTitle="Solution name"
			notificationsCount="99+"
			showNotifications={true}
			showProductSwitch={true}
		>
			<ToggleButton icon={da} slot="assistant"></ToggleButton>
			<ListItemStandard id="menu-item-1" slot="menuItems" data-key="key1">Application 1</ListItemStandard>
			<ListItemStandard id="menu-item-2" slot="menuItems" data-key="key2">Application 2</ListItemStandard>
			<ListItemStandard slot="menuItems" data-key="key3">Application 3</ListItemStandard>
			<ListItemStandard slot="menuItems" data-key="key4">Application 4</ListItemStandard>
			<ListItemStandard slot="menuItems" data-key="key5">Application 5</ListItemStandard>
			<Avatar slot="profile">
				<img src="https://sdk.openui5.org/test-resources/sap/f/images/Woman_avatar_01.png" />
			</Avatar>

			<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />

			<Button icon={navBack} slot="startButton" id="start-button"></Button>

			<ShellBarItem id="disc" icon={activities} text="Disconnect"></ShellBarItem>
			<ShellBarItem id="call" icon={sysHelp} text="Incoming Calls"></ShellBarItem>

			<Input placeholder="Instructions" slot="searchField" showSuggestions={true} valueState="Information">
				<div slot="valueStateMessage">Instructions</div>
			</Input>
		</ShellBar>;
	}

	function templateWithOnlyOneAction() {
		return <ShellBar
			id="shellbar"
			primaryTitle="Product Title"
			secondaryTitle="Solution name"
			notificationsCount="99+"
			showNotifications={true}
			showProductSwitch={true}
		>
			<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
		</ShellBar>;
	}
	beforeEach(() => {
		cy.mount(basicTemplate()).as("html");

		// breakpoints are set on resize event
		// eslint-disable-next-line cypress/no-unnecessary-waiting
		cy.wait(RESIZE_THROTTLE_RATE);

		cy.get("#shellbar")
			.as("shellbar");
	});
	afterEach(() => {
		cy.viewport(1920, 1080);
	});

	it("tests XL Breakpoint 1920px", () => {
		cy.viewport(1920, 1080);

		cy.get("@shellbar").should("have.prop", "breakpointSize", "XL");

		cy.get("@shellbar").find("ui5-toggle-button[slot='assistant']").as("assistant");
		cy.get("@shellbar").find("ui5-button[slot='startButton']").as("backButton");
		cy.get("@shellbar").shadow().find(".ui5-shellbar-title").as("primaryTitle");
		cy.get("@shellbar").shadow().find(".ui5-shellbar-secondary-title").as("secondaryTitle");
		cy.get("@shellbar").shadow().find(".ui5-shellbar-custom-item").as("customActionIcon1");
		cy.get("@shellbar").shadow().find(".ui5-shellbar-bell-button").as("notificationsIcon");
		cy.get("@shellbar").shadow().find(".ui5-shellbar-image-button").as("profileIcon");
		cy.get("@shellbar").shadow().find(".ui5-shellbar-button-product-switch").as("productSwitchIcon");

		cy.get("@assistant").should("be.visible");
		// V2: Overflow button uses conditional rendering - not rendered when nothing overflows
		cy.get("@shellbar").shadow().find(".ui5-shellbar-overflow-button").should("not.exist");
		cy.get("@backButton").should("be.visible");
		cy.get("@primaryTitle").should("be.visible");
		cy.get("@secondaryTitle").should("be.visible");
		cy.get("@customActionIcon1").should("be.visible");
		cy.get("@notificationsIcon").should("be.visible");
		cy.get("@profileIcon").should("be.visible");
		cy.get("@productSwitchIcon").should("be.visible");
	});

	it("tests S Breakpoint and overflow 500px", () => {
		cy.viewport(500, 1680);

		cy.get("@shellbar").should("have.prop", "breakpointSize", "S");

		cy.get("@shellbar").find("ui5-toggle-button[slot='assistant']").as("assistant");
		cy.get("@shellbar").find("ui5-button[slot='startButton']").as("backButton");
		cy.get("@shellbar").shadow().find(".ui5-shellbar-custom-item").as("customActionIcon1");
		cy.get("@shellbar").shadow().find(".ui5-shellbar-bell-button").as("notificationsIcon");
		cy.get("@shellbar").shadow().find(".ui5-shellbar-image-button").as("profileIcon");
		cy.get("@shellbar").shadow().find(".ui5-shellbar-button-product-switch").as("productSwitchIcon");

		cy.get("@assistant").should("be.visible");
		// V2: Overflow button uses conditional rendering - not rendered when nothing overflows
		cy.get("@shellbar").shadow().find(".ui5-shellbar-overflow-button").should("not.exist");
		cy.get("@backButton").should("be.visible");
		cy.get("@customActionIcon1").should("be.visible");
		cy.get("@notificationsIcon").should("be.visible");
		cy.get("@profileIcon").should("be.visible");
		cy.get("@productSwitchIcon").should("be.visible");
	});

	it("tests XL Breakpoint 1820px", () => {
		cy.viewport(1820, 1680);

		cy.get("@shellbar").should("have.prop", "breakpointSize", "L");
	});

	it("tests L Breakpoint 1400px", () => {
		cy.viewport(1400, 1680);

		cy.get("@shellbar").should("have.prop", "breakpointSize", "L");

		cy.get("@shellbar").find("ui5-toggle-button[slot='assistant']").as("assistant");
		cy.get("@shellbar").find("ui5-button[slot='startButton']").as("backButton");
		cy.get("@shellbar").shadow().find(".ui5-shellbar-title").as("primaryTitle");
		cy.get("@shellbar").shadow().find(".ui5-shellbar-secondary-title").as("secondaryTitle");
		cy.get("@shellbar").shadow().find(".ui5-shellbar-search-button").as("searchIcon");
		cy.get("@shellbar").shadow().find(".ui5-shellbar-custom-item").as("customActionIcon1");
		cy.get("@shellbar").shadow().find(".ui5-shellbar-bell-button").as("notificationsIcon");
		cy.get("@shellbar").shadow().find(".ui5-shellbar-image-button").as("profileIcon");
		cy.get("@shellbar").shadow().find(".ui5-shellbar-button-product-switch").as("productSwitchIcon");

		cy.get("@assistant").should("be.visible");
		// V2: Overflow button uses conditional rendering - not rendered when nothing overflows
		cy.get("@shellbar").shadow().find(".ui5-shellbar-overflow-button").should("not.exist");
		cy.get("@backButton").should("be.visible");
		cy.get("@primaryTitle").should("be.visible");
		cy.get("@secondaryTitle").should("be.visible");
		cy.get("@searchIcon").should("be.visible");
		cy.get("@customActionIcon1").should("be.visible");
		cy.get("@notificationsIcon").should("be.visible");
		cy.get("@profileIcon").should("be.visible");
		cy.get("@productSwitchIcon").should("be.visible");
	});

	it("tests M Breakpoint 870px", () => {
		cy.viewport(870, 1680);

		cy.get("@shellbar").should("have.prop", "breakpointSize", "M");

		cy.get("@shellbar").find("ui5-toggle-button[slot='assistant']").as("assistant");
		cy.get("@shellbar").find("ui5-button[slot='startButton']").as("backButton");
		cy.get("@shellbar").shadow().find(".ui5-shellbar-title").as("primaryTitle");
		cy.get("@shellbar").shadow().find(".ui5-shellbar-search-button").as("searchIcon");
		cy.get("@shellbar").shadow().find(".ui5-shellbar-bell-button").as("notificationsIcon");
		cy.get("@shellbar").shadow().find(".ui5-shellbar-image-button").as("profileIcon");
		cy.get("@shellbar").shadow().find(".ui5-shellbar-button-product-switch").as("productSwitchIcon");

		cy.get("@assistant").should("be.visible");
		cy.get("@backButton").should("be.visible");
		cy.get("@primaryTitle").should("be.visible");
		cy.get("@searchIcon").should("be.visible");
		cy.get("@notificationsIcon").should("be.visible");
		cy.get("@profileIcon").should("be.visible");
		cy.get("@productSwitchIcon").should("be.visible");
	});

	it("tests S Breakpoint 320px", () => {
		cy.get("html").viewport("iphone-x");
		cy.get("@shellbar")
			.shadow()
			.find(".ui5-shellbar-overflow-button")
			.should("exist");
		cy.get("@shellbar")
			.shadow()
			.get("ui5-switch")
			.should("be.hidden");
	});

	it("tests items visibility in Lean mode", () => {
		cy.get("@shellbar")
			.find("ui5-button[slot='startButton']")
			.as("backButton");

		cy.get("@shellbar")
			.shadow()
			.find(".ui5-shellbar-search-button")
			.as("searchButton");

		cy.get("@shellbar")
			.shadow()
			.find(".ui5-shellbar-bell-button")
			.as("notificationsIcon");

		cy.get("@shellbar")
			.shadow()
			.find(".ui5-shellbar-image-button")
			.as("profileIcon");

		cy.get("@shellbar")
			.shadow()
			.find(".ui5-shellbar-button-product-switch")
			.as("productSwitchIcon");
	});

	it("tests logo and Primary title when no menuItems are presented", () => {
		cy.get("@shellbar")
			.shadow()
			.find(".ui5-shellbar-logo-area")
			.as("logoLink");

		cy.get("@logoLink").should("exist");
	});

	it("tests Primary title when menuItems are presented", () => {
		cy.mount(templateWithMenuItems()).as("html1");

		// V2: Menu button only renders at S breakpoint when menuItems exist
		// This is by design - menu button is mobile-only feature
		cy.viewport(510, 1680);

		cy.get("@shellbar")
			.shadow()
			.find(".ui5-shellbar-menu-button")
			.as("menuButton");

		cy.get("@menuButton").should("be.visible");
	});

	it("tests XXL Breakpoint Search bar", () => {
		cy.get("@shellbar").invoke("attr", "show-open-search-field", "true");
		cy.viewport(2560, 1080);
		cy.get("[slot='searchField']")
			.should("exist");
	});

	it("Test overflow button not showing, when only one action is presented", () => {
		cy.mount(templateWithOnlyOneAction()).as("html1");

		cy.get("html").viewport("iphone-6");
		// V2: Overflow button uses conditional rendering - not rendered when nothing overflows
		// This is more efficient than V1 which rendered but hid with CSS
		cy.get("@shellbar")
			.shadow()
			.find(".ui5-shellbar-overflow-button")
			.should("not.exist");
	});

	it("Test accessibility attributes on custom action buttons", () => {
		cy.mount(basicTemplate()).as("html");

		// V2: ShellBarItem properly supports accessibilityAttributes property
		// which are passed through to the ui5-button in its shadow root
		cy.get("@shellbar")
			.find(`[stable-dom-ref="call"]`)
			.as("call-item")
			.then($el => {
				($el.get(0) as any).accessibilityAttributes = { "hasPopup": "dialog", "expanded": "true" };
			});
		cy.get("@call-item")
			.shadow()
			.find("ui5-button")
			.shadow()
			.find("button")
			.should("have.attr", "aria-expanded", "true")
			.should("have.attr", "aria-haspopup", "dialog");
	});
});

describe("Slots", () => {
	describe("Profile slot", () => {
		it("forwards click from shellbar profile button to slotted avatar (mount pattern)", () => {
			const clickSpy = cy.spy().as("avatarClickSpy");
			const profileClickSpy = cy.spy().as("profileClickSpy");

			cy.mount(
				<div>
					<ShellBar id="test-shellbar">
						<Avatar
							id="test-avatar"
							slot="profile"
							interactive
							initials="XY"
						/>
					</ShellBar>
				</div>
			);

			cy.get("#test-avatar").then($el => {
				$el[0].addEventListener("ui5-click", clickSpy);
			});
			cy.get("#test-shellbar").then($el => {
				$el[0].addEventListener("ui5-profile-click", profileClickSpy);
			});

			cy.get("#test-shellbar").shadow().find(".ui5-shellbar-image-button").realClick();
			cy.get("@profileClickSpy").should("have.been.calledOnce");
			cy.get("@avatarClickSpy").should("have.been.calledOnce");
		});
	});

	describe("Content slot", () => {
		it("Test separators visibility", () => {
			function assertStartSeparatorVisibility(expectedExist: boolean) {
				cy.get("#shellbar")
					.shadow()
					.find(".ui5-shellbar-content-items > .ui5-shellbar-separator-start")
					.should(expectedExist ? "exist" : "not.exist");
			}
			function assertEndSeparatorVisibility(expectedExist: boolean) {
				cy.get("#shellbar")
					.shadow()
					.find(".ui5-shellbar-content-items > .ui5-shellbar-separator-end")
					.should(expectedExist ? "exist" : "not.exist");
			}

			cy.mount(
				<ShellBar id="shellbar" primaryTitle="Product Title" showNotifications={true} showProductSwitch={true}>
					<Button icon={navBack} slot="startButton"></Button>
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
					<Button slot="content">Start Button 1</Button>
					<Button slot="content" data-hide-order="1">Start Button 2</Button>
					<Button slot="content">Start Button 3</Button>
					<ShellBarSpacer slot="content" />
					<Button slot="content">End Button 1</Button>
					<Button slot="content" data-hide-order="1">End Button 2</Button>
					<Button slot="content">End Button 3</Button>
				</ShellBar>
			);

			// both separators should be visible
			assertStartSeparatorVisibility(true);
			assertEndSeparatorVisibility(true);

			cy.viewport(420, 1080);
			// only end separator should be hidden
			assertStartSeparatorVisibility(true);
			assertEndSeparatorVisibility(false);

			cy.viewport(320, 1080);
			// both separators should be hidden
			assertStartSeparatorVisibility(false);
			assertEndSeparatorVisibility(false);

			// once items are hidden, both separators should be rendered with the last visible item
			cy.get("#shellbar")
				.shadow()
				.find("div[id='content-2'] > .ui5-shellbar-separator-start")
				.should("exist");

			cy.get("#shellbar")
				.shadow()
				.find("div[id='content-6'] > .ui5-shellbar-separator-end")
				.should("exist");

			cy.viewport(1920, 1080);
			// both separators should be visible
			assertStartSeparatorVisibility(true);
			assertEndSeparatorVisibility(true);

			// once items are shown, both separators shouldn't be rendered with the last visible item
			cy.get("#shellbar")
				.shadow()
				.find("div[id='content-2'] > .ui5-shellbar-separator-start")
				.should("not.exist");

			cy.get("#shellbar")
				.shadow()
				.find("div[id='content-6'] > .ui5-shellbar-separator-end")
				.should("not.exist");
		});

		it("Should hide default-priority content items last-added-first (C, then B, then A)", () => {
			// Spec: with no data-hide-order, content items hide in "last added, first hidden" order.
			// So Item C (last added) hides first, then Item B, then Item A.
			cy.viewport(1920, 1080);

			cy.mount(
				<ShellBar id="shellbar" primaryTitle="Product Title" showNotifications={true} showProductSwitch={true}>
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
					<Button slot="content">Item A</Button>
					<Button slot="content">Item B</Button>
					<Button slot="content">Item C</Button>
				</ShellBar>
			);
			cy.wait(RESIZE_THROTTLE_RATE);
			cy.get("#shellbar").as("shellbar");

			// Wide: nothing hidden
			cy.get("@shellbar").invoke("prop", "hiddenItemsIds").should("deep.equal", []);

			// The three content items map to generated slots content-1 (A), content-2 (B), content-3 (C).
			// The hiddenItemsIds array order encodes the hide sequence; as width shrinks the content
			// items must enter it strictly as content-3, content-2, content-1 (last added, first hidden).
			const hiddenContent = () =>
				cy.get("@shellbar")
					.invoke("prop", "hiddenItemsIds")
					.then((ids: string[]) => ids.filter(id => id.startsWith("content-")));

			// Narrow enough that all three overflow: order must be C, B, A.
			cy.viewport(280, 1080);
			cy.wait(RESIZE_THROTTLE_RATE);
			hiddenContent().should("deep.equal", ["content-3", "content-2", "content-1"]);
		});


		it("Should hide separators at S breakpoint regardless of content visibility", () => {
			cy.viewport(1920, 1080);

			cy.mount(
				<ShellBar id="shellbar" primaryTitle="Product Title">
					<Button slot="content">Start Button 1</Button>
					<Button slot="content">Start Button 2</Button>
					<ShellBarSpacer slot="content" />
					<Button slot="content">End Button 1</Button>
					<Button slot="content">End Button 2</Button>
				</ShellBar>
			);

			// At large viewport, separators should be visible
			cy.get("[ui5-shellbar]") // get the shellbar again to reset the DOM ref after remount
				.shadow()
				.find(".ui5-shellbar-content-items > .ui5-shellbar-separator-start")
				.should("exist");
			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-content-items > .ui5-shellbar-separator-end")
				.should("exist");

			// Resize to S breakpoint (< 600px)
			cy.viewport(500, 1080);

			// At S breakpoint, separators should be hidden even if content items are still visible
			cy.get("[ui5-shellbar]").should("have.prop", "breakpointSize", "S");
			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-content-items > .ui5-shellbar-separator-start")
				.should("not.exist");
			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-content-items > .ui5-shellbar-separator-end")
				.should("not.exist");
		});
	});
	describe("Search field slot", () => {
		it("Test search button is not visible when the search field slot is empty", () => {
			cy.mount(
				<ShellBar id="shellbar"></ShellBar>
			);
			cy.get("#shellbar")
				.shadow()
				.find(".ui5-shellbar-search-button")
				.should("not.exist");
		});

		it("Test search button is visible when the search field slot is not empty", () => {
			cy.mount(
				<ShellBar id="shellbar">
					<Input slot="searchField"></Input>
				</ShellBar>
			);
			cy.get("#shellbar")
				.shadow()
				.find(".ui5-shellbar-search-button")
				.should("exist");
		});

		it("Test search button is not visible when the hide-search-button property is set to true", () => {
			cy.mount(
				<ShellBar id="shellbar" hideSearchButton={true}>
					<Input slot="searchField"></Input>
				</ShellBar>
			);
			cy.get("#shellbar")
				.shadow()
				.find(".ui5-shellbar-search-button")
				.should("not.exist");
		});

		it("Test search field is collapsed by default and expanded on click", () => {
			cy.mount(
				<ShellBar id="shellbar">
					<Input slot="searchField"></Input>
				</ShellBar>
			);
			cy.get("#shellbar").shadow().as("shellbar");
			cy.get("@shellbar").find(".ui5-shellbar-search-field").should("not.exist");
			cy.get("@shellbar").find(".ui5-shellbar-search-button").click();
			cy.get("@shellbar").find(".ui5-shellbar-search-field").should("exist");
		});

		it("Test search field is expanded by default when show-search-field is set to true", () => {
			cy.mount(
				<ShellBar id="shellbar" showSearchField={true}>
					<Input slot="searchField"></Input>
				</ShellBar>
			);
			cy.get("#shellbar")
				.shadow()
				.find(".ui5-shellbar-search-field")
				.should("exist");
		});

		// Regression: at narrow widths a legacy search field moves to a full-width overlay, which
		// removes the in-bar `.ui5-shellbar-search-field` from the DOM. The overflow algorithm keeps
		// measuring `.ui5-shellbar-search-field-area`, so the `ui5-shellbar-gap-start` (8px) spacing
		// must sit on that always-present area - not on the inner field. If it sits on the inner
		// field, the 8px is counted only while in the bar, so the measured width differs by 8px
		// between the in-bar and full-width states, `showFullWidthSearch` oscillates, and the render
		// queue throws "Web component processed too many times".
		it("Test legacy search gap is on the always-present area (prevents full-width render loop)", () => {
			cy.mount(
				<ShellBar id="shellbar" showSearchField={true}>
					<Input slot="searchField"></Input>
				</ShellBar>
			);

			cy.get("#shellbar").shadow().as("shellbar");

			// The gap lives on the always-rendered area...
			cy.get("@shellbar")
				.find(".ui5-shellbar-search-field-area")
				.should("have.class", "ui5-shellbar-gap-start");

			// ...and not on the inner field that is removed when the search goes full-width.
			cy.get("@shellbar")
				.find(".ui5-shellbar-search-field")
				.should("not.have.class", "ui5-shellbar-gap-start");
		});

		it("Test search button is not visible when a self-collapsible search field slot is empty", () => {
			cy.mount(
				<ShellBar id="shellbar">
					<ShellBarSearch slot="searchField"></ShellBarSearch>
				</ShellBar>
			);
			cy.get("#shellbar")
				.shadow()
				.find(".ui5-shellbar-search-button")
				.should("not.exist");
		});

		it("Test self-collapsible search is expanded and collapsed by the show-search-field property", () => {
			cy.mount(
				<ShellBar id="shellbar" showSearchField={true}>
					<ShellBarSearch id="search" slot="searchField"></ShellBarSearch>
				</ShellBar>
			);
			cy.get("#search").should("have.prop", "collapsed", false);
			cy.get("#shellbar").invoke("prop", "showSearchField", false);
			cy.get("#search").should("have.prop", "collapsed", true);
		});

		it("Test pressing Enter on empty search collapses it and keeps ShellBar state in sync", () => {
			cy.mount(
				<ShellBar id="shellbar" showSearchField={true}>
					<ShellBarSearch id="search" slot="searchField"></ShellBarSearch>
				</ShellBar>
			);

			// Initially expanded, ShellBar reflects the expanded state
			cy.get("#search").should("have.prop", "collapsed", false);
			cy.get("#shellbar").invoke("prop", "showSearchField").should("equal", true);

			// Focus the input and press Enter without a value
			cy.get("#search")
				.shadow()
				.find("input")
				.realClick();

			cy.get("#search")
				.shadow()
				.find("input")
				.realPress("Enter");

			// The search collapses AND the ShellBar's own state collapses in sync
			cy.get("#search").should("have.prop", "collapsed", true);
			cy.get("#shellbar").invoke("prop", "showSearchField").should("equal", false);
		});

		it("Test showSearchField property is false when using collapsed search field", () => {
			cy.mount(
				<ShellBar id="shellbar">
					<ShellBarSearch id="search" slot="searchField" collapsed></ShellBarSearch>
				</ShellBar>
			);
			cy.get("#search").should("have.prop", "collapsed", true);
			cy.get("#shellbar").invoke("prop", "showSearchField").should("equal", false);
		});

		it("Test search field is collapsed initially instead of being displayed in full width mode", () => {
			cy.viewport(500, 1080);
			cy.mount(
				// needs some content to trigger the full width mode
				<ShellBar id="shellbar" showSearchField={true} showNotifications={true} showProductSwitch={true}>
					<Button icon={navBack} slot="startButton"></Button>
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
					<Button slot="content">Start Button 1</Button>

					<Input id="search" slot="searchField"></Input>
				</ShellBar>
			);
			cy.get("#shellbar").invoke("prop", "showSearchField").should("equal", false);
		});

		it("Test self-collapsible search field is collapsed initially at S breakpoint", () => {
			cy.viewport(500, 1080);
			cy.mount(
				// needs some content to trigger the full width mode
				<ShellBar id="shellbar" showSearchField={true} showNotifications={true} showProductSwitch={true}>
					<Button icon={navBack} slot="startButton"></Button>
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
					<Button slot="content">Start Button 1</Button>

					<ShellBarSearch id="search" slot="searchField"></ShellBarSearch>
				</ShellBar>
			);
			cy.get("#shellbar").invoke("prop", "showSearchField").should("equal", false);
			cy.get("#search").should("have.prop", "collapsed", true);
		});

		it("Test self-collapsible search field is collapsed at S breakpoint without showSearchField", () => {
			cy.viewport(500, 1080);
			cy.mount(
				// needs some content to trigger the full width mode
				<ShellBar id="shellbar" showNotifications={true} showProductSwitch={true}>
					<Button icon={navBack} slot="startButton"></Button>
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
					<Button slot="content">Start Button 1</Button>

					<ShellBarSearch id="search" slot="searchField"></ShellBarSearch>
				</ShellBar>
			);
			cy.get("#shellbar").invoke("prop", "showSearchField").should("equal", false);
			cy.get("#search").should("have.prop", "collapsed", true);
		});

		it("Test search field added after delay still works with events", () => {
			cy.mount(
				<ShellBar id="shellbar" primaryTitle="Product Title" showNotifications={true}></ShellBar>
			);

			cy.get("#shellbar").as("shellbar");

			// Add search field after a timeout (simulating real-world scenario)
			cy.get("@shellbar").then(shellbar => {
				setTimeout(() => {
					const searchField = document.createElement("ui5-shellbar-search");
					searchField.setAttribute("slot", "searchField");
					searchField.setAttribute("id", "delayed-search");
					shellbar.get(0).appendChild(searchField);
				}, 100);
			});

			// Wait for the search field to be added
			cy.get("#delayed-search", { timeout: 1000 }).should("exist");

			// Search should now be visible and collapsed
			cy.get("#shellbar [slot='searchField']")
				.should("exist")
				.should("have.prop", "collapsed", true);

			// click the searchField to expand it
			cy.get("#shellbar [slot='searchField']")
				.click()
				.should("have.prop", "collapsed", false);
			// check shellbar's showSearchField property is also updated
			cy.get("@shellbar").invoke("prop", "showSearchField").should("equal", true);
		});

		it("Test search toggle in overflow expands search when clicked", () => {
			cy.mount(
				<ShellBar
					id="shellbar"
					primaryTitle="Product Title With Long Name"
					showNotifications={true}
					showProductSwitch={true}
					showSearchField={false}
				>
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
					<Button slot="content">Button 1</Button>
					<Button slot="content">Button 2</Button>
					<Button slot="content">Button 3</Button>
					<Button slot="content">Button 4</Button>
					<Button slot="content">Button 5</Button>
					<Button slot="content">Button 6</Button>
					<Button slot="content">Button 7</Button>
					<Button slot="content">Button 8</Button>
					<ShellBarSearch slot="searchField" placeholder="Search"></ShellBarSearch>
					<ShellBarItem icon={activities} text="Action 1"></ShellBarItem>
					<ShellBarItem icon={activities} text="Action 2"></ShellBarItem>
					<ShellBarItem icon={activities} text="Action 3"></ShellBarItem>
					<ShellBarItem icon={activities} text="Action 4"></ShellBarItem>
					<ShellBarItem icon={activities} text="Action 5"></ShellBarItem>
					<Avatar slot="profile">
						<img src="https://sdk.openui5.org/test-resources/sap/f/images/Woman_avatar_01.png" />
					</Avatar>
				</ShellBar>
			);

			// Use narrow viewport to force search into overflow
			// 280px is needed because search button only overflows after all other items
			cy.viewport(280, 800);
			cy.wait(RESIZE_THROTTLE_RATE);

			cy.get("#shellbar").as("shellbar");

			// Verify overflow button exists (search should be in overflow when closed)
			cy.get("@shellbar").should("have.prop", "breakpointSize", "S");

			// Verify search is collapsed and in overflow
			cy.get("@shellbar").should("have.prop", "showSearchField", false);
			cy.get("@shellbar").then(($shellbar) => {
				const shellbar = $shellbar[0] as any;
				expect(shellbar.hiddenItemsIds, "search should be hidden").to.include("search");
			});

			// Open overflow popover
			cy.get("@shellbar").invoke("prop", "overflowPopoverOpen", true);

			// verify popover is open
			cy.get("@shellbar")
				.shadow()
				.find(".ui5-shellbar-overflow-popover")
				.should("exist")
				.and("have.attr", "open");

			// Click search toggle in overflow popover
			cy.get("@shellbar")
				.shadow()
				.find(".ui5-shellbar-overflow-popover [data-action-id='search']")
				.should("exist")
				.realClick();

			// Verify search is expanded
			cy.get("@shellbar")
				.should("have.prop", "showSearchField", true);

			// Verify search field is visible
			cy.get("@shellbar")
				.find("[slot='searchField']")
				.should("be.visible");
		});

		it("Test search button hide/show priority", () => {
			cy.mount(
				<ShellBar 
					id="shellbar" 
					primaryTitle="Product Title"
					showNotifications={true}
					showProductSwitch={true}
					showSearchField={false}
				>
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
					<Button id="content1" slot="content">Content 1</Button>
					<Button id="content2" slot="content">Content 2</Button>
					<ShellBarSearch slot="searchField"></ShellBarSearch>
					<ShellBarItem icon={activities} id="action1" text="Action 1"></ShellBarItem>
					<ShellBarItem icon={activities} id="action2" text="Action 2"></ShellBarItem>
					<ShellBarItem icon={activities} id="action3" text="Action 3"></ShellBarItem>
					<Avatar slot="profile">
						<img src="https://sdk.openui5.org/test-resources/sap/f/images/Woman_avatar_01.png" />
					</Avatar>
				</ShellBar>
			);

			cy.get("#shellbar").as("shellbar");

			// wide viewport - search, content, actions all visible
			cy.viewport(1200, 800);
			cy.wait(RESIZE_THROTTLE_RATE);

			// Assert all elements are visible
			cy.get("@shellbar").shadow().find(".ui5-shellbar-search-toggle").should("be.visible");
			cy.get("#content1").should("be.visible");
			cy.get("#content2").should("be.visible");

			cy.get("#action1").should("be.visible");
			cy.get("#action2").should("be.visible");
			cy.get("#action3").should("be.visible");


			// Act - reduce viewport to hide action buttons
			cy.get("@shellbar").invoke("prop", "showSearchField", false);
			cy.viewport(350, 800);
			cy.wait(RESIZE_THROTTLE_RATE);

			// Assert action buttons are hidden and search are hidden, before the last content item
			cy.get("@shellbar").shadow().find(".ui5-shellbar-search-toggle").should("not.be.visible");
			cy.get("#content1").should("be.visible");

			// Act - increase viewport
			cy.viewport(400, 800);
			cy.wait(RESIZE_THROTTLE_RATE);

			// Assert search is visible again before with highest priority
			cy.get("#content1").should("be.visible");
			cy.get("@shellbar").shadow().find(".ui5-shellbar-search-toggle").should("be.visible");
		});
	});
});

describe("Events", () => {
	it("Test click on the search button fires search-button-click event", () => {
		cy.mount(
			<ShellBar>
				<Input slot="searchField"></Input>
			</ShellBar>
		);
		cy.get("[ui5-shellbar]")
			.as("shellbar");

		cy.get("@shellbar")
			.then(shellbar => {
				shellbar.get(0).addEventListener("ui5-search-button-click", cy.stub().as("searchButtonClick"));
			});

		cy.get("@shellbar")
			.shadow()
			.find(".ui5-shellbar-search-button")
			.as("searchButton");

		cy.get("@searchButton")
			.click();

		cy.get("@searchButtonClick")
			.should("have.been.calledOnce");
	});

	it("fires search-button-click with correct targetRef when ui5-shellbar-search is used", () => {
		cy.mount(
			<ShellBar>
				<ShellBarSearch slot="searchField" collapsed></ShellBarSearch>
			</ShellBar>
		);

		cy.get("[ui5-shellbar]").as("shellbar");

		cy.get("@shellbar").then(shellbar => {
			shellbar.get(0).addEventListener("ui5-search-button-click", cy.stub().as("searchButtonClick"));
		});

		// The toggle button lives inside ui5-shellbar-search's shadow DOM
		cy.get("[ui5-shellbar-search]")
			.shadow()
			.find(".ui5-shell-search-field-button")
			.click();

		cy.get("@searchButtonClick").should("have.been.calledOnce");

		// Capture the event args before asserting — the toggle button leaves the DOM
		// after the click expands the search field, which would break a chained assertion.
		cy.get("@searchButtonClick").then(stub => {
			const targetRef = (stub as sinon.SinonStub).firstCall.args[0].detail.targetRef;
			expect(targetRef).to.not.be.null;
		});
	});

	it("getSearchButtonDomRef returns the toggle button when ui5-shellbar-search is collapsed", () => {
		cy.mount(
			<ShellBar>
				<ShellBarSearch slot="searchField" collapsed></ShellBarSearch>
			</ShellBar>
		);

		cy.get("[ui5-shellbar]").then(async $shellbar => {
			const shellbar = $shellbar[0] as ShellBar;
			const ref = await shellbar.getSearchButtonDomRef();
			expect(ref).to.not.be.null;
			expect(ref!.classList.contains("ui5-shell-search-field-button")).to.be.true;
		});
	});

	it("getSearchButtonDomRef returns the search input when the search is expanded", () => {
		cy.viewport(1200, 800);
		cy.mount(
			<ShellBar showSearchField={true} disableSearchCollapse={true}>
				<ShellBarSearch slot="searchField" placeholder="Search"></ShellBarSearch>
			</ShellBar>
		);

		// Precondition: the search is expanded (not collapsed), so the toggle button is absent
		cy.get("[ui5-shellbar-search]").should("have.prop", "collapsed", false);

		cy.get("[ui5-shellbar]").then(async $shellbar => {
			const shellbar = $shellbar[0] as ShellBar;
			const ref = await shellbar.getSearchButtonDomRef();
			expect(ref, "expanded search resolves a focusable element").to.not.be.null;
			expect(ref!.localName, "the resolved element is the search input").to.equal("input");
		});
	});

	it("getSearchButtonDomRef opens the overflow and returns the search entry when the search is in overflow", () => {
		cy.mount(
			<ShellBar id="shellbar" primaryTitle="Product Title" showNotifications={true} showProductSwitch={true}>
				<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				<Button slot="content">Button 1</Button>
				<Button slot="content">Button 2</Button>
				<Button slot="content">Button 3</Button>
				<Button slot="content">Button 4</Button>
				<Button slot="content">Button 5</Button>
				<Button slot="content">Button 6</Button>
				<Button slot="content">Button 7</Button>
				<Button slot="content">Button 8</Button>
				<ShellBarSearch slot="searchField" placeholder="Search"></ShellBarSearch>
				<ShellBarItem icon={activities} text="Action 1"></ShellBarItem>
				<ShellBarItem icon={activities} text="Action 2"></ShellBarItem>
				<ShellBarItem icon={activities} text="Action 3"></ShellBarItem>
				<ShellBarItem icon={activities} text="Action 4"></ShellBarItem>
				<ShellBarItem icon={activities} text="Action 5"></ShellBarItem>
				<Avatar slot="profile">
					<img src="https://sdk.openui5.org/test-resources/sap/f/images/Woman_avatar_01.png" />
				</Avatar>
			</ShellBar>
		);

		// Narrow viewport forces the collapsed search into the overflow
		cy.viewport(280, 800);
		cy.wait(RESIZE_THROTTLE_RATE);

		cy.get("#shellbar").as("shellbar");

		// Precondition: the search action is collapsed into the overflow and the popover is closed
		cy.get("@shellbar").then($shellbar => {
			const shellbar = $shellbar[0] as ShellBar;
			expect(shellbar.hiddenItemsIds, "search should be in overflow").to.include("search");
			expect(shellbar.overflowPopoverOpen, "overflow starts closed").to.equal(false);
		});

		// getSearchButtonDomRef must open the overflow and return the focusable search entry inside it
		cy.get("@shellbar").then(async $shellbar => {
			const shellbar = $shellbar[0] as ShellBar;
			const ref = await shellbar.getSearchButtonDomRef();
			expect(ref, "search entry in overflow is resolved").to.not.be.null;
			expect(ref!.getAttribute("data-action-id")).to.equal("search");
			expect(shellbar.overflowPopoverOpen, "overflow was opened").to.equal(true);
		});

		// The returned element lives inside the opened overflow popover
		cy.get("@shellbar")
			.shadow()
			.find(".ui5-shellbar-overflow-popover [data-action-id='search']")
			.should("exist");
	});

	it("Test logo click fires logo-click event only once", () => {
		cy.mount(
			<ShellBar primaryTitle="Product Title" secondaryTitle="Secondary Title">
				<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
			</ShellBar>
		);

		cy.get("[ui5-shellbar]")
			.as("shellbar");

		cy.get("@shellbar")
			.then(shellbar => {
				shellbar.get(0).addEventListener("ui5-logo-click", cy.stub().as("logoClick"));
			});

		// Test clicking on the logo area in large screens (combined logo layout)
		cy.viewport(1920, 1080);
		cy.get("@shellbar")
			.shadow()
			.find(".ui5-shellbar-logo-area")
			.as("logoArea")
			.should("exist");

		cy.get("@logoArea")
			.realClick();

		cy.get("@logoClick")
			.should("have.been.calledOnce");

		// Reset the stub for the next test
		cy.get("@shellbar")
			.then(shellbar => {
				shellbar.get(0).addEventListener("ui5-logo-click", cy.stub().as("logoClickSmall"));
			});

		// Test clicking on the logo in small screens (single logo layout)
		cy.viewport(500, 1080);
		cy.get("@shellbar")
			.shadow()
			.find(".ui5-shellbar-logo")
			.as("logo")
			.should("exist");

		cy.get("@logo")
			.realClick();

		cy.get("@logoClickSmall")
			.should("have.been.calledOnce");
	});

	it("Test search field clear event default behavior", () => {
		cy.mount(
			<ShellBar showSearchField={true}>
				<ShellBarSearch id="search" slot="searchField" value="test search text"></ShellBarSearch>
			</ShellBar>
		);

		cy.get("[ui5-shellbar]")
			.as("shellbar");

		// Set up event listener without preventing default
		cy.get("@shellbar")
			.then(shellbar => {
				shellbar.get(0).addEventListener("ui5-search-field-clear", cy.stub().as("searchFieldClear"));
			});

		// Trigger full width search mode by reducing viewport
		cy.viewport(400, 800);

		cy.get("@shellbar")
			.shadow()
			.find(".ui5-shellbar-cancel-button")
			.click();

		// Verify the event was fired
		cy.get("@searchFieldClear")
			.should("have.been.calledOnce");

		// Verify search field value is cleared (default behavior)
		cy.get("#search")
			.should("have.value", "");

		// Verify search is closed
		cy.get("@shellbar")
			.should("have.prop", "showSearchField", false);
	});

	it("Test search field clear event can be prevented", () => {
		cy.mount(
			<ShellBar showSearchField={true}>
				<ShellBarSearch id="search" slot="searchField" value="test search text"></ShellBarSearch>
			</ShellBar>
		);

		cy.get("[ui5-shellbar]")
			.as("shellbar");

		// Set up event listener that prevents default
		cy.get("@shellbar")
			.then(shellbar => {
				shellbar.get(0).addEventListener("ui5-search-field-clear", (event) => {
					event.preventDefault();
				});
				shellbar.get(0).addEventListener("ui5-search-field-clear", cy.stub().as("searchFieldClear"));
			});

		// Trigger full width search mode by reducing viewport
		cy.viewport(400, 800);

		cy.get("@shellbar")
			.shadow()
			.find(".ui5-shellbar-cancel-button")
			.click();

		// Verify the event was fired
		cy.get("@searchFieldClear")
			.should("have.been.calledOnce");

		// Verify search field value is preserved (due to preventDefault)
		cy.get("#search")
			.should("have.value", "test search text");

		// Verify search is closed
		cy.get("@shellbar")
			.should("have.prop", "showSearchField", false);
	});

	describe("Big screen", () => {
		beforeEach(() => {
			cy.viewport(1920, 1680);
		});

		it("tests opening of menu", () => {
			cy.mount(
				<ShellBar primaryTitle="Product Title">
					<ListItemStandard slot="menuItems">Menu Item 1</ListItemStandard>
					<ListItemStandard slot="menuItems">Menu Item 2</ListItemStandard>
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				</ShellBar>
			);

			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-menu-button")
				.realClick();

			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-menu-popover")
				.should("have.prop", "open", true);
		});

		it("tests notificationsClick event", () => {
			cy.mount(
				<ShellBar showNotifications={true}>
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				</ShellBar>
			);

			cy.get("[ui5-shellbar]")
				.as("shellbar");

			cy.get("@shellbar")
				.then(shellbar => {
					shellbar.get(0).addEventListener("ui5-notifications-click", cy.stub().as("notificationsClick"));
				});

			cy.get("@shellbar")
				.shadow()
				.find(".ui5-shellbar-bell-button")
				.click();

			cy.get("@notificationsClick")
				.should("have.been.calledOnce");
		});

		it("notificationsDomRef returns overflow button when notifications are in overflow", () => {
			cy.viewport(320, 800);
			cy.mount(
				<ShellBar
					primaryTitle="Product Title"
					secondaryTitle="Second title"
					showNotifications={true}
					notificationsCount="5"
					showProductSwitch={true}
				>
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
					<Button slot="content">Button 1</Button>
					<ToggleButton icon="sap-icon://da" slot="assistant" />
				</ShellBar>
			);

			cy.get("[ui5-shellbar]").as("shellbar");

			cy.get("@shellbar")
				.shadow()
				.find(".ui5-shellbar-overflow-button")
				.should("exist")
				.then(overflowBtn => {
					// Overflow resolution settles over a few animation frames after mount (the action
					// buttons have no measurable width until their own render completes), so retry the
					// assertion until notificationsDomRef points at the overflow button.
					cy.get("@shellbar").should($shellbar => {
						const shellbar = $shellbar[0] as ShellBar;
						expect(shellbar.notificationsDomRef).to.equal(overflowBtn[0]);
					});
				});
		});

		it("tests profileClick event", () => {
			cy.mount(
				<ShellBar>
					<Avatar slot="profile">
						<img src="https://sdk.openui5.org/test-resources/sap/f/images/Woman_avatar_01.png" />
					</Avatar>
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				</ShellBar>
			);

			cy.get("[ui5-shellbar]")
				.as("shellbar");

			cy.get("@shellbar")
				.then(shellbar => {
					shellbar.get(0).addEventListener("ui5-profile-click", cy.stub().as("profileClick"));
				});

			cy.get("@shellbar")
				.shadow()
				.find("[data-profile-btn]")
				.click({ force: true });

			cy.get("@profileClick")
				.should("have.been.calledOnce");
		});

		it("tests productSwitchClick event", () => {
			cy.mount(
				<ShellBar showProductSwitch={true}>
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				</ShellBar>
			);

			cy.get("[ui5-shellbar]")
				.as("shellbar");

			cy.get("@shellbar")
				.then(shellbar => {
					shellbar.get(0).addEventListener("ui5-product-switch-click", cy.stub().as("productSwitchClick"));
				});

			cy.get("@shellbar")
				.shadow()
				.find(".ui5-shellbar-button-product-switch")
				.click();

			cy.get("@productSwitchClick")
				.should("have.been.calledOnce");
		});

		it("tests logoClick event", () => {
			cy.mount(
				<ShellBar>
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				</ShellBar>
			);

			cy.get("[ui5-shellbar]")
				.as("shellbar");

			cy.get("@shellbar")
				.then(shellbar => {
					shellbar.get(0).addEventListener("ui5-logo-click", cy.stub().as("logoClick"));
				});

			cy.get("@shellbar")
				.shadow()
				.find(".ui5-shellbar-logo")
				.realClick();

			cy.get("@logoClick")
				.should("have.been.calledOnce");
		});

		it("tests search-button-click event", () => {
			cy.viewport(870, 1680);

			cy.mount(
				<ShellBar>
					<Input slot="searchField" placeholder="Search" />
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				</ShellBar>
			);

			cy.get("[ui5-shellbar]")
				.as("shellbar");

			cy.get("@shellbar")
				.then(shellbar => {
					shellbar.get(0).addEventListener("ui5-search-button-click", (e) => {
						e.preventDefault();
						cy.stub().as("searchButtonClick")();
					});
				});

			cy.get("@shellbar").should("have.prop", "showSearchField", false);

			cy.get("@shellbar")
				.shadow()
				.find(".ui5-shellbar-search-button")
				.click();

			cy.get("@shellbar").should("have.prop", "showSearchField", false);

			cy.get("@searchButtonClick")
				.should("have.been.calledOnce");
		});

		it("tests menuItemClick event", () => {
			cy.mount(
				<ShellBar primaryTitle="Product Title">
					<ListItemStandard slot="menuItems" data-key="key1">Application 1</ListItemStandard>
					<ListItemStandard slot="menuItems" data-key="key2">Application 2</ListItemStandard>
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				</ShellBar>
			);

			cy.get("[ui5-li][slot='menuItems']").each(($item) => {
				const item = $item[0];
				item.addEventListener("click", cy.stub().as(`menuItemClick${item.getAttribute("data-key")}`));
			});

			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-menu-button")
				.click();

			cy.get("[ui5-li][slot='menuItems']").first().click();

			cy.get("@menuItemClickkey1")
				.should("have.been.calledOnce");

			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-menu-button")
				.click();

			cy.get("[ui5-li][slot='menuItems']").eq(1).click();

			cy.get("@menuItemClickkey2")
				.should("have.been.calledOnce");
		});

		it("tests if searchfield toggles when altering the showSearchField property", () => {
			cy.mount(
				<ShellBar showSearchField={true}>
					<Input slot="searchField" placeholder="Search" />
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				</ShellBar>
			);

			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-search-field")
				.should("exist");

			cy.get("[ui5-shellbar]").invoke("prop", "showSearchField", false);

			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-search-field")
				.should("not.exist");

			cy.get("[ui5-shellbar]").invoke("prop", "showSearchField", true);

			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-search-field")
				.should("exist");
		});
	});

	describe("Small screen", () => {
		beforeEach(() => {
			cy.viewport(510, 1680);
		});

		it("tests logoClick event", () => {
			cy.mount(
				<ShellBar showSearchField={false}>
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				</ShellBar>
			);

			cy.get("[ui5-shellbar]")
				.as("shellbar");

			cy.get("@shellbar")
				.then(shellbar => {
					shellbar.get(0).addEventListener("ui5-logo-click", cy.stub().as("logoClick"));
				});

			cy.get("@shellbar")
				.shadow()
				.find(".ui5-shellbar-logo")
				.realClick();

			cy.get("@logoClick")
				.should("have.been.calledOnce");
		});

		it("tests opening of menu", () => {
			cy.mount(
				<ShellBar primaryTitle="Product Title" showSearchField={false}>
					<ListItemStandard slot="menuItems">Menu Item 1</ListItemStandard>
					<ListItemStandard slot="menuItems">Menu Item 2</ListItemStandard>
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				</ShellBar>
			);

			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-menu-button")
				.realClick();

			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-menu-popover")
				.should("have.prop", "open", true);
		});

		it("tests profileClick event", () => {
			cy.mount(
				<ShellBar showSearchField={false}>
					<Avatar slot="profile">
						<img src="https://sdk.openui5.org/test-resources/sap/f/images/Woman_avatar_01.png" />
					</Avatar>
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				</ShellBar>
			);

			cy.get("[ui5-shellbar]")
				.as("shellbar");

			cy.get("@shellbar")
				.then(shellbar => {
					shellbar.get(0).addEventListener("ui5-profile-click", cy.stub().as("profileClick"));
				});

			cy.get("@shellbar")
				.shadow()
				.find("[data-profile-btn]")
				.click({ force: true });

			cy.get("@profileClick")
				.should("have.been.calledOnce");
		});

		it("tests productSwitchClick event", () => {
			cy.mount(
				<ShellBar showSearchField={false} showProductSwitch={true}>
					<img slot="logo" src="https://upload.wikimedia.org/Wikipedia/commons/5/59/SAP_2011_logo.svg" />
				</ShellBar>
			);

			cy.get("[ui5-shellbar]")
				.as("shellbar");

			cy.get("@shellbar")
				.then(shellbar => {
					shellbar.get(0).addEventListener("ui5-product-switch-click", cy.stub().as("productSwitchClick"));
				});

			cy.get("@shellbar")
				.shadow()
				.find(".ui5-shellbar-button-product-switch")
				.click();

			cy.get("@productSwitchClick")
				.should("have.been.calledOnce");
		});

		it("tests preventDefault of click on a button with default behavior prevented", () => {
			cy.viewport(320, 800);
			cy.mount(
				<ShellBar
					primaryTitle="Product Title"
					secondaryTitle="Second title"
					notificationsCount="99+"
					showNotifications
					showProductSwitch
				>
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
					<Button slot="content">Button 1</Button>
					<Button slot="content">Button 2</Button>
					<ToggleButton icon="sap-icon://da" slot="assistant" />
					<Button icon="nav-back" slot="startButton" />
					<ShellBarItem icon="disconnected" text="Disconnect" />
					<ShellBarItem icon="incoming-call" text="Incoming Calls" />
				</ShellBar>
			);

			cy.get<ShellBar>("[ui5-shellbar]").then(($shellbar) => {
				const shellbar = $shellbar[0] as HTMLElement;
				shellbar.addEventListener("ui5-notifications-click", (e: Event) => {
					e.preventDefault();
				});
			});

			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-overflow-button")
				.realClick();

			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-overflow-popover")
				.should("to.exist")
				.invoke("prop", "open", true);

			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-overflow-popover [ui5-list] [ui5-shellbar-item]:nth-child(1)")
				.realClick();

			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-overflow-popover")
				.should("to.exist")
				.invoke("prop", "open", true);

		});
	});
});

describe("ButtonBadge in ShellBar", () => {
	it("Test if ShellBarItem count appears in ButtonBadge", () => {
		cy.mount(
			<ShellBar id="shellbarwithitems">
				<ShellBarItem id="test-item" icon="accept" text="Item" count="42" />
			</ShellBar>
		);

		// V2: Badge is inside ShellBarItem's shadow DOM, not directly in ShellBar's shadow
		cy.get("#test-item")
			.shadow()
			.find("ui5-button-badge[slot='badge']")
			.should("exist")
			.should("have.attr", "text", "42");
	});

	it("Test count updates propagate to ButtonBadge", () => {
		cy.mount(
			<ShellBar id="test-invalidation">
				<ShellBarItem id="test-invalidation-item" icon="accept" text="Item" count="1" />
			</ShellBar>
		);

		cy.get("#test-invalidation-item").invoke("attr", "count", "3");

		// V2: Badge is inside ShellBarItem's shadow DOM
		cy.get("#test-invalidation-item")
			.shadow()
			.find("ui5-button-badge[slot='badge']")
			.should("have.attr", "text", "3");
	});

	it("Test if overflow list item renders badge when count is set", () => {
		cy.mount(
			<>
				<ShellBarItem id="item-with-badge" icon="accept" text="Item" count="42" in-overflow />
				<ShellBarItem id="item-no-badge" icon="alert" text="Other" in-overflow />
			</>
		);

		// Item with count: additionalText on the ListItemStandard carries the badge value
		cy.get("#item-with-badge")
			.shadow()
			.find("[ui5-li]")
			.should("have.attr", "additional-text", "42");

		// Item without count: no additionalText attribute
		cy.get("#item-no-badge")
			.shadow()
			.find("[ui5-li]")
			.should("not.have.attr", "additional-text");
	});

	it("Test count updates propagate to overflow badge", () => {
		cy.mount(
			<ShellBarItem id="item-update" icon="accept" text="Item" count="1" in-overflow />
		);

		cy.get("#item-update")
			.shadow()
			.find("[ui5-li]")
			.should("have.attr", "additional-text", "1");

		cy.get("#item-update").invoke("attr", "count", "99+");

		cy.get("#item-update")
			.shadow()
			.find("[ui5-li]")
			.should("have.attr", "additional-text", "99+");
	});

	it("Test if overflow button shows appropriate badge when items are overflowed", () => {
		cy.mount(
			<ShellBar id="shellbar-with-overflow"
				primaryTitle="Product Title"
				secondaryTitle="Secondary Title"
				showNotifications={true}
				showProductSwitch={true}
				notificationsCount="10">
				<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				<Button icon="nav-back" slot="startButton"></Button>
				<ShellBarItem id="item1" icon="accept" text="Item 1" count="42" />
				<ShellBarItem id="item2" icon="alert" text="Item 2" count="5" />
				<ShellBarItem id="item3" icon="attachment" text="Item 3" />
				<ShellBarItem id="item4" icon="bell" text="Item 4" />
				<Avatar slot="profile">
					<img src="https://sdk.openui5.org/test-resources/sap/f/images/Woman_avatar_01.png" />
				</Avatar>
				<Input placeholder="Search" slot="searchField" />
			</ShellBar>
		);

		cy.viewport(320, 800);

		// Wait for overflow calculation to complete
		cy.wait(RESIZE_THROTTLE_RATE);

		cy.get("#shellbar-with-overflow")
			.shadow()
			.find(".ui5-shellbar-overflow-button")
			.should("be.visible");

		// V2: Overflow button badge - check if it's rendered
		cy.get("#shellbar-with-overflow")
			.shadow()
			.find(".ui5-shellbar-overflow-button ui5-button-badge[slot='badge']")
			.should("exist")
			.should("have.attr", "design", "AttentionDot");

		cy.mount(
			<ShellBar id="shellbar-with-single-overflow"
				primaryTitle="Product Title"
				secondaryTitle="Secondary Title"
				showProductSwitch={true}>
				<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				<Button icon="nav-back" slot="startButton"></Button>
				<ShellBarItem id="single-item" icon="accept" text="Item" count="42" />
				<ShellBarItem id="item3" icon="attachment" text="Item 3" />
				<ShellBarItem id="item4" icon="bell" text="Item 4" />
				<Avatar slot="profile">
					<img src="https://sdk.openui5.org/test-resources/sap/f/images/Woman_avatar_01.png" />
				</Avatar>
			</ShellBar>
		);

		cy.viewport(320, 800);

		// Wait for overflow calculation to complete
		cy.wait(RESIZE_THROTTLE_RATE);

		cy.get("#shellbar-with-single-overflow")
			.shadow()
			.find(".ui5-shellbar-overflow-button")
			.should("be.visible");

		// V2: Overflow button badge - check if it's rendered
		cy.get("#shellbar-with-single-overflow")
			.shadow()
			.find(".ui5-shellbar-overflow-button ui5-button-badge[slot='badge']")
			.should("exist")
			.should("have.attr", "text", "42");
	});

	it("excludes the overflowed branding entry from the overflow badge count", () => {
		cy.viewport(1920, 1080);

		cy.mount(
			<ShellBar id="shellbar" showNotifications={true} notificationsCount="7">
				<ShellBarBranding slot="branding">
					Product Title
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				</ShellBarBranding>
			</ShellBar>
		);
		cy.wait(RESIZE_THROTTLE_RATE);
		cy.get("#shellbar").as("shellbar");

		// Narrow enough that BOTH the notifications action and the branding identifier overflow.
		cy.viewport(240, 1080);
		cy.wait(RESIZE_THROTTLE_RATE);

		cy.get("@shellbar").should(($sb: JQuery<ShellBar>) => {
			const ids = $sb[0].hiddenItemsIds;
			expect(ids, "notifications overflowed").to.include("notifications");
			expect(ids, "branding identifier overflowed").to.include("branding-identifier");
		});

		cy.get("@shellbar")
			.shadow()
			.find(".ui5-shellbar-overflow-button ui5-button-badge[slot='badge']")
			.should("exist")
			.should("have.attr", "design", "OverlayText")
			.should("have.attr", "text", "7");
	});
});

describe("Search Controllers", () => {
	it("Test search doesn't collapse in full-screen mode during resize", () => {
		cy.mount(
			<ShellBar id="shellbar" showSearchField={true} showNotifications={true} showProductSwitch={true}>
				<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				<ShellBarSearch id="search" slot="searchField"></ShellBarSearch>
				<ShellBarItem icon={activities} text="Action"></ShellBarItem>
				<Button slot="content">Button</Button>
			</ShellBar>
		);

		// Wait for the initial resize cycle to complete so the SearchController's
		// `initialRender` flag is cleared before we trigger further viewport changes.
		// Without this, a resize fired while `initialRender` is still true bypasses
		// the full-screen collapse guard and incorrectly collapses the search field.
		cy.wait(RESIZE_THROTTLE_RATE);

		cy.viewport(400, 800);
		cy.wait(RESIZE_THROTTLE_RATE);

		cy.get("#shellbar").should("have.prop", "showSearchField", true);

		cy.viewport(360, 800);
		cy.wait(RESIZE_THROTTLE_RATE);

		cy.get("#shellbar").should("have.prop", "showSearchField", true);
	});

	it("Test legacy search doesn't collapse in full-screen mode during resize", () => {
		cy.mount(
			<ShellBar id="shellbar" showSearchField={true} showNotifications={true} showProductSwitch={true}>
				<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				<Input id="search" slot="searchField"></Input>
				<ShellBarItem icon={activities} text="Action"></ShellBarItem>
				<Button slot="content">Button</Button>
			</ShellBar>
		);

		// Wait for the initial resize cycle to complete so the SearchController's
		// `initialRender` flag is cleared before we trigger further viewport changes.
		cy.wait(RESIZE_THROTTLE_RATE);

		cy.viewport(400, 800);
		cy.wait(RESIZE_THROTTLE_RATE);

		cy.get("#shellbar").should("have.prop", "showSearchField", true);

		cy.viewport(360, 800);
		cy.wait(RESIZE_THROTTLE_RATE);

		cy.get("#shellbar").should("have.prop", "showSearchField", true);
	});
});

describe("Overflow", () => {
	it("Test hidden actions stay hidden when search expands", () => {
		cy.mount(
			<ShellBar id="shellbar" showNotifications={true}>
				<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				<Button slot="content">Content 1</Button>
				<Button slot="content">Content 2</Button>
				<Button slot="content">Content 3</Button>
				<Button slot="content">Content 4</Button>
				<Button slot="content">Content 5</Button>
				<Button slot="content">Content 6</Button>
				<Button slot="content">Content 7</Button>
				<Button slot="content">Content 8</Button>
				<ShellBarSearch slot="searchField"></ShellBarSearch>
				<ShellBarItem id="item1" icon={activities} text="Action 1"></ShellBarItem>
				<ShellBarItem id="item2" icon={activities} text="Action 2"></ShellBarItem>
				<ShellBarItem id="item3" icon={sysHelp} text="Action 3"></ShellBarItem>
				<ShellBarItem id="item4" icon={sysHelp} text="Action 4"></ShellBarItem>
				<ShellBarItem id="item5" icon={activities} text="Action 5"></ShellBarItem>
				<ShellBarItem id="item6" icon={activities} text="Action 6"></ShellBarItem>
				<ShellBarItem id="item7" icon={sysHelp} text="Action 7"></ShellBarItem>
				<ShellBarItem id="item8" icon={sysHelp} text="Action 8"></ShellBarItem>
			</ShellBar>
		);

		cy.viewport(1000, 800);
		cy.wait(RESIZE_THROTTLE_RATE);

		// Verify actions are hidden in overflow
		cy.get("#shellbar").shadow().find(".ui5-shellbar-overflow-button").should("exist");
		cy.get("#item1").should("not.be.visible");

		// Expand search
		cy.get("#shellbar").invoke("prop", "showSearchField", true);
		cy.wait(RESIZE_THROTTLE_RATE);

		// Hidden actions should stay hidden (no flicker)
		cy.get("#item1").should("not.be.visible");
	});
});

describe("Keyboard Navigation", () => {
	it("Test logo area elements are not rendered when no logo and primaryTitle are provided", () => {
		cy.mount(<ShellBar></ShellBar>);
		cy.wait(RESIZE_THROTTLE_RATE);

		cy.get("[ui5-shellbar]")
			.shadow()
			.find(".ui5-shellbar-logo-area")
			.should("not.exist");
	});

	it("Test arrow navigation within search input respects cursor position", () => {
		cy.mount(
			<ShellBar showSearchField={true}>
				<Button id="button" slot="content">Test Button</Button>
				<ShellBarSearch slot="searchField" value="test value"></ShellBarSearch>
				<ShellBarItem icon={activities} text="Action 1"></ShellBarItem>
			</ShellBar>
		);
		cy.wait(RESIZE_THROTTLE_RATE);

		function placeAtStartOfInput() {
			cy.get("[ui5-shellbar] [slot='searchField']")
				.shadow()
				.find("input")
				.then($input => {
					$input[0].setSelectionRange(0, 0);
				});
		}
		function placeAtEndOfInput() {
			cy.get("[ui5-shellbar] [slot='searchField']")
				.shadow()
				.find("input")
				.then($input => {
					const inputLength = $input.val().toString().length;
					$input[0].setSelectionRange(inputLength, inputLength);
				});
		}
		function placeInMiddleOfInput() {
			cy.get("[ui5-shellbar] [slot='searchField']")
				.shadow()
				.find("input")
				.then($input => {
					const inputLength = $input.val().toString().length;
					const middlePosition = Math.floor(inputLength / 2);
					$input[0].setSelectionRange(middlePosition, middlePosition);
				});
		}

		// Focus the search input
		cy.get("[ui5-shellbar] [slot='searchField']")
			.realClick()
			.shadow()
			.find("input")
			.as("nativeInput");

		placeAtStartOfInput();
		// Press left arrow - should move focus away from input since cursor is at start
		cy.get("@nativeInput").type("{leftArrow}");
		// Verify focus is now on the button
		cy.get("[ui5-shellbar] [ui5-button]").should("be.focused");


		placeAtEndOfInput();
		// Press right arrow - should move focus away from input since cursor is at end
		cy.get("@nativeInput").type("{rightArrow}");
		// Verify focus is now on the ShellBarItem
		cy.get("[ui5-shellbar-item]")
			.should("have.focus");

		placeInMiddleOfInput();
		// Press left arrow - should stay focused on input since cursor is in the middle
		cy.get("@nativeInput").type("{leftArrow}");
		cy.get("@nativeInput").should("be.focused");
		// Press right arrow - should stay focused on input since cursor is in the middle
		cy.get("@nativeInput").type("{rightArrow}");
		cy.get("@nativeInput").should("be.focused");
	});

	it("Should focus the last ShellBar item on End key press", () => {
		cy.mount(
			<ShellBar id="shellbar" showSearchField={true}>
				<Button slot="content">Test Button 1</Button>
				<Button id="button" slot="content">Test Button 2</Button>
				<ShellBarSearch id="sbSearch" slot="searchField" value="test value"></ShellBarSearch>
			</ShellBar>
		);
		cy.get("#button").shadow().find("button").focus().type('{end}');
		cy.get("#sbSearch").should("be.focused");
	});

	it("Should focus the first ShellBar item on Home key press", () => {
		cy.mount(
			<ShellBar id="shellbar" showSearchField={true}>
				<Button id="button1" slot="content">Test Button 1</Button>
				<Button id="button2" slot="content">Test Button 2</Button>
				<ShellBarSearch slot="searchField" value="test value"></ShellBarSearch>
			</ShellBar>
		);
		cy.get("#button2").shadow().find("button").focus().type('{home}');
		cy.get("#button1").shadow().find("button").should("be.focused");
	});
});

describe("Branding slot", () => {
	it("Test branding slot priority over logo", () => {
		cy.mount(
			<ShellBar id="shellbar" primaryTitle="Primary Title">
				<img id="mainLogo" slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />

				<ShellBarBranding href="https://www.w3schools.com" target="_blank" slot="branding">
					Branding Comp
					<img id="brandingLogo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" slot="logo" />
				</ShellBarBranding>
			</ShellBar>
		)

		cy.get("#shellbar")
			.find("#mainLogo")
			.should('exist')
			.should('not.be.visible');

		cy.get("#shellbar")
			.find("#brandingLogo")
			.should('exist')
			.should('be.visible');

	});
});

describe("Component Behavior", () => {
	describe("Accessibility", () => {

	it("tests accessibilityTexts property", () => {
		const PROFILE_BTN_CUSTOM_TOOLTIP = "John Dow";
		const LOGO_CUSTOM_TOOLTIP = "Custom logo title";

		cy.mount(
			<ShellBar>
				<img src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" slot="logo" />
				<Avatar slot="profile" icon="customer" />
			</ShellBar>
		);

		cy.get<ShellBar>("[ui5-shellbar]").then(($shellbar) => {
			$shellbar[0].accessibilityAttributes = {
				profile: {
					name: PROFILE_BTN_CUSTOM_TOOLTIP,
				},
				logo: {
					name: LOGO_CUSTOM_TOOLTIP
				},
			};
		});

		cy.get<ShellBar>("[ui5-shellbar]").then(($shellbar) => {
			expect($shellbar[0].actionsAccessibilityInfo.profile.title).to.equal(PROFILE_BTN_CUSTOM_TOOLTIP);
			expect($shellbar[0].legacyAdaptor.logoAriaLabel).to.equal(LOGO_CUSTOM_TOOLTIP);
		});
	});

		it("notifications button announces a single accessible name (no duplicate badge count)", () => {
			cy.mount(
				<ShellBar
					showNotifications
					notificationsCount="5"
				/>
			);

			// The accessible name must be the "X Notifications" text, not the generic
			// "X items" badge description that the Button derives from a count badge.
			// Otherwise JAWS announces both aria-label ("5 items") and title ("5 Notifications").
			cy.get<ShellBar>("[ui5-shellbar]").then(($shellbar) => {
				const expectedName = $shellbar[0].actionsAccessibilityInfo.notifications.title;

				cy.get("[ui5-shellbar]")
					.shadow()
					.find(".ui5-shellbar-bell-button")
					.shadow()
					.find("button")
					.should("have.attr", "aria-label", expectedName);
			});
		});

		it("tests accessibilityAttributes property", () => {
			const NOTIFICATIONS_BTN_ARIA_HASPOPUP = "dialog";

			cy.mount(
				<ShellBar
					secondaryTitle="Second Title"
					showNotifications
					showProductSwitch
				>
					<ShellBarBranding slot="branding">
						Product Title
						<img src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" slot="logo" />
					</ShellBarBranding>
				</ShellBar>
			);

			cy.get<ShellBar>("[ui5-shellbar]").then(($shellbar) => {
				$shellbar[0].accessibilityAttributes = {
					notifications: {
						hasPopup: NOTIFICATIONS_BTN_ARIA_HASPOPUP
					},
				};
			});

			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-bell-button")
				.shadow()
				.find("button")
				.should("have.attr", "aria-haspopup", NOTIFICATIONS_BTN_ARIA_HASPOPUP);
		});

		it("forwards search expanded state to the inner search button", () => {
			cy.viewport(1920, 1080);

			cy.mount(
				<ShellBar showSearchField={true}>
					<Input slot="searchField" />
				</ShellBar>
			);

			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-search-button")
				.shadow()
				.find("button")
				.should("have.attr", "aria-expanded", "true");
		});

		it("provides accessible name for overflow popover when opened", () => {
			// Use a narrow viewport to force overflow so the overflow button exists
			// in the DOM. The Popover uses opener="ui5-shellbar-overflow-button" — if
			// that element is absent (no overflow at wide viewports), the Popover never
			// opens and the open property stays false.
			cy.viewport(320, 800);

			cy.mount(
				<ShellBar
					primaryTitle="Product Title"
					showNotifications
					showProductSwitch
				>
					<ShellBarItem icon="disconnected" text="Item 1" />
					<ShellBarItem icon="incoming-call" text="Item 2" />
					<ShellBarItem icon="attachment" text="Item 3" />
					<ShellBarItem icon="bell" text="Item 4" />
					<Button icon={navBack} slot="startButton" />
				</ShellBar>
			);

			// Wait for the initial render/overflow cycle so showOverflowButton is resolved
			cy.wait(RESIZE_THROTTLE_RATE);

			// Overflow button must exist — without it the popover opener is missing
			// and the popover will never open
			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-overflow-button")
				.should("be.visible");

			cy.get("[ui5-shellbar]")
				.invoke("prop", "overflowPopoverOpen", true)
				.then(() => cy.wait(100));

			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-overflow-popover")
				.should("have.prop", "open", true)
				.invoke("prop", "accessibleName")
				.should("not.be.empty");
		});
	});

	describe("ui5-shellbar menu", () => {
		it("tests prevents close on content click", () => {
			cy.viewport(1920, 1680);

			cy.mount(
				<ShellBar primaryTitle="Product Title">
					<ListItemStandard slot="menuItems">Menu Item 1</ListItemStandard>
					<ListItemStandard slot="menuItems">Menu Item 2</ListItemStandard>
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				</ShellBar>
			);

			cy.get("[ui5-li][slot='menuItems']").first().then($item => {
				$item[0].addEventListener("click", cy.stub().as("menuItemClick"));
			});

			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-menu-button")
				.click();

			cy.get("[ui5-li][slot='menuItems']").first().click();
			cy.get("@menuItemClick")
				.should("have.been.calledOnce");

			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-menu-popover")
				.should("have.prop", "open", true);
		});

		it("tests close on content click", () => {
			cy.mount(
				<ShellBar
					primaryTitle="Product Title"
					secondaryTitle="Second title"
					showNotifications
					showProductSwitch
					showSearchField
				>
					<ListItemStandard slot="menuItems" data-key="key1">Application 1</ListItemStandard>
					<ListItemStandard slot="menuItems" data-key="key2">Application 2</ListItemStandard>
				</ShellBar>
			);

			cy.get("[ui5-shellbar]").should("exist");

			cy.get("[slot='menuItems']").should("have.length", 2);

			cy.get("[ui5-shellbar]").should(($shellbar) => {
				const shellbar = $shellbar[0] as any;
				expect(shellbar.menuItems).to.exist;
				expect(shellbar.menuItems.length).to.be.greaterThan(0);
			});

			cy.get("[ui5-li][slot='menuItems']").first().then($item => {
				$item[0].addEventListener("click", cy.stub().as("menuItemClick"));
			});

			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-menu-button")
				.should("exist")
				.should("be.visible")
				.realClick();

			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-menu-popover")
				.should("have.prop", "open", true);

			cy.get("[ui5-li][slot='menuItems']")
				.first()
				.should("be.visible")
				.realClick();

			cy.get("@menuItemClick")
				.should("have.been.calledOnce");

			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-menu-popover")
				.should("have.prop", "open", false);
		});
	});

	describe("ui5-shellbar-item", () => {
		it("tests the stable-dom-ref attribute", () => {
			cy.mount(
				<ShellBar>
					<ShellBarItem icon="activities" text="Schedule" stable-dom-ref="schedule" />
					<ShellBarItem icon="accept" text="Accept" />
				</ShellBar>
			);

			cy.get("[ui5-shellbar]")
				.shadow()
				.find(`[data-ui5-stable="schedule"]`)
				.should("exist");
		});

		it("tests 'click' on custom action", () => {
			cy.mount(
				<ShellBar>
					<ShellBarItem icon="accept" text="Accept" />
					<ShellBarItem icon="alert" text="Alert" />
				</ShellBar>
			);

			cy.get("[ui5-shellbar-item]").each(($item) => {
				const item = $item[0];
				const icon = item.getAttribute("icon");
				const stubAlias = icon === "accept" ? "acceptClick" : "alertClick";
				item.addEventListener("click", cy.stub().as(stubAlias));
			});

			cy.get("[ui5-shellbar-item][icon='accept']")
				.click();

			cy.get("@acceptClick")
				.should("have.been.calledOnce");

			cy.get("[ui5-shellbar-item][icon='alert']")
				.click();

			cy.get("@alertClick")
				.should("have.been.calledOnce");
		});

		it("tests 'click' on custom action in overflow popover", () => {
			cy.viewport(320, 800);

			cy.mount(
				<ShellBar
					primaryTitle="Product Title"
					showNotifications
					showProductSwitch
				>
					<ShellBarBranding slot="branding">
						Product Title
						<img src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" slot="logo" />
					</ShellBarBranding>
					<Button icon="nav-back" slot="startButton" />
					<ShellBarItem id="overflow-accept" icon="accept" text="Accept" />
					<ShellBarItem id="overflow-alert" icon="alert" text="Alert" />
				</ShellBar>
			);

			cy.get("#overflow-accept").then($item => {
				$item[0].addEventListener("click", cy.stub().as("acceptClick"));
			});
			cy.get("#overflow-alert").then($item => {
				$item[0].addEventListener("click", cy.stub().as("alertClick"));
			});

			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-overflow-button")
				.should("be.visible")
				.click();

			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-overflow-popover")
				.should("have.attr", "open");

			cy.get("#overflow-accept")
				.shadow()
				.find("[ui5-li]")
				.realClick();

			cy.get("@acceptClick")
				.should("have.been.calledOnce");

			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-overflow-button")
				.click();

			cy.get("[ui5-shellbar]")
				.shadow()
				.find(".ui5-shellbar-overflow-popover")
				.should("have.attr", "open");

			cy.get("#overflow-alert")
				.shadow()
				.find("[ui5-li]")
				.realClick();

			cy.get("@alertClick")
				.should("have.been.calledOnce");
		});

		it("renders items in insertion order regardless of icon name", () => {
			cy.mount(
				<ShellBar>
					<ShellBarItem id="item-feedback" icon="feedback" text="Feedback" stable-dom-ref="item-feedback" />
					<ShellBarItem id="item-accept" icon="accept" text="Accept" stable-dom-ref="item-accept" />
					<ShellBarItem id="item-alert" icon="alert" text="Alert" stable-dom-ref="item-alert" />
				</ShellBar>
			);

			cy.get("[ui5-shellbar]").shadow().find(".ui5-shellbar-custom-item").then($items => {
				// feedback was inserted first, so its wrapper must be the first custom item in the DOM
				expect($items[0].getAttribute("data-ui5-stable")).to.equal("item-feedback");
				expect($items[1].getAttribute("data-ui5-stable")).to.equal("item-accept");
				expect($items[2].getAttribute("data-ui5-stable")).to.equal("item-alert");
			});
		});

		it("should set correct tooltip on the action button", () => {
			cy.mount(
				<ShellBar>
					<ShellBarItem id="item-with-tooltip" icon="accept" text="Accept" tooltip="Custom Tooltip" />
				</ShellBar>
			);

			cy.get("#item-with-tooltip")
				.shadow()
				.find("[ui5-button]")
				.shadow()
				.find("button")
				.then($btn => expectTooltipText($btn[0], "Custom Tooltip"));
		});
	});

	it("Test disabled slotted button does not show hover styles", () => {
		cy.mount(
			<ShellBar>
				<Button icon={navBack} slot="startButton" disabled></Button>
				<Button icon={navBack} slot="content"></Button>
			</ShellBar>
		);

		cy.get("[ui5-shellbar] [ui5-button][slot='startButton']").then($disabledBtn => {
			const initialBackground = window.getComputedStyle($disabledBtn[0]).backgroundColor;
			const initialBorderColor = window.getComputedStyle($disabledBtn[0]).borderColor;
			const cursor = window.getComputedStyle($disabledBtn[0]).cursor;

			expect(cursor).to.not.equal("pointer");

			cy.get("[ui5-shellbar] [ui5-button][slot='startButton']").realHover();

			cy.get("[ui5-shellbar] [ui5-button][slot='startButton']").then($btn => {
				const hoverBackground = window.getComputedStyle($btn[0]).backgroundColor;
				const hoverBorderColor = window.getComputedStyle($btn[0]).borderColor;

				expect(hoverBackground).to.equal(initialBackground);
				expect(hoverBorderColor).to.equal(initialBorderColor);
			});
		});

		cy.get("[ui5-shellbar] [ui5-button][slot^='content']").then($enabledBtn => {
			const cursor = window.getComputedStyle($enabledBtn[0]).cursor;
			expect(cursor).to.equal("pointer");
		});
	});
});

describe("Start button spacing", () => {
	it("8px gap between multiple startButton elements", () => {
		cy.mount(
			<ShellBar>
				<Button id="hamburger-btn" icon="menu2" slot="startButton"></Button>
				<Button id="nav-back-btn" icon={navBack} slot="startButton"></Button>
			</ShellBar>
		);

		cy.get("[ui5-shellbar]").shadow().find(".ui5-shellbar-start-button").should("have.css", "gap", "8px");
	});
});

describe("Non-ShellBarItem children in default slot", () => {
	it("should not throw 'processed too many times' when resizing across the overflow breakpoint with a stray <span> in the default slot", () => {
		// Capture any errors thrown during the run — the bug surfaced as an
		// uncaught Error: "Web component processed too many times this task,
		// max allowed is: 10" from RenderQueue when the overflow algorithm
		// failed to converge.
		const errors: string[] = [];
		cy.on("uncaught:exception", (err) => {
			errors.push(err.message);
			return false; // don't fail the test here; we assert below
		});

		cy.mount(
			<ShellBar id="shellbar-stray" notificationsCount="72" showNotifications={true}>
				<Button icon="menu2" slot="startButton"></Button>
				<ShellBarBranding slot="branding">
					Product Identifier
					<img slot="logo" src="https://ui5.github.io/webcomponents/images/sap-logo-svg.svg" />
				</ShellBarBranding>
				<ShellBarSearch slot="searchField" showClearIcon placeholder="Search Apps, Products"></ShellBarSearch>
				{/* The problem child — a stray non-ShellBarItem element in the default slot. */}
				<span></span>
				<Avatar slot="profile">
					<img src="https://ui5.github.io/webcomponents/images/avatars/man_avatar_3.png" />
				</Avatar>
			</ShellBar>
		);

		cy.wait(RESIZE_THROTTLE_RATE);

		// Oscillate across the overflow breakpoint several times. This is what
		// triggered the runaway re-render in the regression — a single resize
		// is not enough; the algorithm has to be invoked while the previous
		// pass is still settling.
		for (let i = 0; i < 6; i++) {
			cy.viewport(1400, 800);
			cy.wait(RESIZE_THROTTLE_RATE);
			cy.viewport(320, 800);
			cy.wait(RESIZE_THROTTLE_RATE);
		}

		// ShellBar must still be in the DOM and operating after the oscillation.
		cy.get("#shellbar-stray").should("exist");

		// And no "processed too many times" error must have fired.
		cy.then(() => {
			const matches = errors.filter(e => /processed too many times/i.test(e));
			expect(matches, `unexpected RenderQueue errors:\n${matches.join("\n")}`).to.have.length(0);
		});
	});
});

describe("Overflow hide order", () => {
	it("hides actions before the branding identifier", () => {
		cy.viewport(1920, 1080);

		cy.mount(
			<ShellBar
				id="shellbar"
				showNotifications={true}
				showProductSwitch={true}
			>
				<ShellBarBranding slot="branding">
					Product Title
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				</ShellBarBranding>
				<ToggleButton icon={da} slot="assistant"></ToggleButton>
			</ShellBar>
		);
		cy.wait(RESIZE_THROTTLE_RATE);
		cy.get("#shellbar").as("shellbar");

		// Wide: nothing hidden - guards against a vacuous pass.
		cy.get("@shellbar").invoke("prop", "hiddenItemsIds").should("deep.equal", []);

		// Shrink to a width where the non-protected actions overflow but the
		// branding identifier is still wide enough to survive.
		cy.viewport(320, 1080);
		cy.wait(RESIZE_THROTTLE_RATE);

		// The non-protected actions (notifications + assistant) must be hidden,
		// while the branding identifier is still visible: actions hide before branding.
		cy.get("@shellbar").should(($shellbar: JQuery<ShellBar>) => {
			const ids = $shellbar[0].hiddenItemsIds;
			expect(ids, "notifications hidden").to.include("notifications");
			expect(ids, "assistant hidden").to.include("assistant");
			expect(ids, "branding identifier still visible").to.not.include("branding-identifier");
		});
	});

	it("hides the branding logo last", () => {
		cy.viewport(1920, 1080);

		cy.mount(
			<ShellBar
				id="shellbar"
				showNotifications={true}
				showProductSwitch={true}
			>
				<ShellBarBranding slot="branding">
					Product Title
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				</ShellBarBranding>
				<ToggleButton icon={da} slot="assistant"></ToggleButton>
			</ShellBar>
		);
		cy.wait(RESIZE_THROTTLE_RATE);
		cy.get("#shellbar").as("shellbar");

		// Wide: nothing hidden - guards against a vacuous pass.
		cy.get("@shellbar").invoke("prop", "hiddenItemsIds").should("deep.equal", []);

		// Very narrow: the identifier is hidden, and the logo is the last thing to go.
		// The logo must never be hidden while the identifier is still visible.
		cy.viewport(200, 1080);
		cy.wait(RESIZE_THROTTLE_RATE);

		cy.get("@shellbar").should(($shellbar: JQuery<ShellBar>) => {
			const ids = $shellbar[0].hiddenItemsIds;
			expect(ids, "identifier hidden at narrow width").to.include("branding-identifier");
			// Invariant: the logo never hides before the identifier.
			if (ids.includes("branding-logo")) {
				expect(ids, "logo only hides after the identifier").to.include("branding-identifier");
			}
		});
	});

	it("honors explicit data-hide-order on content (lowest hides first)", () => {
		cy.viewport(1920, 1080);

		cy.mount(
			<ShellBar id="shellbar" showNotifications={true} showProductSwitch={true}>
				<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				{/* DOM order content-1, content-2, content-3 with explicit orders 3, 1, 2.
				    The data-hide-order="1" item (content-2) must hide first. */}
				<Button slot="content" data-hide-order="3">Item A</Button>
				<Button slot="content" data-hide-order="1">Item B</Button>
				<Button slot="content" data-hide-order="2">Item C</Button>
			</ShellBar>
		);
		cy.wait(RESIZE_THROTTLE_RATE);
		cy.get("#shellbar").as("shellbar");

		// Wide: nothing hidden - guards against a vacuous pass.
		cy.get("@shellbar").invoke("prop", "hiddenItemsIds").should("deep.equal", []);

		// Shrink until at least one content item overflows; the first content id to
		// enter hiddenItemsIds must be the data-hide-order="1" item (content-2).
		cy.viewport(400, 1080);
		cy.wait(RESIZE_THROTTLE_RATE);

		cy.get("@shellbar").should(($shellbar: JQuery<ShellBar>) => {
			const hiddenContent = $shellbar[0].hiddenItemsIds.filter(id => id.startsWith("content-"));
			expect(hiddenContent.length, "at least one content item overflowed").to.be.greaterThan(0);
			expect(hiddenContent[0], "lowest data-hide-order hides first").to.equal("content-2");
		});
	});
});

describe("Content never-hide", () => {
	it("keeps a never-hide item in the DOM but reports it in hiddenItemsIds", () => {
		// A data-never-hide content item is special-cased by the overflow algorithm:
		// its id IS pushed to hiddenItemsIds (so consumers/events still see it as "hidden"),
		// but it is NEVER removed from the DOM (no .ui5-shellbar-hidden class), so it stays visible.
		cy.viewport(1920, 1080);

		cy.mount(
			<ShellBar id="shellbar" primaryTitle="Product Title" showNotifications={true} showProductSwitch={true}>
				<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				<Button slot="content" data-never-hide>Pinned Action</Button>
			</ShellBar>
		);
		cy.wait(RESIZE_THROTTLE_RATE);
		cy.get("#shellbar").as("shellbar");

		// Wide: non-vacuous baseline — nothing is hidden.
		cy.get("@shellbar").invoke("prop", "hiddenItemsIds").should("deep.equal", []);

		// Shrink until the single content item overflows.
		cy.viewport(280, 1080);
		cy.wait(RESIZE_THROTTLE_RATE);

		// Its slot id (content-1) IS reported in hiddenItemsIds...
		cy.get("@shellbar")
			.invoke("prop", "hiddenItemsIds")
			.should((ids: string[]) => {
				expect(ids).to.include("content-1");
			});

		// ...but its #content-1 div stays in the DOM WITHOUT the hidden class (still visible).
		cy.get("@shellbar")
			.shadow()
			.find("#content-1")
			.should("exist")
			.should("not.have.class", "ui5-shellbar-hidden");
	});
});

describe("Branding title wrapping", () => {
	it("wraps the title to keep the identifier visible", () => {
		// With a two-word title, when a single line would overflow but two lines fit,
		// the overflow loop wraps the title (sets _title-wrap on the branding host) instead
		// of hiding the identifier, keeping branding-identifier out of hiddenItemsIds.
		cy.viewport(1920, 1080);

		cy.mount(
			<ShellBar id="shellbar" showNotifications={true} showProductSwitch={true}>
				<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				<ShellBarBranding slot="branding">
					Productivity Deployment
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				</ShellBarBranding>
			</ShellBar>
		);
		cy.wait(RESIZE_THROTTLE_RATE);
		cy.get("#shellbar").as("shellbar");

		// Wide: non-vacuous baseline — nothing hidden, title not wrapped.
		cy.get("@shellbar").invoke("prop", "hiddenItemsIds").should("deep.equal", []);

		// Medium-narrow: a single line overflows, but the two words wrap onto two lines
		// that fit. (At >=400px the title fits on one line; at <=320px it is forced to
		// overflow — 360px sits comfortably inside the wrap window between those bounds.)
		cy.viewport(360, 1080);
		cy.wait(RESIZE_THROTTLE_RATE);

		// The identifier stays (NOT in hiddenItemsIds) AND the branding host is wrapped.
		cy.get("@shellbar")
			.invoke("prop", "hiddenItemsIds")
			.should((ids: string[]) => {
				expect(ids).to.not.include("branding-identifier");
			});
		cy.get("@shellbar")
			.find("[slot='branding']")
			.should("have.attr", "_title-wrap");
	});

	it("hides the identifier when an unbreakable word cannot wrap", () => {
		// A single long unbreakable word cannot wrap onto a second line; the horizontal-spill
		// branch of tryShrink rejects the wrap, so the identifier is moved to overflow:
		// branding-identifier IS in hiddenItemsIds and _title-wrap is cleared on the host.
		cy.viewport(1920, 1080);

		cy.mount(
			<ShellBar id="shellbar" showNotifications={true} showProductSwitch={true}>
				<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				<ShellBarBranding slot="branding">
					Supercalifragilisticexpialidociousantidisestablishmentarianism
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				</ShellBarBranding>
			</ShellBar>
		);
		cy.wait(RESIZE_THROTTLE_RATE);
		cy.get("#shellbar").as("shellbar");

		// Wide: non-vacuous baseline — nothing hidden.
		cy.get("@shellbar").invoke("prop", "hiddenItemsIds").should("deep.equal", []);

		// Narrow: the unbreakable word can't wrap, so the identifier must go to overflow.
		cy.viewport(400, 1080);
		cy.wait(RESIZE_THROTTLE_RATE);

		// branding-identifier IS hidden AND _title-wrap was cleared (per handleUpdateOverflowResult).
		cy.get("@shellbar")
			.invoke("prop", "hiddenItemsIds")
			.should((ids: string[]) => {
				expect(ids).to.include("branding-identifier");
			});
		cy.get("@shellbar")
			.find("[slot='branding']")
			.should("not.have.attr", "_title-wrap");
	});

	it("re-expands the title when space returns (clears _title-wrap)", () => {
		// The overflow loop strips the wrap attributes at the start of every pass, so a widen
		// after a wrap must leave the title unwrapped again (_title-wrap absent) with the
		// identifier still visible.
		cy.viewport(360, 1080);

		cy.mount(
			<ShellBar id="shellbar" showNotifications={true} showProductSwitch={true}>
				<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				<ShellBarBranding slot="branding">
					Productivity Deployment
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				</ShellBarBranding>
			</ShellBar>
		);
		cy.wait(RESIZE_THROTTLE_RATE);
		cy.get("#shellbar").as("shellbar");

		// Narrow: title is wrapped to keep the identifier.
		cy.get("@shellbar")
			.find("[slot='branding']")
			.should("have.attr", "_title-wrap");

		// Widen: the single line fits again, so the wrap is cleared and the identifier stays.
		cy.viewport(1920, 1080);
		cy.wait(RESIZE_THROTTLE_RATE);

		cy.get("@shellbar").invoke("prop", "hiddenItemsIds").should((ids: string[]) => {
			expect(ids).to.not.include("branding-identifier");
		});
		cy.get("@shellbar")
			.find("[slot='branding']")
			.should("not.have.attr", "_title-wrap");
	});
});

describe("Content visibility change event", () => {
	it("fires content-item-visibility-change with the hidden content items", () => {
		// The event fires whenever the set of hidden CONTENT items changes, carrying the full
		// set of currently-hidden content elements in detail.items.
		cy.viewport(1920, 1080);

		cy.mount(
			<ShellBar id="shellbar" showNotifications={true} showProductSwitch={true}>
				<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				<Button slot="content">Item A</Button>
				<Button slot="content">Item B</Button>
			</ShellBar>
		);
		cy.wait(RESIZE_THROTTLE_RATE);
		cy.get("#shellbar").as("shellbar");

		cy.get("@shellbar").then($sb => {
			$sb[0].addEventListener("ui5-content-item-visibility-change", cy.stub().as("visibilityChange"));
		});

		// Wide baseline: nothing hidden, so the event has not fired for a non-empty set.
		cy.get("@shellbar").invoke("prop", "hiddenItemsIds").should("deep.equal", []);

		// Shrink until content overflows: the event must fire, and its detail.items must be a
		// non-empty array of content elements.
		cy.viewport(320, 1080);
		cy.wait(RESIZE_THROTTLE_RATE);

		cy.get("@visibilityChange").should("have.been.called");
		cy.get("@visibilityChange").should(stub => {
			const lastCall = (stub as sinon.SinonStub).lastCall;
			const detail = lastCall.args[0].detail;
			expect(detail.items, "items is an array").to.be.an("array");
			expect(detail.items.length, "at least one content item reported").to.be.greaterThan(0);
		});
	});
});

describe("Overflow accessibility wiring", () => {
	it("sets aria-controls on the overflow button pointing at the popover", () => {
		cy.viewport(320, 1080);

		cy.mount(
			<ShellBar id="shellbar" showNotifications={true} showProductSwitch={true}>
				<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				<Button slot="content">Item A</Button>
				<Button slot="content">Item B</Button>
			</ShellBar>
		);
		cy.wait(RESIZE_THROTTLE_RATE);
		cy.get("#shellbar").as("shellbar");

		// The overflow button's underlying button must advertise the popover it controls.
		cy.get("@shellbar")
			.shadow()
			.find(".ui5-shellbar-overflow-button")
			.should("exist")
			.shadow()
			.find("[aria-controls='ui5-shellbar-overflow-popover']")
			.should("exist");
	});
});

describe("Search vs content hide priority", () => {
	it("hides the search button before the last-surviving content item", () => {
		// Spec priority (CLOSED search strategy): the last-surviving content item outlives the
		// search button (LAST_CONTENT 3000 > SEARCH 2000). This only applies while the search is a
		// collapsed button; an expanded search field uses the OPEN strategy (search field stays,
		// content hides), so the search must be collapsed first for this priority to take effect.
		cy.viewport(1920, 1080);

		cy.mount(
			<ShellBar id="shellbar" showNotifications={true}>
				<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				<Input slot="searchField"></Input>
				<Button slot="content">Item A</Button>
				<Button slot="content">Item B</Button>
			</ShellBar>
		);
		cy.wait(RESIZE_THROTTLE_RATE);
		cy.get("#shellbar").as("shellbar");

		// Collapse the search into its button form so the CLOSED strategy governs overflow.
		cy.get("@shellbar").then(($sb: JQuery<ShellBar>) => {
			$sb[0].showSearchField = false;
		});
		cy.wait(RESIZE_THROTTLE_RATE);

		// Wide baseline: nothing hidden, search still collapsed.
		cy.get("@shellbar").should(($sb: JQuery<ShellBar>) => {
			expect($sb[0].showSearchField, "search collapsed").to.equal(false);
			expect($sb[0].hiddenItemsIds, "nothing hidden at wide width").to.deep.equal([]);
		});

		// Narrow enough that the search button and all but the last content item overflow:
		// the search button must be hidden while content-1 (the last-surviving item) stays.
		cy.viewport(280, 1080);
		cy.wait(RESIZE_THROTTLE_RATE);

		cy.get("@shellbar").should(($sb: JQuery<ShellBar>) => {
			const ids = $sb[0].hiddenItemsIds;
			expect(ids, "search button hidden").to.include("search");
			expect(ids, "last-surviving content item stays in the bar").to.not.include("content-1");
		});
	});
});

describe("Branding title vertical spill", () => {
	it("hides the identifier when the wrapped title still needs more than two lines", () => {
		// Distinct from the single-unbreakable-word case: here several words cannot fit within
		// two lines at the computed wrap width, so the vertical-spill branch of tryShrink
		// (scrollHeight exceeds ~2 line boxes) rejects the wrap and the identifier overflows.
		cy.viewport(1920, 1080);

		cy.mount(
			<ShellBar id="shellbar" showNotifications={true} showProductSwitch={true}>
				<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				<ShellBarBranding slot="branding">
					Enterprise Resource Planning Analytics Suite Dashboard
					<img slot="logo" src="https://upload.wikimedia.org/wikipedia/commons/5/59/SAP_2011_logo.svg" />
				</ShellBarBranding>
			</ShellBar>
		);
		cy.wait(RESIZE_THROTTLE_RATE);
		cy.get("#shellbar").as("shellbar");

		// Wide baseline: nothing hidden.
		cy.get("@shellbar").invoke("prop", "hiddenItemsIds").should("deep.equal", []);

		// Narrow: a 5-word title can't fit in two lines at the capped width, so wrapping is
		// rejected and the identifier moves to overflow (with _title-wrap cleared).
		cy.viewport(300, 1080);
		cy.wait(RESIZE_THROTTLE_RATE);

		cy.get("@shellbar").invoke("prop", "hiddenItemsIds").should((ids: string[]) => {
			expect(ids).to.include("branding-identifier");
		});
		cy.get("@shellbar")
			.find("[slot='branding']")
			.should("not.have.attr", "_title-wrap");
	});
});