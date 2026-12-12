import Table from "../../src/Table.js";
import TableHeaderRow from "../../src/TableHeaderRow.js";
import TableCell from "../../src/TableCell.js";
import TableRow from "../../src/TableRow.js";
import TableSelectionMulti from "../../src/TableSelectionMulti.js";
import TableSelectionSingle from "../../src/TableSelectionSingle.js";
import TableHeaderCell from "../../src/TableHeaderCell.js";
import Label from "../../src/Label.js";
import Input from "../../src/Input.js";
import TableRowStatus from "../../src/TableRowStatus.js";
import TableHeaderRowStatus from "../../src/TableHeaderRowStatus.js";
import TableGroupRow from "../../src/TableGroupRow.js";

const TRANSPARENT = "rgba(0, 0, 0, 0)";

describe("Table - Row header", () => {
	function mountTable({
		dir = "ltr",
		selection,
		status = false,
	}: {
		dir?: "ltr" | "rtl",
		selection?: "Single" | "Multiple",
		status?: boolean,
	} = {}) {
		cy.mount(
			<Table id="row-header-table" style="width: 460px; height: 180px;" overflowMode="Scroll" dir={dir} alternateRowColors>
				{selection === "Single" && <TableSelectionSingle slot="features" />}
				{selection === "Multiple" && <TableSelectionMulti slot="features" />}
				<TableHeaderRow slot="headerRow" sticky>
					{status && <TableHeaderRowStatus slot="status" design="Extended" />}
					{["Product", "Supplier", "Dimensions", "Price"].map((name, index) =>
						<TableHeaderCell id={`rh-header-${index}`} rowHeader={index === 0} width={index === 0 ? "160px" : "220px"}>
							{name}
						</TableHeaderCell>
					)}
				</TableHeaderRow>
				{[0, 1, 2, 3].map(rowIndex =>
					<TableRow id={`rh-row-${rowIndex}`} rowKey={`${rowIndex}`} interactive>
						{status && <TableRowStatus slot="status" value="Positive" text="Available" />}
						{["Notebook", "Supplier", "30 x 18 x 3 cm", "956 EUR"].map((text, cellIndex) =>
							<TableCell id={`rh-cell-${rowIndex}-${cellIndex}`} rowHeader={cellIndex === 0}>{text} {rowIndex}</TableCell>
						)}
					</TableRow>
				)}
			</Table>
		);
	}

	it("updates explicitly marked row headers without syncing body cells from the header", () => {
		mountTable();

		cy.get("#rh-header-0").should("have.attr", "role", "columnheader");
		cy.get("#rh-cell-0-0").should("have.attr", "role", "rowheader")
			.and("have.attr", "aria-colindex", "1").and("have.css", "position", "sticky");

		cy.get("#rh-header-0").invoke("prop", "rowHeader", false);
		cy.get("#rh-cell-0-0").should("have.attr", "role", "rowheader").and("have.css", "position", "sticky");
		cy.get("#rh-cell-0-0").invoke("prop", "rowHeader", false);
		cy.get("#rh-cell-0-0").should("have.attr", "role", "gridcell").and("have.css", "position", "static");
		cy.get("#rh-cell-0-0").invoke("prop", "rowHeader", true)
			.should("have.attr", "role", "rowheader").and("have.css", "position", "sticky");
	});

	it("ignores rowHeader on columns other than the first", () => {
		mountTable();
		cy.get("#rh-header-1").invoke("prop", "rowHeader", true)
			.should("have.attr", "role", "columnheader").and("have.css", "position", "static");
		cy.get("#rh-cell-0-1").invoke("prop", "rowHeader", true)
			.should("have.attr", "role", "gridcell").and("have.attr", "aria-colindex", "2")
			.and("have.css", "position", "static");
		cy.get("#rh-cell-0-0").invoke("prop", "rowHeader", false);
		cy.get("#rh-cell-0-1").should("have.attr", "role", "gridcell").and("have.css", "position", "static");
		cy.get("#rh-cell-0-2").should("have.attr", "aria-colindex", "3");
	});

	it("keeps row header semantics but disables stickiness in Popin mode", () => {
		mountTable();
		cy.get("#rh-cell-0-0").should("have.css", "position", "sticky");
		cy.get("#row-header-table").invoke("prop", "overflowMode", "Popin");
		cy.get("#rh-header-0").should("have.css", "position", "static");
		cy.get("#rh-cell-0-0").should("have.attr", "role", "rowheader").and("have.css", "position", "static")
			.and("have.css", "border-inline-end-width", "0px").and("have.css", "z-index", "auto");
		cy.get("#row-header-table").invoke("prop", "overflowMode", "Scroll");
		const borderWidth = CSS.supports("container-type", "scroll-state") ? "0px" : "1px";
		cy.get("#rh-cell-0-0").should("have.attr", "aria-colindex", "1").and("have.css", "position", "sticky")
			.and("have.css", "border-inline-end-width", borderWidth).and("have.css", "z-index", "1");
	});

	it("supports explicitly marked row headers in newly added rows", () => {
		mountTable();
		cy.get("#row-header-table").then($table => {
			const row = new TableRow();
			row.id = "rh-added-row";
			for (let index = 0; index < 4; index++) {
				const cell = new TableCell();
				cell.rowHeader = index === 0;
				cell.textContent = `Added cell ${index}`;
				row.appendChild(cell);
			}
			$table[0].appendChild(row);
		});
		cy.get("#rh-added-row").find("[ui5-table-cell]").first()
			.should("have.attr", "role", "rowheader").and("have.css", "position", "sticky");
	});

	for (const configuration of [
		{ dir: "ltr" },
		{ dir: "rtl" },
		{ dir: "ltr", selection: "Single", status: true },
		{ dir: "rtl", selection: "Multiple", status: true },
	] as const) {
		it(`pins the row header in ${configuration.dir} with ${"selection" in configuration ? configuration.selection : "no"} selection`, () => {
			mountTable(configuration);
			cy.get<Table>("#row-header-table").then($table => {
				const table = $table[0];
				const header = table.headerRow[0];
				const cell = table.rows[0].cells[0];
				const initialHeader = header.cells[0].getBoundingClientRect();
				const initialCell = cell.getBoundingClientRect();
				const initialOtherCell = table.rows[0].cells[1].getBoundingClientRect();
				const delta = configuration.dir === "rtl" ? -180 : 180;
				cy.wrap(table._tableElement).scrollTo(delta, 0);
				cy.get("#rh-cell-0-0").should(() => {
					const rect = cell.getBoundingClientRect();
					expect(rect.left).to.be.closeTo(initialCell.left, 1);
					expect(header.cells[0].getBoundingClientRect().left).to.be.closeTo(initialHeader.left, 1);
					expect(table.rows[0].cells[1].getBoundingClientRect().left).to.be.closeTo(initialOtherCell.left - delta, 1);
					const precedingCell = table.rows[0]._selectionCell ?? table.rows[0]._statusCell;
					const boundary = precedingCell?.getBoundingClientRect() ?? table._tableElement.getBoundingClientRect();
					if (configuration.dir === "rtl") {
						expect(rect.right).to.be.closeTo(precedingCell ? boundary.left : boundary.right, 1);
					} else {
						expect(rect.left).to.be.closeTo(precedingCell ? boundary.right : boundary.left, 1);
					}
					for (const row of [header, ...table.rows]) {
						const style = getComputedStyle(row.cells[0]);
						expect(style.backgroundColor).to.equal(getComputedStyle(row).backgroundColor);
						expect(style.backgroundColor).to.not.equal(TRANSPARENT);
						expect(style.borderInlineEndWidth).to.equal("1px");
						expect(style.borderInlineEndStyle).to.equal("solid");
					}
				});
			});
		});
	}

	it("updates sticky offsets when density, selector content and selection behavior change", () => {
		mountTable({ selection: "Multiple", status: true });
		cy.get("#row-header-table").shadow().find("#table").scrollTo(180, 0);

		function checkOffset(hasSelector = true) {
			cy.get<Table>("#row-header-table").should($table => {
				const table = $table[0];
				for (const row of [table.headerRow[0], ...table.rows]) {
					const precedingCell = hasSelector ? row._selectionCell : row._statusCell;
					expect(precedingCell).to.exist;
					expect(row.cells[0].getBoundingClientRect().left)
						.to.be.closeTo(precedingCell!.getBoundingClientRect().right, 1);
				}
			});
		}

		checkOffset();
		cy.get<Table>("#row-header-table").then($table => {
			const cozyWidth = $table[0].rows[0]._selectionCell!.getBoundingClientRect().width;
			cy.wrap($table).invoke("attr", "data-ui5-compact-size", "");
			cy.wrap($table).should($compactTable => {
				expect($compactTable[0].rows[0]._selectionCell!.getBoundingClientRect().width).to.be.lessThan(cozyWidth);
			});
		});
		checkOffset();
		cy.get("[ui5-table-selection-multi]").invoke("prop", "headerSelector", "ClearAll");
		checkOffset();
		cy.get("#row-header-table").invoke("removeAttr", "data-ui5-compact-size");
		checkOffset();
		cy.get("[ui5-table-selection-multi]").invoke("prop", "behavior", "RowOnly");
		checkOffset(false);
		cy.get("[ui5-table-selection-multi]").invoke("prop", "behavior", "RowSelector");
		checkOffset();
	});

	for (const dir of ["ltr", "rtl"] as const) {
		it(`shows the row header divider based on scroll-state support in ${dir}`, () => {
			mountTable({ dir, selection: "Multiple", status: true });
			const unscrolledBorderWidth = CSS.supports("container-type", "scroll-state") ? "0px" : "1px";
			cy.get("#rh-header-0, #rh-cell-0-0").each($cell => {
				cy.wrap($cell).should("have.css", "border-inline-end-width", unscrolledBorderWidth);
			});
			cy.get("#row-header-table").shadow().find("#table").scrollTo(dir === "rtl" ? -100 : 100, 0);
			cy.get("#rh-header-0, #rh-cell-0-0").each($cell => {
				cy.wrap($cell).should("have.css", "border-inline-end-width", "1px");
			});
			cy.get("#row-header-table").shadow().find("#table").scrollTo(0, 0);
			cy.get("#rh-header-0, #rh-cell-0-0").each($cell => {
				cy.wrap($cell).should("have.css", "border-inline-end-width", unscrolledBorderWidth);
			});
			cy.get("#row-header-table").invoke("css", "width", "1200px");
			cy.get("#rh-header-0, #rh-cell-0-0").each($cell => {
				cy.wrap($cell).should("have.css", "border-inline-end-width", unscrolledBorderWidth);
			});
		});

		it(`disables row header stickiness below 600px and restores it at 600px in ${dir}`, () => {
			cy.viewport(600, 800);
			mountTable({ dir, selection: "Multiple", status: true });
			cy.get("#rh-header-0, #rh-cell-0-0").should("have.css", "position", "sticky");

			cy.viewport(599, 800);
			cy.get("#rh-header-0, #rh-cell-0-0").should("have.css", "position", "static")
				.and("have.css", "border-inline-end-width", "0px")
				.and("have.css", "inset-inline-start", "auto");
			cy.get("#rh-cell-0-0").should("have.attr", "role", "rowheader");
			cy.get<Table>("#row-header-table").then($table => {
				const table = $table[0];
				const rows = [table.headerRow[0], table.rows[0]];
				const initialPositions = rows.map(row => ({
					cell: row.cells[0].getBoundingClientRect().left,
					selection: row._selectionCell!.getBoundingClientRect().left,
				}));
				const delta = dir === "rtl" ? -100 : 100;
				cy.wrap(table._tableElement).scrollTo(delta, 0);
				cy.wrap($table).should(() => {
					rows.forEach((row, index) => {
						expect(row.cells[0].getBoundingClientRect().left).to.be.closeTo(initialPositions[index].cell - delta, 1);
						expect(row._selectionCell!.getBoundingClientRect().left).to.be.closeTo(initialPositions[index].selection, 1);
					});
				});
			});

			cy.viewport(600, 800);
			cy.get("#rh-header-0, #rh-cell-0-0").should("have.css", "position", "sticky");
			cy.get<Table>("#row-header-table").should($table => {
				for (const row of [$table[0].headerRow[0], $table[0].rows[0]]) {
					const cell = row.cells[0].getBoundingClientRect();
					const selection = row._selectionCell!.getBoundingClientRect();
					expect(dir === "rtl" ? cell.right : cell.left).to.be.closeTo(dir === "rtl" ? selection.left : selection.right, 1);
				}
			});
		});
	}

	it("inherits hover, selection and application-defined row backgrounds", () => {
		mountTable({ selection: "Multiple" });
		cy.get("#rh-cell-0-0").realHover();
		cy.get<Table>("#row-header-table").should($table => {
			const row = $table[0].rows[0];
			expect(getComputedStyle(row.cells[0]).backgroundColor).to.equal(getComputedStyle(row).backgroundColor);
		});
		cy.get("[ui5-table-selection-multi]").invoke("prop", "selected", "0");
		cy.get("#rh-row-0").should("have.attr", "aria-selected", "true");
		cy.get("#rh-cell-0-0").should("have.css", "clip-path", "inset(0px 0px 1px)");
		cy.get<Table>("#row-header-table").should($table => {
			const row = $table[0].rows[0];
			expect(getComputedStyle(row.cells[0]).backgroundColor).to.equal(getComputedStyle(row).backgroundColor);
		});
		cy.get("#rh-row-0").invoke("css", "background-color", "rgb(240, 230, 220)");
		cy.get("#rh-cell-0-0").should("have.css", "background-color", "rgb(240, 230, 220)");
		cy.get("body").realHover({ position: "topRight" });
	});

	it("does not scroll the focused row header and reveals the next cell during keyboard navigation", () => {
		mountTable();
		cy.get("#row-header-table").shadow().find("#table").scrollTo("right", 0).invoke("prop", "scrollLeft").as("scrollLeft");
		cy.get("#rh-cell-0-0").then($cell => {
			$cell[0].tabIndex = -1;
			$cell[0].focus({ preventScroll: true });
		}).should("be.focused");
		cy.get("@scrollLeft").then(scrollLeft => {
			expect(scrollLeft).to.be.greaterThan(0);
			cy.get("#row-header-table").shadow().find("#table").should("have.prop", "scrollLeft", scrollLeft);
		});
		cy.realPress("ArrowRight");
		cy.get("#rh-cell-0-1").should("be.focused").should($cell => {
			const rowHeader = $cell[0].previousElementSibling!.getBoundingClientRect();
			expect($cell[0].getBoundingClientRect().left).to.be.at.least(rowHeader.right - 1);
		});
	});
});

class TableSlotForwarder extends HTMLElement {
	connectedCallback() {
		if (this.shadowRoot) {
			return;
		}

		const table = new Table();
		table.id = "inner-table";

		const headerRowSlot = this.ownerDocument.createElement("slot");
		headerRowSlot.name = "headerRow";
		headerRowSlot.slot = "headerRow";

		const groupHeaderSlot = this.ownerDocument.createElement("slot");
		groupHeaderSlot.name = "groupHeaderRow";
		groupHeaderSlot.slot = "groupHeaderRow";
		table.append(groupHeaderSlot, headerRowSlot, this.ownerDocument.createElement("slot"));
		this.attachShadow({ mode: "open" }).append(table);
	}

	get table() {
		return this.shadowRoot!.querySelector("#inner-table") as Table;
	}
}

if (!customElements.get("table-slot-forwarder")) {
	customElements.define("table-slot-forwarder", TableSlotForwarder);
}

describe("Table - Rendering", () => {

	it("tests if table is rendered", () => {
		cy.mount(
			<Table id="table">
				<TableHeaderRow slot="headerRow">
					<TableHeaderCell><span>ColumnA</span></TableHeaderCell>
					<TableHeaderCell><span>ColumnB</span></TableHeaderCell>
				</TableHeaderRow>
				<TableRow>
					<TableCell><Label>Cell A</Label></TableCell>
					<TableCell><Label>Cell B</Label></TableCell>
				</TableRow>
			</Table>
		);

		cy.get("ui5-table").should("exist");
		cy.get("ui5-table-header-row").should("exist");
		cy.get("ui5-table-row").should("exist");
		cy.get("ui5-table-header-cell").should("have.length", 2);
		cy.get("ui5-table-row").should("have.attr", "aria-rowindex", "2");
		cy.get("ui5-table-header-cell").first().should("have.attr", "aria-colindex", "1");
		cy.get("ui5-table-header-cell").last().should("have.attr", "aria-colindex", "2");

		cy.get("#table").shadow().find("#table").as("innerTable");
		cy.get("@innerTable").should("have.attr", "role", "grid");
		cy.get("@innerTable").should("have.attr", "aria-colcount", "2");
		cy.get("@innerTable").should("have.attr", "aria-rowcount", "2");
	});

	it("tests if initial empty table renders without errors", () => {
		cy.window().then(window => {
			window.addEventListener("unhandledrejection", cy.stub().as("rejection"));

			const table = window.document.createElement("ui5-table");
			window.document.body.appendChild(table);

			setTimeout(() => {
				const row = window.document.createElement("ui5-table-row");
				table.appendChild(row);

				cy.get("@rejection").should("not.be.called");

				table.remove();
			}, 100);
		});

		// eslint-disable-next-line cypress/no-unnecessary-waiting
		cy.wait(500);
	});

	it("tests if table is rendered with no data slot", () => {
		cy.mount(
			<Table id="table">
				<TableHeaderRow slot="headerRow">
					<TableHeaderCell></TableHeaderCell>
				</TableHeaderRow>
				<div slot="noData" id="noData">
					<Label>No data found</Label>
				</div>
			</Table>
		);

		cy.get("#table").shadow().find('slot[name=noData]').as("noDataSlot");
		cy.get("@noDataSlot").should("exist");
		cy.get("@noDataSlot").then(($noDataSlot) => {
			const noDataElement = ($noDataSlot[0] as HTMLSlotElement).assignedElements()[0];
			cy.wrap(noDataElement).should("have.attr", "id", "noData")
		});
	});

	it("should alternate rows", () => {
		cy.mount(
			<Table id="table1" alternateRowColors={true}>
				<TableSelectionSingle id="selection" slot="features"></TableSelectionSingle>
				<TableHeaderRow id="hr" slot="headerRow">
					<TableHeaderCell>ColumnA</TableHeaderCell>
				</TableHeaderRow>
				<TableRow id="r1" rowKey="r1" interactive>
					<TableCell>R1C1</TableCell>
				</TableRow>
				<TableRow id="r2" rowKey="r2" interactive>
					<TableCell>R2C1</TableCell>
				</TableRow>
				<TableRow id="r3" rowKey="r3" interactive>
					<TableCell>R3C1</TableCell>
				</TableRow>
				<TableRow id="r4" rowKey="r4" interactive>
					<TableCell>R4C1</TableCell>
				</TableRow>
			</Table>
		);

		cy.get("#table1").then($table => {
			const rows = $table.find("[ui5-table-row]").get();
			const rowBackgrounds = rows.map(row => getComputedStyle(row).backgroundColor);
			expect(rowBackgrounds[0]).to.not.equal(rowBackgrounds[1]);
			expect(rowBackgrounds[1]).to.not.equal(rowBackgrounds[2]);
			expect(rowBackgrounds[2]).to.not.equal(rowBackgrounds[3]);
			expect(rowBackgrounds[0]).to.equal(rowBackgrounds[2]);
			expect(rowBackgrounds[1]).to.equal(rowBackgrounds[3]);
		});

		cy.get("#selection").invoke("prop", "selected", "r2"); cy.wait(50);
		cy.get("#table1").then($table => {
			const rows = $table.find("[ui5-table-row]").get();
			const rowBackgrounds = rows.map(row => getComputedStyle(row).backgroundColor);
			expect(rowBackgrounds[1]).to.not.equal(rowBackgrounds[3]);
			expect(rowBackgrounds[0]).to.equal(rowBackgrounds[2]);
		});
	});
});

describe("Table - Popin Mode", () => {
	function checkPopinState(expectedState: { poppedIn: string[], hidden: string[] }) {
		cy.get("ui5-table-header-cell").each(($cell, index) => {
			const id = $cell.attr("id") ?? "";
			const shouldBePoppedIn = expectedState.poppedIn.includes(id);
			const shouldBeHidden = expectedState.hidden.includes(id);
			const roleCondition = shouldBePoppedIn || shouldBeHidden ? "not.have.attr" : "have.attr";

			cy.wrap($cell)
				.should(roleCondition, "role", "columnheader");
			cy.get("ui5-table-header-row")
				.shadow()
				.find(`slot[name=default-${index + 1}]`)
				.should(shouldBePoppedIn || shouldBeHidden ? "not.exist" : "exist");
		});

		cy.get("ui5-table-row").each($row => {
			cy.wrap($row).find("ui5-table-cell").each(($cell, index) => {
				const id = $cell.attr("id") ?? "NOT_FOUND";
				const shouldBeHidden = expectedState.hidden.some(hiddenId => id.includes(hiddenId));
				cy.wrap($row).shadow().find(`slot[name=default-${index + 1}]`)
					.should(shouldBeHidden ? "not.exist" : "exist");
			});
		});
	}

	function mounTable(popinHidden = false) {
		cy.mount(
			<Table id="table" overflowMode="Popin">
				<TableHeaderRow slot="headerRow">
					<TableHeaderCell id="colA" minWidth="300px"><span>ColumnA</span></TableHeaderCell>
					<TableHeaderCell id="colB" minWidth="200px">Column B</TableHeaderCell>
					<TableHeaderCell id="colC" minWidth="200px">Column C</TableHeaderCell>
					<TableHeaderCell id="colD" minWidth="150px" popinText="Column ?" popinHidden={popinHidden}>Column D</TableHeaderCell>
				</TableHeaderRow>
				<TableRow>
					<TableCell id="row-1-colA"><Label>Cell A</Label></TableCell>
					<TableCell id="row-1-colB"><Label>Cell B</Label></TableCell>
					<TableCell id="row-1-colC"><Label>Cell C</Label></TableCell>
					<TableCell id="row-1-colD"><Label>Cell D</Label></TableCell>
				</TableRow>
				<TableRow>
					<TableCell id="row-2-colA"><Label>Cell A</Label></TableCell>
					<TableCell id="row-2-colB"><Label>Cell B</Label></TableCell>
					<TableCell id="row-2-colC"><Label>Cell C</Label></TableCell>
					<TableCell id="row-2-colD"><Label>Cell D</Label></TableCell>
				</TableRow>
				<TableRow>
					<TableCell id="row-3-colA"><Label>Cell A</Label></TableCell>
					<TableCell id="row-3-colB"><Label>Cell B</Label></TableCell>
					<TableCell id="row-3-colC"><Label>Cell C</Label></TableCell>
					<TableCell id="row-3-colD"><Label>Cell D</Label></TableCell>
				</TableRow>
			</Table>
		);
	}

	it("no pop-in width 'optimal' table width", () => {
		mounTable();
		cy.get("ui5-table").then($table => {
			$table.css("width", "850px");
		});

		cy.get("ui5-table")
			.should("exist")
			.should("have.attr", "overflow-mode", "Popin")
			.should("have.css", "width", "850px");
		cy.get("ui5-table-header-cell")
			.should("have.length", 4);

		checkPopinState({ poppedIn: [], hidden: [] });
	});

	it("test with one by one popping in", () => {
		mounTable();
		const testWidths = [
			{ width: 850, poppedIn: [] },
			{ width: 700, poppedIn: ["colD"] },
			{ width: 500, poppedIn: ["colD", "colC"] },
			{ width: 300, poppedIn: ["colD", "colC", "colB"] },
			{ width: 150, poppedIn: ["colD", "colC", "colB"] },
		];

		testWidths.forEach(({ width, poppedIn }) => {
			cy.get("ui5-table").then($table => {
				$table.css("width", `${width}px`);
			});

			checkPopinState({ poppedIn, hidden: [] });
		});
	});

	it("test with one by one popping out", () => {
		mounTable();
		const testWidths = [
			{ width: 150, poppedIn: ["colD", "colC", "colB"] },
			{ width: 300, poppedIn: ["colD", "colC", "colB"] },
			{ width: 500, poppedIn: ["colD", "colC"] },
			{ width: 700, poppedIn: ["colD"] },
			{ width: 850, poppedIn: [] },
		];

		testWidths.forEach(({ width, poppedIn }) => {
			cy.get("ui5-table").then($table => {
				$table.css("width", `${width}px`);
			});

			checkPopinState({ poppedIn, hidden: [] });
		});
	});

	it("test with random widths", () => {
		mounTable();
		const expectedStates = [
			{ width: 500, poppedIn: ["colD", "colC", "colB"] },
			{ width: 700, poppedIn: ["colD", "colC"] },
			{ width: 850, poppedIn: ["colD"] },
			{ width: Infinity, poppedIn: [] },
		];

		const runs = 10;
		for (let i = 0; i < runs; i++) {
			const randomWidth = Math.floor(Math.random() * 1000) + 1;
			cy.get("ui5-table").then($table => {
				$table.css("width", `${randomWidth}px`);
			});

			const expectedState = expectedStates.find(state => state.width >= randomWidth);
			checkPopinState({ poppedIn: expectedState?.poppedIn ?? [], hidden: [] });
		}
	});
});

describe("Table - Stacking context", () => {

	it("creates a stacking context on the table host", () => {
		cy.mount(
			<Table id="table" accessibleNameRef="title" noDataText="No data found">
				<TableHeaderRow slot="headerRow">
					<TableHeaderCell><span>ColumnA</span></TableHeaderCell>
				</TableHeaderRow>
			</Table>,
		);

		cy.get("#table").should("have.css", "z-index", "0");
	});
});

describe("Table - Horizontal Scrolling", () => {
	beforeEach(() => {
		cy.mount(
			<Table id="table" overflowMode="Scroll" stickyTop="0px" style={{ width: "300px", overflow: "auto" }} accessibleNameRef="title">
				<TableSelectionMulti id="selection" selected="0 2" slot="features"></TableSelectionMulti>
				<TableHeaderRow slot="headerRow" sticky>
					<TableHeaderCell id="produtCol" width="200px"><span>Product</span></TableHeaderCell>
					<TableHeaderCell id="supplierCol" width="200px">Supplier</TableHeaderCell>
					<TableHeaderCell id="dimensionsCol" width="200px">Dimensions</TableHeaderCell>
					<TableHeaderCell id="weightCol" width="200px">Weight</TableHeaderCell>
					<TableHeaderCell id="priceCol" width="200px">Price</TableHeaderCell>
				</TableHeaderRow>
				<TableRow id="firstRow" navigated={true} key="0">
					<TableCell><Label><b>Notebook Basic 15</b><br /><a href="#">HT-1000</a></Label></TableCell>
					<TableCell><Label>Very Best Screens</Label></TableCell>
					<TableCell><Label>30 x 18 x 3 cm</Label></TableCell>
					<TableCell><Label style="color: #2b7c2b"><b>4.2</b> KG</Label></TableCell>
					<TableCell id="lastCell"><Label><b>956</b> EUR</Label></TableCell>
				</TableRow>
				<TableRow key="1">
					<TableCell><Label><b>Notebook Basic 16</b><br /><a href="#">HT-1001</a></Label></TableCell>
					<TableCell><Label>Smartcards</Label></TableCell>
					<TableCell><Input value="29 x 17 x 3.1 cm" accessibleNameRef="dimensionsCol"></Input></TableCell>
					<TableCell><Label style="color: #2b7c2b"><b>4.5</b> KG</Label></TableCell>
					<TableCell><Label><b>1249</b> EUR</Label></TableCell>
				</TableRow>
				<TableRow key="2" interactive>
					<TableCell><Label><b>Notebook Basic 17</b><br /><a href="#">HT-1002</a></Label></TableCell>
					<TableCell><Label>Technocom</Label></TableCell>
					<TableCell><Label>32 x 21 x 4 cm</Label></TableCell>
					<TableCell><Label style="color: #2b7c2b"><b>3.7</b> KG</Label></TableCell>
					<TableCell><Label><b>29</b> EUR</Label></TableCell>
				</TableRow>
				<TableRow key="3">
					<TableCell><Label><b>Notebook Basic 18</b><br /><a href="#">HT-1003</a></Label></TableCell>
					<TableCell><Label>Technocom</Label></TableCell>
					<TableCell><Label>32 x 21 x 4 cm</Label></TableCell>
					<TableCell><Label style="color: #2b7c2b"><b>3.7</b> KG</Label></TableCell>
					<TableCell><Label><b>29</b> EUR</Label></TableCell>
				</TableRow>
				<TableRow key="4">
					<TableCell><Label><b>Notebook Basic 19</b><br /><a href="#">HT-1004</a></Label></TableCell>
					<TableCell><Label>Technocom</Label></TableCell>
					<TableCell><Label>32 x 21 x 4 cm</Label></TableCell>
					<TableCell><Label style="color: #2b7c2b"><b>3.7</b> KG</Label></TableCell>
					<TableCell><Label><b>29</b> EUR</Label></TableCell>
				</TableRow>
				<TableRow key="5">
					<TableCell><Label><b>Notebook Basic 20</b><br /><a href="#">HT-1005</a></Label></TableCell>
					<TableCell><Label>Technocom</Label></TableCell>
					<TableCell><Label>32 x 21 x 4 cm</Label></TableCell>
					<TableCell><Label style="color: #2b7c2b"><b>3.7</b> KG</Label></TableCell>
					<TableCell><Label><b>29</b> EUR</Label></TableCell>
				</TableRow>
				<TableRow key="6" interactive>
					<TableCell><Label><b>Notebook Basic 21</b><br /><a href="#">HT-1006</a></Label></TableCell>
					<TableCell><Label>Technocom</Label></TableCell>
					<TableCell><Label>32 x 21 x 4 cm</Label></TableCell>
					<TableCell><Label style="color: #2b7c2b"><b>3.7</b> KG</Label></TableCell>
					<TableCell><Label><b>29</b> EUR</Label></TableCell>
				</TableRow>
			</Table>
		);

		cy.get("[ui5-table]")
			.should("be.visible");
	});

	it("navigated indidcator is fixed to the right", () => {
		cy.get("#lastCell")
			.then($lastCell => {
				$lastCell[0].scrollIntoView();
			});

		cy.get("#firstRow")
			.shadow()
			.find("#navigated-cell")
			.should("have.css", "position", "sticky")
			.should("have.css", "right", "0px")
			.should("have.attr", "aria-hidden", "true")
			.should("have.attr", "data-excluded-from-navigation");
	});

	it("selection column should be fixed to the left", () => {
		cy.get("#lastCell")
			.then($lastCell => {
				$lastCell[0].scrollIntoView();
			});

		cy.get("#firstRow")
			.shadow()
			.find("#selection-cell")
			.should("have.css", "position", "sticky")
			.and($selectionCell => {
				const selectionRect = $selectionCell[0].getBoundingClientRect();
				const tableRect = document.getElementById("table")!.getBoundingClientRect();
				expect(selectionRect.left).to.be.eq(tableRect.left);
			});

		cy.get("#table")
			.shadow()
			.find("#table")
			.should($table => {
				const leftOffset = $table[0].scrollLeft;
				expect(leftOffset).to.be.greaterThan(0);
			});
	});
});

describe("Table Row - Status", () => {
	it("renders no status by default and supports setting and clearing the value", () => {
		cy.mount(
			<Table>
				<TableHeaderRow slot="headerRow">
					<TableHeaderRowStatus slot="status" design="Extended" />
					<TableHeaderCell>Column A</TableHeaderCell>
				</TableHeaderRow>
				<TableRow>
					<TableRowStatus id="status" slot="status" text="Custom status" icon="information" />
					<TableCell>Cell A</TableCell>
				</TableRow>
			</Table>
		);

		cy.get<TableRowStatus>("#status").should($status => {
			expect($status[0].value).to.equal(undefined);
			expect($status[0].colorScheme).to.equal(undefined);
			expect($status[0]._accessibleText).to.equal(undefined);
		});
		cy.get("#status").shadow().find("#status").should("have.css", "background-color", TRANSPARENT);
		cy.get("#status").shadow().find("#status-icon").should("not.exist");

		cy.get("#status").invoke("prop", "value", "Positive");
		cy.get("#status").shadow().find("#status").should("not.have.css", "background-color", TRANSPARENT);
		cy.get("#status").shadow().find("#status-icon").should("have.attr", "name", "information");
		cy.get("#status").shadow().find("#status-tooltip").should("have.attr", "title", "Custom status");

		cy.get<TableRowStatus>("#status").then($status => { $status[0].value = undefined; });
		cy.get<TableRowStatus>("#status").should($status => {
			expect($status[0]._accessibleText).to.equal(undefined);
		});
		cy.get("#status").shadow().find("#status").should("have.css", "background-color", TRANSPARENT);
		cy.get("#status").should("have.css", "background-color", TRANSPARENT);
		cy.get("#status").shadow().find("#status-tooltip").should("not.exist");
	});

	it("uses semantic and indication colors in both designs with semantic value precedence", () => {
		cy.mount(
			<>
				<Table>
					<TableHeaderRow slot="headerRow">
						<TableHeaderRowStatus id="status-header" slot="status" />
						<TableHeaderCell>Column A</TableHeaderCell>
					</TableHeaderRow>
					<TableRow>
						<TableRowStatus id="status" slot="status" text="Custom status" />
						<TableCell>Cell A</TableCell>
					</TableRow>
				</Table>
				<div id="palette" />
			</>
		);

		const checkColors = (extended: boolean) => {
			cy.get("#status").should($status => {
				const status = $status[0];
				const palette = status.ownerDocument.querySelector("#palette")!;
				const barColor = getComputedStyle(palette).borderTopColor;
				const background = getComputedStyle(palette).backgroundColor;
				const icon = status.shadowRoot!.querySelector("#status-icon");
				if (icon) {
					expect(getComputedStyle(icon).color).to.equal(getComputedStyle(palette).color);
				}
				const context = `value ${status.getAttribute("value")} / scheme ${status.getAttribute("color-scheme")}`;
				expect(getComputedStyle(status.shadowRoot!.querySelector("#status")!).backgroundColor, context).to.equal(barColor);
				expect(getComputedStyle(status).backgroundColor).to.equal(extended ? background : TRANSPARENT);
			});
		};

		cy.get("#status-header").invoke("prop", "design", "Extended");
		cy.get("#status").invoke("attr", "color-scheme", "1");
		cy.get("#status").shadow().find("#status-icon").should("not.exist");
		cy.get("#status").invoke("prop", "icon", "information");

		["Simple", "Extended"].forEach(design => {
			cy.get("#status-header").invoke("prop", "design", design);
			const schemeCount = design === "Extended" ? 10 : 1;
			for (let scheme = 1; scheme <= schemeCount; scheme++) {
				const palette = `--sapIndicationColor_${scheme}`;
				cy.get("#status").invoke("attr", "color-scheme", `${scheme}`);
				cy.get("#palette").invoke("attr", "style", `background: var(${palette}b_Background); border-color: var(${palette}); color: var(${palette}b_TextColor)`);
				checkColors(design === "Extended");
			}

			[
				{ value: "Negative", bar: "--sapErrorBorderColor", icon: "--sapNegativeColor", background: "--sapErrorBackground" },
				{ value: "Critical", bar: "--sapWarningBorderColor", icon: "--sapCriticalColor", background: "--sapWarningBackground" },
				{ value: "Positive", bar: "--sapSuccessBorderColor", icon: "--sapPositiveColor", background: "--sapSuccessBackground" },
				{ value: "Information", bar: "--sapInformationBorderColor", icon: "--sapInformativeColor", background: "--sapInformationBackground" },
			].forEach(({ value, bar, icon, background }) => {
				cy.get("#status").invoke("prop", "value", value);
				cy.get("#palette").invoke("attr", "style", `background: var(${background}); border-color: var(${bar}); color: var(${icon})`);
				checkColors(design === "Extended");
			});

			cy.get<TableRowStatus>("#status").then($status => { $status[0].value = undefined; });
			const palette = `--sapIndicationColor_${schemeCount}`;
			cy.get("#palette").invoke("attr", "style", `background: var(${palette}b_Background); border-color: var(${palette}); color: var(${palette}b_TextColor)`);
			checkColors(design === "Extended");
		});

		cy.get("#status").shadow().find("#status-icon").should("have.attr", "name", "information");
		cy.get("#status").shadow().find("#status-tooltip").should("have.attr", "title", "Custom status");

		cy.get("#status").invoke("removeAttr", "color-scheme");
		cy.get("#status").shadow().find("#status").should("have.css", "background-color", TRANSPARENT);
		cy.get("#status").should("have.css", "background-color", TRANSPARENT);
		cy.get("#status").shadow().find("#status-tooltip").should("not.exist");
	});

	it("reserves the column from the header element and renders the bar per row", () => {
		cy.mount(
			<Table id="table1">
				<TableHeaderRow slot="headerRow">
					<TableHeaderRowStatus slot="status" />
					<TableHeaderCell id="colA"><span>ColumnA</span></TableHeaderCell>
				</TableHeaderRow>
				<TableGroupRow id="group1">Group A</TableGroupRow>
				<TableRow id="row1">
					<TableRowStatus slot="status" value="Negative" />
					<TableCell><Label>Cell A</Label></TableCell>
				</TableRow>
				<TableRow id="row2">
					<TableCell><Label>Cell A</Label></TableCell>
				</TableRow>
			</Table>
		);

		// row with a status paints the bar; a row without the element reserves the column but paints nothing
		cy.get("#row1").find("[ui5-table-row-status]").shadow().find("#status").should($bar => {
			expect(getComputedStyle($bar[0]).backgroundColor).to.not.equal(TRANSPARENT);
			expect($bar[0].getBoundingClientRect().width).to.equal(6);
		});
		cy.get("#row1").find("[ui5-table-row-status]").shadow().find("#status-tooltip").should("not.exist");
		cy.get("#row2").find("[ui5-table-row-status]").should("not.exist");
		cy.get("#row2").shadow().find("#status-cell").should("exist");
		// the column is reserved by header presence, not by any row having a status (virtualization-jump guard)
		cy.get("#table1").shadow().find("#table").should($table => {
			expect($table[0].style.gridTemplateColumns).to.include("table_status_cell_width)");
		});
		// group rows never get a status cell
		cy.get("#group1").shadow().find("#status-cell").should("not.exist");

		// removing the header element removes the whole column
		cy.get("[ui5-table-header-row-status]").then($el => $el[0].remove());
		cy.get("#row1").shadow().find("#status-cell").should("not.exist");
		cy.get("#table1").shadow().find("#table").should($table => {
			expect($table[0].style.gridTemplateColumns).to.not.include("table_status_cell_width)");
		});
	});

	it("renders the extended design with an icon and a wider column", () => {
		cy.mount(
			<Table id="table1">
				<TableHeaderRow slot="headerRow">
					<TableHeaderRowStatus slot="status" design="Extended" />
					<TableHeaderCell id="colA"><span>ColumnA</span></TableHeaderCell>
				</TableHeaderRow>
				<TableRow id="row1">
					<TableRowStatus slot="status" value="Negative" text="Out of stock" />
					<TableCell><Label>Cell A</Label></TableCell>
				</TableRow>
			</Table>
		);

		// table fans the design down and a default icon is derived from the value
		cy.get("#row1").find("[ui5-table-row-status]").should("have.prop", "_design", "Extended");
		cy.get("#row1").find("[ui5-table-row-status]").shadow().find("#status-icon").should("have.attr", "name", "error");
		cy.get("#row1").find("[ui5-table-row-status]").shadow().find("#status-icon")
			.should("have.attr", "accessible-name", "Out of stock")
			.and("not.have.attr", "show-tooltip");
		cy.get("#row1").find("[ui5-table-row-status]").shadow().find("#status-icon")
			.should("not.have.css", "cursor", "help");
		cy.get("#row1").shadow().find("#status-cell").should("have.css", "width", "32px");
		cy.get("#row1").find("[ui5-table-row-status]").shadow().find("#status").should("have.css", "width", "2px");
		cy.get("#row1").find("[ui5-table-row-status]").shadow().find("#status-tooltip")
			.should($tooltip => {
				expect($tooltip).to.have.attr("title", "Out of stock");
				expect(getComputedStyle($tooltip[0]).cursor).to.not.equal("help");
				const cell = $tooltip[0].getBoundingClientRect();
				const icon = $tooltip[0].querySelector("[ui5-icon]")!.getBoundingClientRect();
				expect(cell.width).to.equal(32);
				expect(icon.x + icon.width / 2).to.equal(cell.x + cell.width / 2);
				expect(icon.y + icon.height / 2).to.equal(cell.y + cell.height / 2);
			});

		cy.get("#table1").invoke("attr", "dir", "rtl");
		cy.get("#row1").find("[ui5-table-row-status]").shadow().find("#status-tooltip").should($tooltip => {
			const cell = $tooltip[0].getBoundingClientRect();
			const icon = $tooltip[0].querySelector("[ui5-icon]")!.getBoundingClientRect();
			expect(icon.x + icon.width / 2).to.equal(cell.x + cell.width / 2);
		});
		// the extended column uses the wider track
		cy.get("#table1").shadow().find("#table").should($table => {
			expect($table[0].style.gridTemplateColumns).to.include("table_status_cell_extended_width)");
		});
	});
});

describe("Table - Slot forwarding", () => {
	beforeEach(() => {
		cy.on("uncaught:exception", () => false);
		cy.mount(
			<table-slot-forwarder id="wrapper">
				<TableHeaderRow slot="groupHeaderRow">
					<TableHeaderCell colspan={2}>Columns</TableHeaderCell>
				</TableHeaderRow>
				<TableHeaderRow slot="headerRow">
					<TableHeaderCell><span>ColumnA</span></TableHeaderCell>
					<TableHeaderCell><span>ColumnB</span></TableHeaderCell>
				</TableHeaderRow>
				<TableRow rowKey="1">
					<TableCell><Label>Cell A</Label></TableCell>
					<TableCell><Label>Cell B</Label></TableCell>
				</TableRow>
				<TableRow rowKey="2">
					<TableCell><Label>Cell A</Label></TableCell>
					<TableCell><Label>Cell B</Label></TableCell>
				</TableRow>
			</table-slot-forwarder>
		);

		cy.get<TableSlotForwarder>("#wrapper").as("wrapper");
	});

	it("keeps the forwarded rows in the light DOM of the wrapper", () => {
		cy.get<TableSlotForwarder>("@wrapper").should($el => {
			const authoredRow = $el[0].querySelector("[ui5-table-row]")!;

			expect($el[0].table.rows[0]).to.equal(authoredRow);
			expect(authoredRow.parentElement).to.equal($el[0]);
			expect($el[0].table.groupHeaderRow[0]).to.equal($el[0].querySelector('[slot="groupHeaderRow"]'));
			expect(authoredRow.getAttribute("aria-rowindex")).to.equal("3");
		});
	});

	it("reflects rows added to and removed from the wrapper", () => {
		cy.get("#wrapper").then($el => {
			const row = new TableRow();
			row.rowKey = "3";
			row.appendChild(new TableCell());
			$el[0].appendChild(row);
		});

		cy.get<TableSlotForwarder>("@wrapper").should($el => {
			expect($el[0].table.rows.map(row => row.rowKey)).to.deep.equal(["1", "2", "3"]);
		});

		cy.get("[ui5-table-row]").last().then($el => $el[0].remove());

		cy.get<TableSlotForwarder>("@wrapper").should($el => {
			expect($el[0].table.rows.map(row => row.rowKey)).to.deep.equal(["1", "2"]);
		});
	});
});
