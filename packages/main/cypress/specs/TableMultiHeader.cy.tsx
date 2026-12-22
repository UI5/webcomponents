import Table from "../../src/Table.js";
import TableHeaderRow from "../../src/TableHeaderRow.js";
import TableHeaderRowStatus from "../../src/TableHeaderRowStatus.js";
import TableHeaderCell from "../../src/TableHeaderCell.js";
import TableRow from "../../src/TableRow.js";
import TableRowStatus from "../../src/TableRowStatus.js";
import TableCell from "../../src/TableCell.js";
import TableSelectionMulti from "../../src/TableSelectionMulti.js";
import type { JSX } from "@ui5/webcomponents-base/jsx-runtime";

const twoLevels = (
	<TableHeaderRow id="groups" slot="groupHeaderRow">
		<TableHeaderCell id="name" colspan={2}>Name</TableHeaderCell>
		<TableHeaderCell aria-hidden="true"></TableHeaderCell>
		<TableHeaderCell id="more" colspan={2}>Activity</TableHeaderCell>
	</TableHeaderRow>
);

const threeLevels = (
	<>
		<TableHeaderRow id="top" slot="groupHeaderRow">
			<TableHeaderCell colspan={2} aria-hidden="true"></TableHeaderCell>
			<TableHeaderCell id="info" colspan={3}>Info</TableHeaderCell>
		</TableHeaderRow>
		<TableHeaderRow id="groups" slot="groupHeaderRow">
			<TableHeaderCell id="name" colspan={2}>Name</TableHeaderCell>
			<TableHeaderCell aria-hidden="true"></TableHeaderCell>
			<TableHeaderCell id="more" colspan={2}>More Info</TableHeaderCell>
		</TableHeaderRow>
	</>
);

const mountTable = (groupHeaders: JSX.Element) => cy.mount(
	<Table id="table" overflowMode="Scroll" rowActionCount={1} style={{ height: "300px" }}>
		<TableSelectionMulti slot="features" />
		<TableHeaderRow id="columns" slot="headerRow" sticky>
			<TableHeaderRowStatus slot="status" />
			<TableHeaderCell id="first" width="150px" popinText="Name: First Name">First Name</TableHeaderCell>
			<TableHeaderCell id="last" width="150px">Last Name</TableHeaderCell>
			<TableHeaderCell id="age" width="100px">Age</TableHeaderCell>
			<TableHeaderCell id="visits" width="100px">Visits</TableHeaderCell>
			<TableHeaderCell id="status" width="100px">Status</TableHeaderCell>
		</TableHeaderRow>
		{groupHeaders}
		{Array.from({ length: 10 }, (_, index) => (
			<TableRow id={`row${index}`} rowKey={`${index}`}>
				<TableCell>John</TableCell><TableCell>Doe</TableCell><TableCell id={`age${index}`}>13</TableCell><TableCell>124</TableCell><TableCell>Single</TableCell>
				<TableRowStatus slot="status" value="Positive" />
			</TableRow>
		))}
	</Table>
);

describe("Table - Multi-level headers", () => {
	[
		{ levels: 2, groupHeaders: twoLevels, spans: { name: ["first", "last"], more: ["visits", "status"] } },
		{ levels: 3, groupHeaders: threeLevels, spans: { info: ["age", "status"], name: ["first", "last"], more: ["visits", "status"] } },
	].forEach(({ levels, groupHeaders, spans }) => {
		it(`aligns ${levels}-level header cells with the columns and exposes them as header rows`, () => {
			mountTable(groupHeaders);

			Object.entries(spans).forEach(([id, [start, end]]) => {
				cy.get(`#${id}`).should($cell => {
					const startCell = $cell[0].ownerDocument.getElementById(start)!;
					const endCell = $cell[0].ownerDocument.getElementById(end)!;
					const colSpan = Number(endCell.ariaColIndex) - Number(startCell.ariaColIndex) + 1;
					expect($cell[0].getBoundingClientRect().left).to.be.closeTo(startCell.getBoundingClientRect().left, 1);
					expect($cell[0].getBoundingClientRect().right).to.be.closeTo(endCell.getBoundingClientRect().right, 1);
					expect($cell).to.have.attr("aria-colindex", startCell.ariaColIndex!);
					expect($cell).to.have.attr("aria-colspan", `${colSpan}`);
				});
			});

			cy.get('[slot="groupHeaderRow"]').each(($row, index) => {
				expect($row).to.have.attr("aria-rowindex", `${index + 1}`);
			});
			cy.get("#columns").should("have.attr", "aria-rowindex", `${levels}`);
			cy.get("#row0").find("[ui5-table-row-status]").should("be.visible");
			cy.get("#groups").shadow().find("#status-cell").should("be.visible");
			cy.get("#row0").should("have.attr", "aria-rowindex", `${levels + 1}`);
			cy.get("#table").shadow().find("#table").should("have.attr", "aria-rowcount", `${levels + 10}`);
			cy.get("#table").shadow().find("#header").should("have.attr", "role", "rowgroup");
			cy.get("#columns").should("have.attr", "aria-selected");
			cy.get("#groups").should("not.have.attr", "aria-selected");
			cy.get("#groups").shadow().find("#selection-cell").should("have.attr", "aria-hidden", "true");
			cy.get("#groups").shadow().find("#actions-cell").should("have.attr", "aria-hidden", "true");
		});
	});

	it("aligns the row focus outline across captions and fillers without shifting content", () => {
		mountTable(twoLevels);
		const contentPositions: DOMRect[] = [];
		cy.get("#name, #more").each($cell => {
			const range = $cell[0].ownerDocument.createRange();
			range.selectNodeContents($cell[0]);
			contentPositions.push(range.getBoundingClientRect());
		});
		cy.get("#name").realClick();
		cy.get("#groups").should("be.focused");
		cy.get("#groups").find("[ui5-table-header-cell]").should($cells => {
			const outlineEdges = [...$cells].map(cell => {
				const style = getComputedStyle(cell);
				expect(style.boxShadow).not.to.equal("none");
				expect(style.backgroundImage.includes("linear-gradient(0deg")).to.equal(cell.ariaHidden !== "true");
				return cell.getBoundingClientRect().bottom - parseFloat(style.borderBottomWidth);
			});
			outlineEdges.forEach(edge => expect(edge).to.equal(outlineEdges[0]));
			[...$cells].slice(1).forEach(cell => expect(getComputedStyle(cell).backgroundImage).not.to.equal("none"));
		});
		cy.get("#name, #more").each(($cell, index) => {
			const range = $cell[0].ownerDocument.createRange();
			range.selectNodeContents($cell[0]);
			const bounds = range.getBoundingClientRect();
			expect(bounds.x).to.equal(contentPositions[index].x);
			expect(bounds.y).to.equal(contentPositions[index].y);
		});
		cy.get("#row0").realClick();
		cy.get("#name, #more").should("have.css", "border-bottom-width", "0px");
	});

	it("navigates between header levels without stopping on spanned or hidden cells", () => {
		mountTable(threeLevels);
		cy.get("#first").realClick();
		cy.get("#columns").should("be.focused");
		cy.realPress("ArrowRight");
		cy.get("#columns").shadow().find("#selection-cell").should("be.focused");

		[
			["ArrowRight", "#first"],
			["ArrowUp", "#name"],
			["ArrowUp", "#name"],
			["ArrowRight", "#more"],
			["ArrowRight", "#more"],
			["ArrowUp", "#info"],
			["ArrowLeft", "#top"],
			["ArrowRight", "#info"],
			["ArrowDown", "#age"],
			["ArrowUp", "#info"],
			["ArrowDown", "#age"],
			["ArrowDown", "#age0"],
			["ArrowUp", "#age"],
			["ArrowLeft", "#last"],
			["ArrowUp", "#name"],
			["End", "#more"],
			["Home", "#name"],
			["Home", "#groups"],
		].forEach(([key, selector]) => {
			cy.realPress(key);
			cy.get(selector).should("be.focused");
		});
		cy.get("#more").invoke("append", '<button id="header-control">Options</button>');
		cy.get("#header-control").realClick();
		cy.realPress("ArrowDown");
		cy.get("#visits").should("be.focused");
		cy.get("#more").invoke("attr", "colspan", "1");
		cy.get("#more").should("not.have.attr", "aria-colspan");
	});

	it("keeps all header rows sticky, hides upper rows in popin, and updates row indexes", () => {
		mountTable(threeLevels);
		cy.get("#table").shadow().find("#table").scrollTo(0, 200);
		cy.get("[ui5-table-header-row]").should($rows => {
			const table = $rows[0].parentElement!.shadowRoot!.getElementById("table")!.getBoundingClientRect();
			const [columns, top, groups] = [...$rows].map(row => row.getBoundingClientRect());
			expect(top.top).to.be.closeTo(table.top, 1);
			expect(groups.top).to.be.closeTo(top.bottom, 1);
			expect(columns.top).to.be.closeTo(groups.bottom, 1);
		});
		cy.get("#top").invoke("attr", "sticky", "");
		cy.get("#columns").invoke("prop", "sticky", false);
		cy.get("#table").shadow().find("#header").should("have.css", "position", "static");
		cy.get("#columns").invoke("prop", "sticky", true);
		cy.get("#table").shadow().find("#header").should("have.css", "position", "sticky");

		cy.get("#table").invoke("attr", "overflow-mode", "Popin");
		cy.get("#table").invoke("css", "width", "400px");
		cy.get("#first").should("have.attr", "role", "columnheader");
		cy.get("#status").should("have.attr", "_popin");
		cy.get("#top").should("not.be.visible");
		cy.get("#groups").should("not.be.visible");
		cy.get("#columns").should("be.visible");

		cy.get("#table").invoke("css", "width", "1000px");
		cy.get("#status").should("not.have.attr", "_popin");
		cy.get("#top").should("be.visible");

		cy.get("#top").invoke("remove");
		cy.get("#groups").should("have.attr", "aria-rowindex", "1");
		cy.get("#row0").should("have.attr", "aria-rowindex", "3");
		cy.get("#first").realClick();
		cy.realPress("ArrowRight");
		cy.realPress("ArrowRight");
		cy.realPress("ArrowUp");
		cy.get("#name").should("be.focused");
		cy.realPress("ArrowDown");
		cy.get("#first").should("be.focused");
		cy.get("#groups").invoke("remove");
		cy.get("#columns").should("have.attr", "aria-rowindex", "1");
		cy.get("#row0").should("have.attr", "aria-rowindex", "2");
		cy.realPress("ArrowDown");
		cy.get("#row0").find("[ui5-table-cell]").first().should("be.focused");
	});
});
