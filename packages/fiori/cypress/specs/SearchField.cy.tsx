import Button from "@ui5/webcomponents/dist/Button.js";
import SearchField from "../../src/SearchField.js";
import SearchScope from "../../src/SearchScope.js";
import {
	SEARCH_FIELD_SCOPE_SELECT_LABEL,
	SEARCH_FIELD_CLEAR_ICON,
	SEARCH_FIELD_SEARCH_ICON,
	SEARCH_FIELD_LABEL
} from "../../src/generated/i18n/i18n-defaults.js";

// Assert the tooltip the opener points at (data-ui5-has-tooltip) exists in the
// opener's root and has the expected text. Mirrors the tooltip delegation model
// that replaced the native title attribute.
function expectTooltipText(opener: Element, expected: string) {
	const id = opener.getAttribute("data-ui5-has-tooltip");
	expect(id, "opener points at a tooltip").to.be.a("string").and.not.be.empty;
	const root = opener.getRootNode() as ShadowRoot;
	const tooltip = root.querySelector(`[ui5-tooltip]#${id}`);
	expect(tooltip, "related ui5-tooltip exists").to.exist;
	expect(tooltip!.textContent!.trim(), "tooltip text").to.equal(expected);
}

describe("SearchField general interaction", () => {
	describe("Attribute propagation", () => {
		it("should pass placeholder to inner input", () => {
			const attributeValue = "test";

			cy.mount(<SearchField placeholder={attributeValue}></SearchField>);

			cy.get("[ui5-search-field]")
				.shadow()
				.find("input")
				.should("have.attr", "placeholder", attributeValue);
		});

		it("Value attribute is propagated properly", () => {
			const attributeValue = "test";

			cy.mount(<SearchField value={attributeValue}></SearchField>);

			cy.get("[ui5-search-field]")
				.shadow()
				.find("input")
				.should("have.value", attributeValue);
		});

		it("accessibleName to aria-label", () => {
			const attributeValue = "test";

			cy.mount(<SearchField accessibleName={attributeValue}></SearchField>);

			cy.get("[ui5-search-field]")
				.shadow()
				.find("input")
				.should("have.attr", "aria-label", attributeValue);
		});

		it("accessibleName should have default value if not set", () => {
			cy.mount(<SearchField></SearchField>);

			cy.get("[ui5-search-field]")
				.shadow()
				.find("input")
				.should("have.attr", "aria-label", SEARCH_FIELD_LABEL.defaultText);
		});

		it("accessibleDescription should propagate if set", () => {
			cy.mount(<SearchField accessibleDescription="Test"></SearchField>);

			cy.get("[ui5-search-field]")
				.shadow()
				.find("input")
				.should("have.attr", "aria-description", "Test");
		});

		it("should expose a default aria-description when accessibleDescription is not set", () => {
			cy.mount(<SearchField></SearchField>);

			cy.get("[ui5-search-field]")
				.shadow()
				.find("input")
				.should("have.attr", "aria-description", "Search results will be shown in the main area");
		});
	});

	describe("Collapsed Search Field", () => {
		it("collapsed search field button accessibility", () => {
			cy.mount(<SearchField collapsed={true} placeholder="test"></SearchField>);

			cy.get("[ui5-search-field]")
				.shadow()
				.find("[ui5-button]")
				.shadow()
				.find("button")
				.as("inner-button");

			cy.get("@inner-button")
				.should("have.attr", "aria-expanded", "false");

			cy.get("@inner-button")
				.then($btn => expectTooltipText($btn[0], SEARCH_FIELD_SEARCH_ICON.defaultText));
			cy.get("@inner-button")
				.should("have.attr", "aria-label", SEARCH_FIELD_SEARCH_ICON.defaultText);
		});

		it("should fire search search on search icon click", () => {
			cy.mount(<SearchField value="test"></SearchField>);

			cy.get("[ui5-search-field]")
				.as("searchfield");

			cy.get("@searchfield")
				.then(searchfield => {
					searchfield.get(0).addEventListener("ui5-search", cy.stub().as("searched"));
				});

			// click on search icon
			cy.get("@searchfield")
				.shadow()
				.find("[ui5-icon][name='search']")
				.realClick();

			// search should be called
			cy.get("@searched")
				.should("have.been.calledOnce");
		});
	});

	describe("Expanded Search Field", () => {
		it("input field should be rendered as an expanded search field", () => {
			cy.mount(<SearchField placeholder="test"></SearchField>);

			cy.get("[ui5-search-field]")
				.shadow()
				.find("[ui5-button]")
				.should("not.exist");

			cy.get("[ui5-search-field]")
				.shadow()
				.find("input")
				.should("exist");
		});

		it("expanded empty search field button accessibility", () => {
			cy.mount(<SearchField placeholder="test"></SearchField>);

			cy.get("[ui5-search-field]")
				.shadow()
				.find("[ui5-icon]")
				.shadow()
				.find("svg")
				.as("search-icon");

			cy.get("@search-icon")
				.then($svg => expectTooltipText($svg[0], SEARCH_FIELD_SEARCH_ICON.defaultText));
			cy.get("@search-icon")
				.should("have.attr", "aria-label", SEARCH_FIELD_SEARCH_ICON.defaultText);

			cy.get("[ui5-search-field]")
				.shadow()
				.find(".ui5-search-field-root")
				.should("have.attr", "role", "search");

			cy.get("[ui5-search-field]")
				.shadow()
				.find("input")
				.should("have.attr", "role", "searchbox");
		});

		it("expanded search field button accessibility", () => {
			cy.mount(<SearchField value="text"></SearchField>);

			cy.get("[ui5-search-field]")
				.shadow()
				.find("input")
				.realClick();

			cy.get("[ui5-search-field]")
				.shadow()
				.find("[ui5-icon]")
				.shadow()
				.find("svg")
				.as("search-icon");

			cy.get("@search-icon")
				.then($svg => expectTooltipText($svg[0], SEARCH_FIELD_SEARCH_ICON.defaultText));
			cy.get("@search-icon")
				.should("have.attr", "aria-label", SEARCH_FIELD_SEARCH_ICON.defaultText);
		});
	});

	describe("Expanded Search Field with clear icon", () => {
		it("clear icon should not be visible when input value is empty", () => {
			cy.mount(<SearchField placeholder="test" showClearIcon={true}></SearchField>);

			cy.get("[ui5-search-field]")
				.shadow()
				.find("input")
				.realClick();

			cy.get("[ui5-search-field]")
				.shadow()
				.find("[ui5-icon][name='decline']")
				.should("not.exist");
		});

		it("clear icon should be visible when input value is not empty", () => {
			cy.mount(<SearchField value="test" showClearIcon={true}></SearchField>);

			cy.get("[ui5-search-field]")
				.shadow()
				.find("input")
				.realClick();

			cy.get("[ui5-search-field]")
				.shadow()
				.find("[ui5-icon][name='decline']")
				.should("exist");
		});

		it("clear icon accessibility", () => {
			cy.mount(<SearchField value="test" showClearIcon={true}></SearchField>);

			cy.get("[ui5-search-field]")
				.shadow()
				.find("input")
				.realClick();

			cy.get("[ui5-search-field]")
				.shadow()
				.find("[ui5-icon][name='decline']")
				.shadow()
				.find("svg")
				.as("clear-icon");

			cy.get("@clear-icon")
				.then($svg => expectTooltipText($svg[0], SEARCH_FIELD_CLEAR_ICON.defaultText));
			cy.get("@clear-icon")
				.should("have.attr", "aria-label", SEARCH_FIELD_CLEAR_ICON.defaultText);
		});
	});

	describe("Events", () => {
		it("fires search event on Enter", () => {
			cy.mount(<SearchField value="test"></SearchField>);

			cy.get("[ui5-search-field]")
				.as("searchfield");

			cy.get("@searchfield")
				.then(searchfield => {
					searchfield.get(0).addEventListener("ui5-search", cy.stub().as("searched"));
				});

			cy.get("@searchfield")
				.shadow()
				.find("input")
				.realClick();

			cy.get("@searchfield")
				.should("be.focused");

			cy.get("@searchfield")
				.realPress("Enter");

			cy.get("@searched")
				.should("have.been.calledOnce");
		});

		it("fires search event search icon click", () => {
			cy.mount(<SearchField value="test"></SearchField>);

			cy.get("[ui5-search-field]")
				.as("searchfield");

			cy.get("@searchfield")
				.then(searchfield => {
					searchfield.get(0).addEventListener("ui5-search", cy.stub().as("searched"));
				});

			cy.get("@searchfield")
				.shadow()
				.find("[ui5-icon][name='search']")
				.realClick();

			cy.get("@searched")
				.should("have.been.calledOnce");
		});

		it("should not fire search event when value is empty", () => {
			cy.mount(<SearchField></SearchField>);

			cy.get("[ui5-search-field]")
				.as("searchfield");

			cy.get("@searchfield")
				.then(searchfield => {
					searchfield.get(0).addEventListener("ui5-search", cy.stub().as("searched"));
				});

			cy.get("@searchfield")
				.shadow()
				.find("input")
				.realClick();

			cy.get("@searchfield")
				.should("be.focused");

			cy.get("@searchfield")
				.realPress("Enter");

			cy.get("@searched")
				.should("not.be.called");
		});

		it("fires input event on typing", () => {
			cy.mount(<SearchField></SearchField>);

			cy.get("[ui5-search-field]")
				.as("searchfield");

			cy.get("@searchfield")
				.then(searchfield => {
					searchfield.get(0).addEventListener("ui5-input", cy.stub().as("input"));
				});

			cy.get("@searchfield")
				.shadow()
				.find("input")
				.realClick();

			cy.get("@searchfield")
				.should("be.focused");

			cy.get("@searchfield")
				.realPress("a")
				.realPress("b")
				.realPress("c");

			cy.get("@input")
				.should("have.been.calledThrice");
		});

		it("fires input event on clear icon press", () => {
			cy.mount(<SearchField value="test" showClearIcon={true}></SearchField>);

			cy.get("[ui5-search-field]")
				.as("searchfield");

			cy.get("@searchfield")
				.then(searchfield => {
					searchfield.get(0).addEventListener("ui5-input", cy.stub().as("input"));
				});

			cy.get("@searchfield")
				.shadow()
				.find("[ui5-icon][name='decline']")
				.realClick();

			cy.get("@input")
				.should("have.been.calledOnce");
		});
	});

	describe("Scoped Search Field", () => {
		it("ui5-select should not be rendered on Default Search Field", () => {
			cy.mount(<SearchField value="test"></SearchField>);

			cy.get("[ui5-search-field]")
				.as("searchfield");

			cy.get("@searchfield")
				.shadow()
				.find("[ui5-select]")
				.should("not.exist");
		});

		it("ui5-select accessibility", () => {
			cy.mount(
				<SearchField value="test">
					<SearchScope text="Apps" slot="scopes"></SearchScope>
				</SearchField>
			);

			cy.get("[ui5-search-field]")
				.shadow()
				.find("[ui5-select]")
				.as("scope");

			cy.get("@scope")
				.shadow()
				.find("[role='combobox']")
				.should("have.attr", "aria-label", SEARCH_FIELD_SCOPE_SELECT_LABEL.defaultText);

			cy.get("@scope")
				.shadow()
				.find(".ui5-select-root")
				.should("have.attr", "title", SEARCH_FIELD_SCOPE_SELECT_LABEL.defaultText);
		});

		it("Two options should be rendered in the scope", () => {
			cy.mount(<SearchField value="test">
				<SearchScope text="Apps" slot="scopes"></SearchScope>
				<SearchScope text="Products" slot="scopes"></SearchScope>
			</SearchField>);

			cy.get("[ui5-search-field]")
				.shadow()
				.find("[ui5-select]")
				.as("scope");

			cy.get("@scope")
				.find("[ui5-option]")
				.should("have.length", 2);
		});

		it("preselected scope option should be applied", () => {
			cy.mount(<SearchField scope-value="products" value="test">
				<SearchScope text="Apps" value="apps" slot="scopes"></SearchScope>
				<SearchScope text="Products" value="products" slot="scopes"></SearchScope>
			</SearchField>);

			cy.get("[ui5-search-field]")
				.shadow()
				.find("[ui5-select]")
				.as("select");

			cy.get("@select")
				.should("have.prop", "value", "products");
		});

		it("changes scope-value on option select", () => {
			cy.mount(<SearchField value="test">
				<SearchScope text="Apps" value="apps" slot="scopes"></SearchScope>
				<SearchScope text="Products" value="products" slot="scopes"></SearchScope>
			</SearchField>);

			cy.get("[ui5-search-field]")
				.as("searchfield");

			cy.get("@searchfield")
				.shadow()
				.find("[ui5-select]")
				.as("scope");

			cy.get("@scope")
				.realClick();

			cy.get("@scope")
				.realPress("ArrowDown");

			cy.get("@scope")
				.realPress("Enter");

			cy.get("@searchfield")
				.should("have.prop", "scopeValue", "products");
		});

		it("scope-change event should be fired, when a scope option is selected", () => {
			cy.mount(<SearchField value="test">
				<SearchScope text="Apps" slot="scopes"></SearchScope>
				<SearchScope text="Products" slot="scopes"></SearchScope>
			</SearchField>);

			cy.get("[ui5-search-field]")
				.then(searchfield => {
					searchfield.get(0).addEventListener("ui5-scope-change", cy.stub().as("scopeChanged"));
				});

			cy.get("[ui5-search-field]")
				.shadow()
				.find("[ui5-select]")
				.as("scope");

			cy.get("@scope")
				.realClick();

			cy.get("@scope")
				.realPress("ArrowDown");

			cy.get("@scope")
				.realPress("Enter");

			cy.get("@scopeChanged")
				.should("have.been.calledOnce");
		});
	});

	describe("SearchField - Filter button and Scope Slot Rendering", () => {
		it("renders the filter button slot content when only advanced filtering is provided", () => {
			cy.mount(
				<SearchField value="test">
					<Button slot="filterButton" icon="filter"></Button>
				</SearchField>
			);

			cy.get("[ui5-search-field]").as("searchField");

			cy.get("@searchField")
				.shadow()
				.find('slot[name="filterButton"]')
				.should("exist");
		});

		it("renders the scope selector and omits advanced fliter button slot when both are provided", () => {
			cy.mount(
				<SearchField>
					<Button slot="filterButton" icon="filter"></Button>
					<SearchScope text="All" slot="scopes"></SearchScope>
					<SearchScope text="Apps" selected slot="scopes"></SearchScope>
				</SearchField>
			);

			cy.get("[ui5-search-field]")
				.as("searchField");

			cy.get("@searchField")
				.shadow()
				.find("[ui5-select]")
				.should("exist");

			cy.get("@searchField")
				.shadow()
				.find('slot[name="filterButton"]')
				.should("not.exist");
		});
	});

	describe("Field Loading", () => {
		it("shows loading indicator on button in collapsed mode", () => {
			cy.mount(<SearchField collapsed={true} fieldLoading={true}></SearchField>);

			cy.get("[ui5-search-field]")
				.shadow()
				.find("[ui5-button]")
				.should("have.attr", "loading");
		});

		it("does not show loading indicator on button when fieldLoading is false in collapsed mode", () => {
			cy.mount(<SearchField collapsed={true} fieldLoading={false}></SearchField>);

			cy.get("[ui5-search-field]")
				.shadow()
				.find("[ui5-button]")
				.should("not.have.attr", "loading");
		});

		it("shows BusyIndicator in expanded mode when fieldLoading is true", () => {
			cy.mount(<SearchField fieldLoading={true}></SearchField>);

			cy.get("[ui5-search-field]")
				.shadow()
				.find("[ui5-busy-indicator]")
				.should("exist")
				.should("have.attr", "active");
		});

		it("BusyIndicator is not active in expanded mode when fieldLoading is false", () => {
			cy.mount(<SearchField fieldLoading={false}></SearchField>);

			cy.get("[ui5-search-field]")
				.shadow()
				.find("[ui5-busy-indicator]")
				.should("exist")
				.should("not.have.attr", "active");
		});
	});
});
