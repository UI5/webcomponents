/* eslint-disable cypress/no-unnecessary-waiting */
/* eslint-disable newline-per-chained-call */
import Table from "../../src/Table.js";
import "../../src/TableHeaderCell.js";
import TableCell from "../../src/TableCell.js";
import "../../src/Menu.js";
import "../../src/MenuItem.js";
import add from "@ui5/webcomponents-icons/dist/add.js";
import edit from "@ui5/webcomponents-icons/dist/edit.js";
import share from "@ui5/webcomponents-icons/dist/share.js";
import deleteIcon from "@ui5/webcomponents-icons/dist/delete.js";
import "@ui5/webcomponents-icons/dist/overflow.js";
import "@ui5/webcomponents-icons/dist/navigation-right-arrow.js";
import TableHeaderRow from "../../src/TableHeaderRow.js";
import TableRowAction from "../../src/TableRowAction.js";
import TableRowActionNavigation from "../../src/TableRowActionNavigation.js";
import TableRow from "../../src/TableRow.js";
import type { JSX } from "@ui5/webcomponents-base/jsx-runtime";

describe("TableRowActions", () => {
	function mountTable(rowActionCount = 0, content: () => JSX.Element) {
		cy.mount(
			<Table rowActionCount={rowActionCount}>
				<TableHeaderRow slot="headerRow"></TableHeaderRow>
				{content()}
			</Table>
		);

		cy.get("[ui5-table]").as("table").children("ui5-table-row").as("rows");
		cy.get("@table").children("ui5-table-header-row").first().as("headerRow");
		cy.get("@table").shadow().find("#table").as("innerTable");
		cy.get("@rows").then($rows => {
			$rows.each((index: number) => {
				cy.get("@rows").eq(index).as(`row${index + 1}`);
			});
		});
		cy.get("@table").then($table => {
			$table[0].addEventListener("row-action-click", cy.stub().as("rowActionClick"));
		});
		cy.get("@innerTable").should("have.attr", "aria-colcount", "1");
	}

	function checkTemplateColumn(expectedWidth: string) {
		cy.get("@innerTable").should($table => {
			const gridTemplateColumns = getComputedStyle($table[0]).gridTemplateColumns;
			console.log(gridTemplateColumns, expectedWidth, gridTemplateColumns.startsWith(expectedWidth));
			// eslint-disable-next-line no-unused-expressions
			expect(gridTemplateColumns.startsWith(expectedWidth)).to.be.true;
		});
	}

	describe("Rendering", () => {
		it("keeps disabled actions visible and non-interactive inline and in overflow", () => {
			mountTable(2, () => <TableRow interactive>
				<TableRowAction slot="actions" id="disabledAction" icon={edit} text="Edit" disabled></TableRowAction>
				<TableRowAction slot="actions" icon={add} text="Add"></TableRowAction>
			</TableRow>);

			cy.get("#disabledAction").invoke("on", "click", cy.stub().as("actionClick"));
			cy.get("@table").invoke("on", "row-click", cy.stub().as("rowClick"));
			cy.get("#disabledAction").shadow().find("[ui5-button]").as("actionButton")
				.should("be.visible").and("have.attr", "disabled");
			cy.get("@actionButton").shadow().find("button").should("be.disabled");
			cy.get("#disabledAction").then($action => {
				const width = $action[0].getBoundingClientRect().width;
				cy.get("@actionButton").realClick();
				cy.get("@actionButton").trigger("keydown", { key: "Enter", force: true });
				cy.get("@actionButton").trigger("keyup", { key: "Enter", force: true });
				cy.get("@actionButton").trigger("keydown", { key: " ", force: true });
				cy.get("@actionButton").trigger("keyup", { key: " ", force: true });
				cy.get("@actionClick").should("not.have.been.called");
				cy.get("@rowActionClick").should("not.have.been.called");
				cy.get("@rowClick").should("not.have.been.called");
				cy.wrap(width).as("actionWidth");
			});

			cy.get("@table").invoke("prop", "rowActionCount", 1);
			cy.get("@row1").shadow().find("#overflow").as("overflowButton").realClick();
			cy.get("[ui5-menu-item]").should("have.length", 2);
			cy.get('[ui5-menu-item][text="Edit"]').as("disabledItem")
				.should("be.visible").and("have.attr", "disabled");
			cy.get("@disabledItem").ui5MenuItemClick();
			cy.get("@disabledItem").then($item => $item[0].focus());
			cy.get("@disabledItem").should("be.focused").realPress("Enter");
			cy.get("@actionClick").should("not.have.been.called");
			cy.get("@rowActionClick").should("not.have.been.called");
			cy.get("[ui5-menu]").should("have.prop", "open", true);
			cy.realPress("Escape");
			cy.get("[ui5-menu]").should("not.have.attr", "open");

			cy.get("#disabledAction").invoke("prop", "disabled", false);
			cy.get("@overflowButton").realClick();
			cy.get('[ui5-menu-item][text="Edit"]').should("not.have.attr", "disabled");
			cy.get('[ui5-menu-item][text="Edit"]').ui5MenuItemClick();
			cy.get("@actionClick").should("have.been.calledOnce");
			cy.get("@rowActionClick").should("have.been.calledOnce");
			cy.get("[ui5-menu]").should("not.have.attr", "open");
			cy.get("[ui5-menu]").invoke("remove");

			cy.get("@table").invoke("prop", "rowActionCount", 2);
			cy.get("@actionButton").should("not.have.attr", "disabled");
			cy.get("@actionWidth").then(width => {
				cy.get("#disabledAction").should($action => {
					expect($action[0].getBoundingClientRect().width).to.equal(width);
				});
			});
			cy.get("@actionButton").realClick();
			cy.get("@actionClick").should("have.been.calledTwice");
			cy.get("@rowActionClick").should("have.been.calledTwice");
		});

		it("reserves the action column and forwards row action clicks", () => {
			mountTable(1, () => <>
				<TableRow id="addRow">
					<TableRowAction slot="actions" id="addAction" icon={add} text="Add"></TableRowAction>
				</TableRow>
				<TableRow>
					<TableRowAction slot="actions" icon={add} text="Add" invisible={true}></TableRowAction>
				</TableRow>
				<TableRow>
					<TableRowActionNavigation slot="actions" interactive={true}></TableRowActionNavigation>
				</TableRow>
				<TableRow id="navigationRow">
					<TableRowActionNavigation slot="actions" id="navigationAction" interactive={true}></TableRowActionNavigation>
				</TableRow>
			</>
			);

			cy.get("@headerRow").shadow().find("#actions-cell").should("exist");
			checkTemplateColumn(`${8 + 36 + 8}px`);

			cy.get("#addAction").realClick();
			cy.get("@rowActionClick").invoke("getCall", 0).its("args.0.detail.row.id").should("equal", "addRow");
			cy.get("@rowActionClick").invoke("getCall", 0).its("args.0.detail.action.id").should("equal", "addAction");
			cy.get("#navigationAction").realClick();
			cy.get("@rowActionClick").invoke("getCall", 1).its("args.0.detail.row.id").should("equal", "navigationRow");
			cy.get("@rowActionClick").invoke("getCall", 1).its("args.0.detail.action.id").should("equal", "navigationAction");

			cy.get("@table").invoke("attr", "row-action-count", "0");
			cy.get("@headerRow").shadow().find("#actions-cell").should("not.exist");
			cy.get("@row1").shadow().find("#actions-cell").should("not.exist");
		});

		it.skip("tests multiple row actions - all visible", () => {
			mountTable(2, () => <>
				<TableRow>
					<TableRowActionNavigation slot="actions" interactive={true}></TableRowActionNavigation>
					<TableRowAction slot="actions" id="addAction" icon={add} text="Add"></TableRowAction>
					<TableRowAction slot="actions" id="editAction" icon={edit} text="Edit"></TableRowAction>
					<TableRowAction slot="actions" icon={deleteIcon} text="Delete"></TableRowAction>
				</TableRow>
			</>
			);

			cy.get("@table").then($table => {
				$table[0].addEventListener("row-click", cy.stub().as("rowClick"));
			});

			cy.get("@headerRow").shadow().find("#actions-cell").should("exist");
			checkTemplateColumn(`${8 + 36 + 4 + 36 + 8}px`);
			cy.get("@row1").shadow().find("#actions-cell").children().as("actions");
			cy.get("@actions").should("have.length", 2);
			cy.get("@actions").eq(0).as("overflowButton");
			cy.get("@overflowButton").should("have.attr", "ui5-button");
			cy.get("@overflowButton").and("have.attr", "icon", "overflow");
			cy.get("@overflowButton").and("have.attr", "tooltip", "More actions");
			cy.get("@overflowButton").shadow().find("button").should("have.attr", "title", "More actions");
			cy.get("@actions").eq(1).should("have.attr", "name", "actions-1");

			cy.get("@overflowButton").realClick();
			cy.wait(200);
			cy.get("ui5-menu").should("exist");
			cy.get("[ui5-menu-item]").as("menuItems").should("have.length", 3);
			cy.get("@menuItems").eq(0).should("have.attr", "text", "Add").and("have.attr", "icon", "add");
			cy.get("@menuItems").eq(1).should("have.attr", "text", "Edit").and("have.attr", "icon", "edit");
			cy.get("@menuItems").eq(2).should("have.attr", "text", "Delete").and("have.attr", "icon", "delete");

			cy.get("#addAction").invoke("on", "click", cy.stub().as("addActionClick"));
			cy.get("@menuItems").eq(0).ui5MenuItemClick();
			cy.get("@addActionClick").should("have.been.calledOnce");
			cy.get("@rowActionClick").invoke("getCall", 0).its("args.0.detail.action.id").should("equal", "addAction");
			cy.get("ui5-menu").invoke("get", 0).its("open").should("be.false");

			cy.get("@overflowButton").realClick();
			cy.wait(200);
			cy.get("ui5-menu").should("have.length", 1);
			cy.get("[ui5-menu-item]").as("menuItems").should("have.length", 3);
			cy.get("@menuItems").eq(1).ui5MenuItemClick();
			cy.get("@rowActionClick").invoke("getCall", 1).its("args.0.detail.action.id").should("equal", "editAction");

			cy.get("@table").invoke("attr", "row-action-count", "3");
			checkTemplateColumn(`${8 + 36 + 4 + 36 + 4 + 36 + 8}px`);
			cy.get("@actions").should("have.length", 3);
			cy.get("@actions").eq(0).should("have.attr", "name", "actions-2");
			cy.get("@actions").eq(1).as("overflowButton").should("have.attr", "icon", "overflow");
			cy.get("@actions").eq(2).should("have.attr", "name", "actions-1");
			cy.get("@overflowButton").realClick();
			cy.wait(200);
			cy.get("[ui5-menu-item]").as("menuItems").should("have.length", 2);
			cy.get("@menuItems").eq(0).should("have.attr", "text", "Edit").and("have.attr", "icon", "edit");
			cy.get("@menuItems").eq(1).should("have.attr", "text", "Delete").and("have.attr", "icon", "delete");
			cy.get("@menuItems").eq(0).ui5MenuItemClick();
			cy.get("@rowActionClick").invoke("getCall", 2).its("args.0.detail.action.id").should("equal", "editAction");

			cy.get("@table").invoke("attr", "row-action-count", "4");
			checkTemplateColumn(`${8 + 36 + 4 + 36 + 4 + 36 + 4 + 36 + 8}px`);
			cy.get("@actions").should("have.length", 4);
			cy.get("@actions").eq(0).should("have.attr", "name", "actions-2");
			cy.get("@actions").eq(1).should("have.attr", "name", "actions-3");
			cy.get("@actions").eq(2).should("have.attr", "name", "actions-4");
			cy.get("@actions").eq(3).should("have.attr", "name", "actions-1");

			cy.get("@table").invoke("attr", "row-action-count", "5");
			checkTemplateColumn(`${8 + 36 + 4 + 36 + 4 + 36 + 4 + 36 + 4 + 36 + 8}px`);
			cy.get("@actions").should("have.length", 4);
			cy.get("@row1").find("[slot=actions-4],[slot=actions-1]").then($lastActions => {
				const lastAction = $lastActions[0];
				const penultimateAction = $lastActions[1];
				const distanceBetweenLastActions = lastAction.getBoundingClientRect().left - penultimateAction.getBoundingClientRect().right;
				return distanceBetweenLastActions > lastAction.clientWidth;
			}).should("be.true");

			cy.get("@table").invoke("attr", "row-action-count", "1");
			checkTemplateColumn(`${8 + 36 + 8}px`);
			cy.get("@actions").should("have.length", 1);
			cy.get("@actions").eq(0).should("have.attr", "icon", "overflow");

			cy.get("@rowClick").should("have.callCount", 0);
		});

		it("tests that invisible actions occupy space for alignment", () => {
			mountTable(3, () => <>
				<TableRow>
					<TableRowAction slot="actions" icon={add} text="Add"></TableRowAction>
					<TableRowAction slot="actions" icon={edit} text="Edit" invisible={true}></TableRowAction>
					<TableRowAction slot="actions" icon={deleteIcon} text="Delete"></TableRowAction>
				</TableRow>
			</>
			);

			cy.get("@row1").find("ui5-table-row-action").then($actions => {
				const firstAction = $actions[0];
				const lastAction = $actions[2];
				const distanceBetweenActions = lastAction.getBoundingClientRect().left - firstAction.getBoundingClientRect().right;
				return distanceBetweenActions > lastAction.clientWidth;
			}).should("be.true");
		});

		it("tests that avoiding overflow is more important than aligment", () => {
			mountTable(3, () => <>
				<TableRow>
					<TableRowAction slot="actions" icon={add} text="Add" invisible={true}></TableRowAction>
					<TableRowAction slot="actions" icon={edit} text="Edit"></TableRowAction>
					<TableRowAction slot="actions" icon={deleteIcon} text="Delete"></TableRowAction>
					<TableRowAction slot="actions" icon={share} text="Share" invisible={true}></TableRowAction>
				</TableRow>
			</>
			);

			cy.get("@row1").shadow().find("#actions-cell").children().as("actions");
			cy.get("@actions").should("have.length", 2);
			cy.get("@actions").eq(0).should("have.attr", "name", "actions-2");
			cy.get("@actions").eq(1).should("have.attr", "name", "actions-3");
		});

		it("tests that the aligment of navigation is more important than avoiding overflow", () => {
			mountTable(3, () => <>
				<TableRow>
					<TableRowActionNavigation slot="actions" invisible={true} interactive={true}></TableRowActionNavigation>
					<TableRowAction slot="actions" icon={add} text="Add"></TableRowAction>
					<TableRowAction slot="actions" icon={edit} text="Edit"></TableRowAction>
					<TableRowAction slot="actions" icon={deleteIcon} text="Delete"></TableRowAction>
				</TableRow>
			</>
			);

			cy.get("@row1").shadow().find("#actions-cell").children().as("actions");
			cy.get("@actions").should("have.length", 3);
			cy.get("@actions").eq(0).should("have.attr", "name", "actions-2");
			cy.get("@actions").eq(1).as("overflowButton").should("have.attr", "icon", "overflow");
			cy.get("@actions").eq(2).should("have.attr", "name", "actions-1");

			cy.get("@overflowButton").realClick();
			cy.wait(200);
			cy.get("ui5-menu").should("have.length", 1);
			cy.get("[ui5-menu-item]").as("menuItems").should("have.length", 2);
			cy.get("@menuItems").eq(0).should("have.attr", "text", "Edit").and("have.attr", "icon", "edit");
			cy.get("@menuItems").eq(1).should("have.attr", "text", "Delete").and("have.attr", "icon", "delete");
			cy.get("@menuItems").eq(0).ui5MenuItemPress("Enter");
			cy.get("@rowActionClick").invoke("getCall", 0).its("args.0.detail.action.icon").should("equal", "edit");
		});
	});

	describe("Accessibility text", () => {
		function checkAccText(expected: string) {
			cy.get("@row1").shadow().find("#actions-cell").should("have.attr", "data-ui5-acc-text", expected);
		}

		it("announces all available actions including the ones in the overflow menu", () => {
			mountTable(2, () => <TableRow>
				<TableRowAction slot="actions" icon={add} text="Add"></TableRowAction>
				<TableRowAction slot="actions" icon={edit} text="Edit"></TableRowAction>
				<TableRowAction slot="actions" icon={deleteIcon} text="Delete"></TableRowAction>
				<TableRowAction slot="actions" icon={share} text="Share" invisible></TableRowAction>
				<TableRowAction slot="actions" icon={share} text="Share" disabled></TableRowAction>
			</TableRow>);

			checkAccText("3 actions available");
			cy.get("@table").invoke("prop", "rowActionCount", 1);
			checkAccText("3 actions available");
			cy.get("@table").invoke("prop", "rowActionCount", 5);
			checkAccText("3 actions available");
		});

		it("announces a single available action", () => {
			mountTable(1, () => <TableRow>
				<TableRowAction slot="actions" icon={add} text="Add"></TableRowAction>
				<TableRowAction slot="actions" icon={edit} text="Edit" invisible></TableRowAction>
			</TableRow>);

			checkAccText("1 action available");
		});

		it("announces that no actions are available when all are invisible or disabled", () => {
			mountTable(2, () => <TableRow>
				<TableRowAction slot="actions" icon={add} text="Add" invisible></TableRowAction>
				<TableRowAction slot="actions" icon={edit} text="Edit" disabled></TableRowAction>
			</TableRow>);

			checkAccText("No actions available");
			cy.get("@row1").children("[ui5-table-row-action]").eq(1).invoke("prop", "disabled", false);
			checkAccText("1 action available");
		});
	});

	describe("Keyboard Handling", () => {
		it("Alt+Enter triggers navigation action from row", () => {
			mountTable(1, () => <>
				<TableRow id="navRow">
					<TableRowActionNavigation slot="actions" id="navAction" interactive={true}></TableRowActionNavigation>
				</TableRow>
				<TableRow id="noNavRow">
					<TableRowAction slot="actions" icon={add} text="Add"></TableRowAction>
				</TableRow>
			</>
			);

			cy.get("@table").then($table => {
				$table[0].addEventListener("row-click", cy.stub().as("rowClick"));
			});

			// Focus the row with navigation action and press Alt+Enter
			cy.get("@row1").focus();
			cy.get("@row1").realPress(["Alt", "Enter"]);
			cy.get("@rowActionClick").should("have.been.calledOnce");
			cy.get("@rowActionClick").invoke("getCall", 0).its("args.0.detail.row.id").should("equal", "navRow");
			cy.get("@rowActionClick").invoke("getCall", 0).its("args.0.detail.action.id").should("equal", "navAction");
			cy.get("@rowClick").should("not.have.been.called");

			// Focus the row without navigation action and press Alt+Enter - should not fire
			cy.get("@row2").focus();
			cy.get("@row2").realPress(["Alt", "Enter"]);
			cy.get("@rowActionClick").should("have.been.calledOnce"); // still only once
			cy.get("@rowClick").should("not.have.been.called");
		});

		it("Alt+Enter triggers navigation action from cell", () => {
			mountTable(1, () => <>
				<TableRow id="navRow">
					<TableCell id="navRowCell">Cell</TableCell>
					<TableRowActionNavigation slot="actions" id="navAction" interactive={true}></TableRowActionNavigation>
				</TableRow>
				<TableRow id="noNavRow">
					<TableCell id="noNavRowCell">Cell</TableCell>
					<TableRowAction slot="actions" icon={add} text="Add"></TableRowAction>
				</TableRow>
			</>
			);

			cy.get("@table").then($table => {
				$table[0].addEventListener("row-click", cy.stub().as("rowClick"));
			});

			// Focus a cell in the row with navigation action and press Alt+Enter
			cy.get("#navRowCell").realClick();
			// Reset the stub after the click event from realClick()
			cy.get("@rowClick").then(stub => {
				(stub as sinon.SinonStub).resetHistory();
			});
			cy.get("#navRowCell").realPress(["Alt", "Enter"]);
			cy.get("@rowActionClick").should("have.been.calledOnce");
			cy.get("@rowActionClick").invoke("getCall", 0).its("args.0.detail.row.id").should("equal", "navRow");
			cy.get("@rowActionClick").invoke("getCall", 0).its("args.0.detail.action.id").should("equal", "navAction");
			cy.get("@rowClick").should("not.have.been.called");

			// Focus a cell in the row without navigation action and press Alt+Enter - should not fire
			cy.get("#noNavRowCell").realClick();
			// Reset the stub after the click event from realClick()
			cy.get("@rowClick").then(stub => {
				(stub as sinon.SinonStub).resetHistory();
			});
			cy.get("#noNavRowCell").realPress(["Alt", "Enter"]);
			cy.get("@rowActionClick").should("have.been.calledOnce"); // still only once
			cy.get("@rowClick").should("not.have.been.called");
		});

		it("Alt+Enter does not trigger navigation action from control inside cell", () => {
			mountTable(1, () => <>
				<TableRow id="navRow">
					<TableCell><input id="cellInput" /></TableCell>
					<TableRowActionNavigation slot="actions" id="navAction" interactive={true}></TableRowActionNavigation>
				</TableRow>
			</>
			);

			// Focus the input inside the cell and press Alt+Enter - should not fire
			cy.get("#cellInput").focus();
			cy.get("#cellInput").realPress(["Alt", "Enter"]);
			cy.get("@rowActionClick").should("not.have.been.called");
		});

		it("Alt+Enter does not trigger invisible navigation action", () => {
			mountTable(1, () => <>
				<TableRow id="invisibleNavRow">
					<TableRowActionNavigation slot="actions" id="invisibleNavAction" interactive={true} invisible={true}></TableRowActionNavigation>
				</TableRow>
			</>
			);

			cy.get("@row1").focus();
			cy.get("@row1").realPress(["Alt", "Enter"]);
			cy.get("@rowActionClick").should("not.have.been.called");
		});
	});

	describe("Action components", () => {
		beforeEach(() => {
			cy.mount(
				<Table rowActionCount={1}>
					<TableHeaderRow slot="headerRow"></TableHeaderRow>
					<>
						<TableRow id="addRow">
							<TableRowAction slot="actions" id="addAction" icon={add} text="Add"></TableRowAction>
						</TableRow>
						<TableRow>
							<TableRowAction slot="actions" icon={add} text="Add" invisible={true}></TableRowAction>
						</TableRow>
						<TableRow>
							<TableRowActionNavigation slot="actions" interactive={true}></TableRowActionNavigation>
						</TableRow>
						<TableRow id="navigationRow">
							<TableRowActionNavigation slot="actions" id="navigationAction" interactive={true}></TableRowActionNavigation>
						</TableRow>
					</>
				</Table>
			);
		});

		it("renders the action icon and fires click", () => {
			cy.get("#addAction").shadow().find("ui5-button").should("exist");
			cy.get("#addAction").should("have.attr", "icon", "add");
			cy.get("#addAction").invoke("on", "click", cy.stub().as("addActionClick"));
			cy.get("#addAction").realClick();
			cy.get("@addActionClick").should("have.been.calledOnce");
		});

		it("keeps invisible actions rendered for alignment", () => {
			cy.get("[ui5-table-row-action][invisible]").should("have.css", "display", "block");
		});

		it("renders navigation buttons and fires click", () => {
			cy.get("[ui5-table-row-action-navigation]").each($action => {
				cy.wrap($action).shadow().find("ui5-button").should("have.attr", "icon", "navigation-right-arrow");
			});
			cy.get("#navigationAction").invoke("on", "click", cy.stub().as("navigationActionClick"));
			cy.get("#navigationAction").realClick();
			cy.get("@navigationActionClick").should("have.been.calledOnce");
		});
	});
});
