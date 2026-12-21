import FilterBar from "../../src/FilterBar.js";
import FilterBarItem from "../../src/FilterBarItem.js";
import AdaptFiltersDialog from "../../src/AdaptFiltersDialog.js";
import Input from "@ui5/webcomponents/dist/Input.js";
import Select from "@ui5/webcomponents/dist/Select.js";
import Option from "@ui5/webcomponents/dist/Option.js";

describe("FilterBar - Rendering", () => {
	it("should render the FilterBar component", () => {
		cy.mount(<FilterBar></FilterBar>);

		cy.get("[ui5-filterbar]")
			.should("exist")
			.shadow()
			.find(".ui5-filterbar-root")
			.should("exist");
	});

	it("should render filter items correctly", () => {
		cy.mount(
			<FilterBar>
				<FilterBarItem label="Name" filterKey="name">
					<Input></Input>
				</FilterBarItem>
				<FilterBarItem label="Age" filterKey="age">
					<Input></Input>
				</FilterBarItem>
			</FilterBar>
		);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-item")
			.should("have.length", 2);
	});

	it("should not render items that are hidden or hiddenInFilterBar", () => {
		cy.mount(
			<FilterBar>
				<FilterBarItem label="Name" filterKey="name">
					<Input></Input>
				</FilterBarItem>
				<FilterBarItem label="Age" filterKey="age" hiddenInFilterBar={true}>
					<Input></Input>
				</FilterBarItem>
				<FilterBarItem label="City" filterKey="city" hidden={true}>
					<Input></Input>
				</FilterBarItem>
			</FilterBar>
		);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-item")
			.should("have.length", 1);
	});

	it("should render basic search field when showBasicSearch is true", () => {
		cy.mount(<FilterBar showBasicSearch={true}></FilterBar>);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-basic-search")
			.should("exist")
			.find("[ui5-input]")
			.should("exist");
	});

	it("should not render basic search field when showBasicSearch is false", () => {
		cy.mount(<FilterBar showBasicSearch={false}></FilterBar>);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-basic-search")
			.should("not.exist");
	});

	it("should apply filterContainerWidth as a CSS variable", () => {
		cy.mount(<FilterBar filterContainerWidth="20rem"></FilterBar>);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-root")
			.should("have.css", "--_ui5_filterbar_item_width", "20rem");
	});
});

describe("FilterBar - Button Visibility", () => {
	it("should show Go button by default", () => {
		cy.mount(<FilterBar></FilterBar>);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-buttons [ui5-button][design='Emphasized']")
			.should("exist");
	});

	it("should hide Go button when hideGoButton is true", () => {
		cy.mount(<FilterBar hideGoButton={true}></FilterBar>);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-buttons [ui5-button][design='Emphasized']")
			.should("not.exist");
	});

	it("should show the Filters and toggle buttons by default", () => {
		cy.mount(<FilterBar></FilterBar>);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-filters-button")
			.should("exist");

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-toggle-button")
			.should("exist");
	});

	it("should hide the Filters button but keep the toggle button when hideFilterConfiguration is true", () => {
		cy.mount(<FilterBar hideFilterConfiguration={true} hideGoButton={true}></FilterBar>);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-filters-button")
			.should("not.exist");

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-toggle-button")
			.should("exist");
	});

	it("should hide the toggle button but keep the Filters button when hideToggleFiltersButton is true", () => {
		cy.mount(<FilterBar hideToggleFiltersButton={true} hideGoButton={true}></FilterBar>);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-toggle-button")
			.should("not.exist");

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-filters-button")
			.should("exist");
	});

	it("should show Restore button when showRestoreOnFB is true", () => {
		cy.mount(<FilterBar showRestoreOnFB={true}></FilterBar>);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-buttons [ui5-button]")
			.should("have.length", 4); // Go, Restore, Toggle, Filters
	});

	it("should show Reset button when showResetButton is true", () => {
		cy.mount(<FilterBar showResetButton={true}></FilterBar>);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-buttons [ui5-button]")
			.should("have.length", 4); // Go, Reset, Toggle, Filters
	});

	it("should hide the whole toolbar when hideToolbar is true", () => {
		cy.mount(<FilterBar hideToolbar={true}></FilterBar>);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-buttons")
			.should("not.exist");
	});
});

describe("FilterBar - Active filters count", () => {
	it("should show the derived count of visible items in the Filters button", () => {
		cy.mount(
			<FilterBar>
				<FilterBarItem label="Name" filterKey="name">
					<Input></Input>
				</FilterBarItem>
				<FilterBarItem label="Age" filterKey="age">
					<Input></Input>
				</FilterBarItem>
				<FilterBarItem label="City" filterKey="city" hiddenInFilterBar={true}>
					<Input></Input>
				</FilterBarItem>
			</FilterBar>
		);

		// 2 of 3 items are shown in the bar
		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-buttons .ui5-filterbar-filters-button")
			.should("contain.text", "(2)");
	});

	it("should use the activeFiltersCount override when set", () => {
		cy.mount(
			<FilterBar activeFiltersCount={7}>
				<FilterBarItem label="Name" filterKey="name">
					<Input></Input>
				</FilterBarItem>
			</FilterBar>
		);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-buttons .ui5-filterbar-filters-button")
			.should("contain.text", "(7)");
	});
});

describe("FilterBar - Events", () => {
	it("should fire 'go' event when Go button is clicked", () => {
		cy.mount(<FilterBar onGo={cy.stub().as("goEvent")}></FilterBar>);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-buttons [ui5-button][design='Emphasized']")
			.realClick();

		cy.get("@goEvent").should("be.called");
	});

	it("should fire 'toggle-filters' event with the new visible state when the toggle button is clicked", () => {
		cy.mount(<FilterBar onToggleFilters={cy.stub().as("toggleEvent")}></FilterBar>);

		const toggleButton = () => cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-toggle-button");

		toggleButton().should("contain.text", "Hide Filter Bar");
		toggleButton().realClick();

		// starts expanded (filterBarCollapsed=false) → first toggle collapses it → visible:false
		cy.get("@toggleEvent")
			.should("be.calledOnce")
			.its("firstCall.args.0.detail.visible")
			.should("equal", false);

		toggleButton().should("contain.text", "Show Filter Bar");
		toggleButton().realClick();

		cy.get("@toggleEvent")
			.should("be.calledTwice")
			.its("secondCall.args.0.detail.visible")
			.should("equal", true);
	});

	it("should fire 'filters-press' and not open a dialog when hideAdaptFiltersDialog is set", () => {
		cy.mount(<FilterBar hideAdaptFiltersDialog={true} onFiltersPress={cy.stub().as("filtersPress")}></FilterBar>);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-filters-button")
			.realClick();

		cy.get("@filtersPress").should("be.calledOnce");
		cy.get("[ui5-filterbar]").shadow().find("[ui5-adapt-filters-dialog]").should("not.exist");
	});

	it("should fire 'restore' event when Restore button is clicked", () => {
		cy.mount(
			<FilterBar
				showRestoreOnFB={true}
				onRestore={cy.stub().as("restoreEvent")}
			></FilterBar>
		);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-buttons [ui5-button][design='Transparent']")
			.first()
			.realClick();

		cy.get("@restoreEvent").should("be.called");
	});

	it("should fire 'clear' event when Clear button is clicked", () => {
		cy.mount(
			<FilterBar
				showClearOnFB={true}
				onClear={cy.stub().as("clearEvent")}
			></FilterBar>
		);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-buttons [ui5-button][design='Transparent']")
			.first()
			.realClick();

		cy.get("@clearEvent").should("be.called");
	});

	it("should fire 'reset' event when Reset button is clicked", () => {
		cy.mount(
			<FilterBar
				showResetButton={true}
				onReset={cy.stub().as("resetEvent")}
			></FilterBar>
		);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-buttons [ui5-button][design='Transparent']")
			.first()
			.realClick();

		cy.get("@resetEvent").should("be.called");
	});
});

describe("FilterBar - Properties", () => {
	it("should have default property values", () => {
		cy.mount(<FilterBar></FilterBar>);

		cy.get("[ui5-filterbar]")
			.as("filterbar")
			.should("have.prop", "showBasicSearch", false)
			.and("have.prop", "hideGoButton", false)
			.and("have.prop", "hideFilterConfiguration", false)
			.and("have.prop", "showRestoreOnFB", false)
			.and("have.prop", "showClearOnFB", false)
			.and("have.prop", "showResetButton", false)
			.and("have.prop", "filterContainerWidth", "13.125rem");
	});

	it("should update properties dynamically", () => {
		cy.mount(<FilterBar></FilterBar>);

		cy.get("[ui5-filterbar]")
			.as("filterbar")
			.invoke("prop", "showBasicSearch", true);

		cy.get("@filterbar")
			.shadow()
			.find(".ui5-filterbar-basic-search")
			.should("exist");

		cy.get("@filterbar")
			.invoke("prop", "hideGoButton", true);

		cy.get("@filterbar")
			.shadow()
			.find(".ui5-filterbar-buttons [ui5-button][design='Emphasized']")
			.should("not.exist");
	});
});

describe("FilterBar - Search slot", () => {
	it("should render a projected search control instead of the internal input", () => {
		cy.mount(
			<FilterBar showBasicSearch={true}>
				<Input slot="search" placeholder="custom search"></Input>
			</FilterBar>
		);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-basic-search slot[name='search']")
			.should("exist");

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-basic-search [ui5-input]")
			.should("not.exist");
	});
});

describe("FilterBar - enableReordering", () => {
	it("should pass enableReordering to the internal dialog", () => {
		cy.mount(
			<FilterBar enableReordering={true}>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.should("have.prop", "enableReordering", true);
	});

	it("should not enable reordering in the internal dialog by default", () => {
		cy.mount(
			<FilterBar>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.should("have.prop", "enableReordering", false);
	});
});

describe("FilterBar - Header slot and collapsing", () => {
	it("should render the header slot above the filter items", () => {
		cy.mount(
			<FilterBar>
				<span slot="header">My header</span>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-header slot[name='header']")
			.should("exist");
	});

	it("should not render the header area without header content", () => {
		cy.mount(<FilterBar></FilterBar>);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-header")
			.should("not.exist");
	});

	it("should collapse and expand the filter items with the toggle button", () => {
		cy.mount(
			<FilterBar>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
				<FilterBarItem label="Age" filterKey="age"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		const filtersButton = () => cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-toggle-button");

		cy.get("[ui5-filterbar]").shadow().find(".ui5-filterbar-item").should("have.length", 2);

		filtersButton().realClick();
		cy.get("[ui5-filterbar]").should("have.prop", "filterBarCollapsed", true);
		cy.get("[ui5-filterbar]").shadow().find(".ui5-filterbar-item").should("have.length", 0);

		filtersButton().realClick();
		cy.get("[ui5-filterbar]").should("have.prop", "filterBarCollapsed", false);
		cy.get("[ui5-filterbar]").shadow().find(".ui5-filterbar-item").should("have.length", 2);
	});
});

describe("FilterBar - Integrated AdaptFiltersDialog", () => {
	it("should render an internal AdaptFiltersDialog by default", () => {
		cy.mount(
			<FilterBar>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.should("exist");
	});

	it("should not render an internal dialog when hideAdaptFiltersDialog is true", () => {
		cy.mount(
			<FilterBar hideAdaptFiltersDialog={true}>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.should("not.exist");
	});

	it("should open the internal dialog when the Filters button is clicked", () => {
		cy.mount(
			<FilterBar>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
				<FilterBarItem label="Age" filterKey="age"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-buttons .ui5-filterbar-filters-button")
			.realClick();

		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.should("have.prop", "open", true);
	});

	it("should relay filters-dialog-open through FilterBar when dialog opens", () => {
		cy.mount(
			<FilterBar onFiltersDialogOpen={cy.stub().as("openEvent")}>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-buttons .ui5-filterbar-filters-button")
			.realClick();

		cy.get("@openEvent").should("be.called");
	});

	it("should relay filters-dialog-save and apply visibility to items after OK", () => {
		cy.mount(
			<FilterBar onFiltersDialogSave={cy.stub().as("saveEvent")}>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
				<FilterBarItem label="Age" filterKey="age"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		// Open the dialog
		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-buttons .ui5-filterbar-filters-button")
			.realClick();

		// Hide "age" in the dialog
		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.then($el => {
				const dialog = $el[0] as AdaptFiltersDialog;
				const age = dialog.items.find((i: any) => i.filterKey === "age");
				(dialog as any)._handleVisibilityToggle(age);
				(dialog as any)._handleOK();
			});

		// Save event relayed through FilterBar
		cy.get("@saveEvent")
			.should("be.called")
			.its("firstCall.args.0.detail")
			.should("include.all.keys", "selectedFilters", "visibilityMap", "reorderedKeys");

		// The original FilterBar item (not the clone) should now have hiddenInFilterBar=true
		cy.get("[ui5-filterbar-item][filter-key='age']")
			.should("have.prop", "hiddenInFilterBar", true);

		// The FilterBar should no longer render the hidden item
		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-item")
			.should("have.length", 1);
	});

	it("should relay filters-dialog-cancel through FilterBar", () => {
		cy.mount(
			<FilterBar onFiltersDialogCancel={cy.stub().as("cancelEvent")}>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-buttons .ui5-filterbar-filters-button")
			.realClick();

		// Wait for dialog to open, then click Cancel button to trigger cancel event relay
		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.should("have.prop", "open", true)
			.shadow()
			.find(".ui5-adapt-filters-footer [ui5-button][design='Transparent']")
			.last()
			.realClick();

		cy.get("@cancelEvent").should("be.called");
	});

	it("should reorder FilterBar items to match dialog save order", () => {
		cy.mount(
			<FilterBar>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
				<FilterBarItem label="Age" filterKey="age"><Input></Input></FilterBarItem>
				<FilterBarItem label="City" filterKey="city"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-buttons .ui5-filterbar-filters-button")
			.realClick();

		// Simulate reorder: city → name → age
		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.then($el => {
				const dialog = $el[0] as any;
				dialog._itemOrder = ["city", "name", "age"];
				dialog._handleOK();
			});

		// FilterBar items should now be in the new order
		cy.get("[ui5-filterbar-item]").then($items => {
			const keys = [...$items].map(el => el.getAttribute("filter-key"));
			expect(keys).to.deep.equal(["city", "name", "age"]);
		});
	});

	it("should fire filters-press and open the dialog without collapsing the bar when Filters is clicked", () => {
		cy.mount(
			<FilterBar onFiltersPress={cy.stub().as("filtersPress")} onToggleFilters={cy.stub().as("toggleEvent")}>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-filters-button")
			.realClick();

		cy.get("@filtersPress").should("be.calledOnce");
		cy.get("@toggleEvent").should("not.be.called");
		cy.get("[ui5-filterbar]").should("have.prop", "filterBarCollapsed", false);
		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.should("have.prop", "open", true);
	});

	it("should expose considerGroupName property", () => {
		cy.mount(
			<FilterBar considerGroupName={true}>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		cy.get("[ui5-filterbar]")
			.should("have.prop", "considerGroupName", true);
	});

	it("should pass considerGroupName to the internal dialog", () => {
		cy.mount(
			<FilterBar considerGroupName={true}>
				<FilterBarItem label="Name" filterKey="name" groupName="Basic"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.should("have.prop", "considerGroupName", true);
	});
});

describe("FilterBar - Integrated dialog: visibility, search, sort, reset", () => {
	const openDialog = () => {
		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-buttons .ui5-filterbar-filters-button")
			.realClick();
		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.should("have.prop", "open", true);
	};

	it("should hide a FilterBar item when its visibility is toggled off and Filter is clicked", () => {
		cy.mount(
			<FilterBar onFiltersDialogFilter={cy.stub().as("filterEvent")}>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
				<FilterBarItem label="Age" filterKey="age"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		openDialog();

		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.then($el => {
				const dialog = $el[0] as AdaptFiltersDialog;
				const age = dialog.items.find((i: any) => i.filterKey === "age");
				(dialog as any)._handleVisibilityToggle(age);
				(dialog as any)._handleFilter();
			});

		cy.get("@filterEvent").should("be.called");

		cy.get("[ui5-filterbar-item][filter-key='age']")
			.should("have.prop", "hiddenInFilterBar", true);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-item")
			.should("have.length", 1);
	});

	it("should relay filters-dialog-selection-change when visibility is toggled in the dialog", () => {
		cy.mount(
			<FilterBar onFiltersDialogSelectionChange={cy.stub().as("selectionEvent")}>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
				<FilterBarItem label="Age" filterKey="age"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		openDialog();

		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.shadow()
			.find(".ui5-adapt-filter-item:not(.ui5-adapt-filter-item-grouped)")
			.first()
			.find(".ui5-adapt-filter-actions [ui5-button]")
			.first()
			.realClick();

		cy.get("@selectionEvent")
			.should("be.called")
			.its("firstCall.args.0.detail")
			.should("include.all.keys", "filter", "visible", "toggledFilterKeys");
	});

	it("should relay filters-dialog-search when searching in the dialog", () => {
		cy.mount(
			<FilterBar onFiltersDialogSearch={cy.stub().as("searchEvent")}>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
				<FilterBarItem label="Age" filterKey="age"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		openDialog();

		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.shadow()
			.find(".ui5-adapt-filters-search-input")
			.shadow()
			.find("input")
			.type("Na");

		cy.get("@searchEvent")
			.should("be.called")
			.its("lastCall.args.0.detail.value")
			.should("equal", "Na");
	});

	it("should relay reorder event when items are reordered in sort mode", () => {
		cy.mount(
			<FilterBar onReorder={cy.stub().as("reorderEvent")}>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
				<FilterBarItem label="Age" filterKey="age"><Input></Input></FilterBarItem>
				<FilterBarItem label="City" filterKey="city"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		openDialog();

		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.then($el => {
				const dialog = $el[0] as any;
				dialog._itemOrder = ["age", "name", "city"];
				// fire the reorder event as drag-drop would
				dialog.fireDecoratorEvent("reorder", { keys: ["age", "name", "city"] });
			});

		cy.get("@reorderEvent")
			.should("be.called")
			.its("firstCall.args.0.detail.keys")
			.should("deep.equal", ["age", "name", "city"]);
	});

	it("should relay filters-dialog-reset through FilterBar", () => {
		cy.mount(
			<FilterBar onFiltersDialogReset={cy.stub().as("resetEvent")}>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
				<FilterBarItem label="Age" filterKey="age"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		openDialog();

		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.shadow()
			.find(".ui5-adapt-filters-header [ui5-button]")
			.realClick();

		cy.get("@resetEvent")
			.should("be.called")
			.its("firstCall.args.0.detail")
			.should("include.all.keys", "selectedFilterKeys", "previousSelectedFilterKeys", "reorderedKeys");
	});

	it("should leave FilterBar items unchanged when Reset then OK is clicked", () => {
		cy.mount(
			<FilterBar>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
				<FilterBarItem label="Age" filterKey="age"><Input></Input></FilterBarItem>
				<FilterBarItem label="City" filterKey="city"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		openDialog();

		// Make changes in the dialog: hide "age" and reorder
		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.then($el => {
				const dialog = $el[0] as any;
				const age = dialog.items.find((i: any) => i.filterKey === "age");
				dialog._handleVisibilityToggle(age);     // hide age
				dialog._itemOrder = ["city", "name", "age"]; // reorder
			});

		// Click Reset — rolls dialog back to open-time snapshot
		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.shadow()
			.find(".ui5-adapt-filters-header [ui5-button]")
			.realClick();

		// Click OK — applies the now-reset dialog state to FilterBar
		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.shadow()
			.find(".ui5-adapt-filters-footer [ui5-button][design='Emphasized']")
			.realClick();

		// All items still visible — reset restored original visibility
		cy.get("[ui5-filterbar-item][filter-key='age']")
			.should("have.prop", "hiddenInFilterBar", false);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-item")
			.should("have.length", 3);

		// Order unchanged — reset restored original order
		cy.get("[ui5-filterbar-item]").then($items => {
			const keys = [...$items].map(el => el.getAttribute("filter-key"));
			expect(keys).to.deep.equal(["name", "age", "city"]);
		});
	});

	it("should not change FilterBar item order when Cancel is clicked after reordering in dialog", () => {
		cy.mount(
			<FilterBar>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
				<FilterBarItem label="Age" filterKey="age"><Input></Input></FilterBarItem>
				<FilterBarItem label="City" filterKey="city"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		openDialog();

		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.then($el => {
				const dialog = $el[0] as any;
				dialog._itemOrder = ["city", "name", "age"];
				(dialog as AdaptFiltersDialog).close();
			});

		// Order should be unchanged after cancel
		cy.get("[ui5-filterbar-item]").then($items => {
			const keys = [...$items].map(el => el.getAttribute("filter-key"));
			expect(keys).to.deep.equal(["name", "age", "city"]);
		});
	});

	it("should keep hidden items after visible items (in original relative order) after save with reordering", () => {
		cy.mount(
			<FilterBar>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
				<FilterBarItem label="Age" filterKey="age" hidden={true}><Input></Input></FilterBarItem>
				<FilterBarItem label="City" filterKey="city"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		openDialog();

		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.then($el => {
				const dialog = $el[0] as any;
				// Reorder visible items: city before name
				dialog._itemOrder = ["city", "name"];
				dialog._handleOK();
			});

		// Visible items in dialog order first, then hidden items appended
		cy.get("[ui5-filterbar-item]").then($items => {
			const keys = [...$items].map(el => el.getAttribute("filter-key"));
			expect(keys[0]).to.equal("city");
			expect(keys[1]).to.equal("name");
			expect(keys[2]).to.equal("age");
		});
	});

	it("should relay filter-remove and filter-add events through FilterBar", () => {
		cy.mount(
			<FilterBar
				onFilterRemove={cy.stub().as("removeEvent")}
				onFilterAdd={cy.stub().as("addEvent")}
			>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
				<FilterBarItem label="Age" filterKey="age"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		openDialog();

		// Remove "age" and confirm
		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.then($el => {
				const dialog = $el[0] as any;
				const age = dialog.items.find((i: any) => i.filterKey === "age");
				dialog._handleRemove(age);
				dialog._handleOK();
			});

		cy.get("@removeEvent")
			.should("be.called")
			.its("firstCall.args.0.detail.filter.filterKey")
			.should("equal", "age");

		// Re-open and add "age" back
		openDialog();

		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.then($el => {
				const dialog = $el[0] as any;
				dialog._handleAddFilter({
					detail: { item: { getAttribute: () => "age" } },
					target: { value: "" },
				});
			});

		cy.get("@addEvent")
			.should("be.called")
			.its("firstCall.args.0.detail.filterKey")
			.should("equal", "age");
	});

	it("should relay after-filters-dialog-open through FilterBar", () => {
		cy.mount(
			<FilterBar onAfterFiltersDialogOpen={cy.stub().as("afterOpenEvent")}>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		openDialog();

		cy.get("@afterOpenEvent").should("be.called");
	});

	it("should relay filters-dialog-close with closeTrigger through FilterBar", () => {
		cy.mount(
			<FilterBar onFiltersDialogClose={cy.stub().as("closeEvent")}>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		openDialog();

		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.shadow()
			.find(".ui5-adapt-filters-footer [ui5-button][design='Emphasized']")
			.realClick();

		cy.get("@closeEvent")
			.should("be.called")
			.its("firstCall.args.0.detail.closeTrigger")
			.should("equal", "okButtonPressed");
	});

	it("should not change item.hidden state on FilterBar items when Cancel is clicked", () => {
		cy.mount(
			<FilterBar>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
				<FilterBarItem label="Age" filterKey="age"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		openDialog();

		// Hide "age" in the dialog, then cancel
		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.then($el => {
				const dialog = $el[0] as AdaptFiltersDialog;
				const age = dialog.items.find((i: any) => i.filterKey === "age");
				(dialog as any)._handleVisibilityToggle(age);
				dialog.close(); // cancel — should NOT apply visibility change
			});

		// Both items still visible in FilterBar
		cy.get("[ui5-filterbar-item][filter-key='age']")
			.should("have.prop", "hiddenInFilterBar", false);

		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-item")
			.should("have.length", 2);
	});

	it("should apply reorder to FilterBar DOM after Filter button click", () => {
		cy.mount(
			<FilterBar>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
				<FilterBarItem label="Age" filterKey="age"><Input></Input></FilterBarItem>
				<FilterBarItem label="City" filterKey="city"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		openDialog();

		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.then($el => {
				const dialog = $el[0] as any;
				dialog._itemOrder = ["city", "age", "name"];
				dialog._handleFilter();
			});

		cy.get("[ui5-filterbar-item]").then($items => {
			const keys = [...$items].map(el => el.getAttribute("filter-key"));
			expect(keys).to.deep.equal(["city", "age", "name"]);
		});
	});

	it("should contain original FilterBar items (not clones) in filters-dialog-save selectedFilters", () => {
		cy.mount(
			<FilterBar onFiltersDialogSave={cy.stub().as("saveEvent")}>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
				<FilterBarItem label="Age" filterKey="age"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		openDialog();

		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.then($el => {
				($el[0] as any)._handleOK();
			});

		// selectedFilters must reference the actual FilterBar children, not dialog clones
		cy.get("@saveEvent")
			.its("firstCall.args.0.detail.selectedFilters")
			.then((selectedFilters: FilterBarItem[]) => {
				expect(selectedFilters).to.have.length(2);
				cy.get("[ui5-filterbar-item]").then($originals => {
					const originals = [...$originals];
					selectedFilters.forEach(f => {
						expect(originals).to.include(f);
					});
				});
			});
	});

	it("should append a dialog-removed item to the end of FilterBar DOM on save", () => {
		cy.mount(
			<FilterBar>
				<FilterBarItem label="Name" filterKey="name"><Input></Input></FilterBarItem>
				<FilterBarItem label="Age" filterKey="age"><Input></Input></FilterBarItem>
				<FilterBarItem label="City" filterKey="city"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		openDialog();

		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.then($el => {
				const dialog = $el[0] as any;
				const age = dialog.items.find((i: any) => i.filterKey === "age");
				dialog._handleRemove(age);
				dialog._handleOK();
			});

		// "age" was removed in the dialog — it should end up last in the FilterBar DOM
		cy.get("[ui5-filterbar-item]").then($items => {
			const keys = [...$items].map(el => el.getAttribute("filter-key"));
			expect(keys[keys.length - 1]).to.equal("age");
		});
	});
});

describe("FilterBar - considerGroupName effective view", () => {
	const openDialog = () => {
		cy.get("[ui5-filterbar]")
			.shadow()
			.find(".ui5-filterbar-buttons .ui5-filterbar-filters-button")
			.realClick();
		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.should("have.prop", "open", true);
	};

	it("should render the list view when reopened with considerGroupName=false, without rewriting viewMode", () => {
		cy.mount(
			<FilterBar considerGroupName={true}>
				<FilterBarItem label="Name" filterKey="name" groupName="Basic"><Input></Input></FilterBarItem>
			</FilterBar>
		);

		openDialog();

		// Switch to groups view
		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.then($el => {
				($el[0] as any)._handleTabSelect({ detail: { tabIndex: 1 } });
			});

		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.should("have.prop", "viewMode", "groups");

		// Close dialog
		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.shadow()
			.find(".ui5-adapt-filters-footer [ui5-button]")
			.eq(2)
			.realClick();

		// Disable groups via considerGroupName=false
		cy.get("[ui5-filterbar]").invoke("prop", "considerGroupName", false);

		// Reopen — the list view is rendered; the public viewMode is left as the user set it
		openDialog();

		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.should("have.prop", "_effectiveViewMode", "list")
			.and("have.prop", "viewMode", "groups");

		cy.get("[ui5-filterbar]")
			.shadow()
			.find("[ui5-adapt-filters-dialog]")
			.shadow()
			.find(".ui5-adapt-filter-item:not(.ui5-adapt-filter-item-grouped)")
			.should("have.length", 1);
	});
});
