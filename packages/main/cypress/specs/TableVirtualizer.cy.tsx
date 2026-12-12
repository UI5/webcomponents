import Table from "../../src/Table.js";
import TableHeaderRow from "../../src/TableHeaderRow.js";
import TableHeaderCell from "../../src/TableHeaderCell.js";
import "../../src/TableRow.js";
import type TableRow from "../../src/TableRow.js";
import "../../src/TableCell.js";
import "../../src/TableGroupRow.js";

import TableVirtualizer from "../../src/TableVirtualizer.js";
import TableVirtualizerRowHeights from "../../src/TableVirtualizerRowHeights.js";
import type { RangeChangeEventDetail } from "../../src/TableVirtualizer.js";

type MountOptions = {
	rowCount?: number,
	tableHeight?: number,
	overscan?: number,
	rowHeight?: (index: number) => number,
	renderDelay?: number,
	configuration?: Pick<TableVirtualizer, "estimatedRowHeight" | "overscan" | "rowHeight" | "extraRows">,
};

const fixedHeight = () => 50;

describe("TableVirtualizer", () => {
	function mountTable({
		rowCount = 100, tableHeight = 250, overscan = 0, rowHeight = fixedHeight, renderDelay = -1, configuration,
	}: MountOptions = {}) {
		cy.mount(
			<Table style={{ height: `${tableHeight}px` }}>
				<TableHeaderRow slot="headerRow" hidden>
					<TableHeaderCell>Column</TableHeaderCell>
				</TableHeaderRow>
				<TableVirtualizer slot="features" estimatedRowHeight={50} rowCount={rowCount} overscan={overscan} {...configuration}></TableVirtualizer>
			</Table>
		);

		cy.get<TableVirtualizer>("[ui5-table-virtualizer]").as("virtualizer").then($virtualizer => {
			$virtualizer[0].addEventListener("range-change", ((e: CustomEvent<RangeChangeEventDetail>) => {
				const { first, last } = e.detail;
				const render = () => updateRows(first, last, rowHeight);
				renderDelay < 0 ? render() : setTimeout(render, renderDelay);
			}) as EventListener);
			$virtualizer[0].reset();
		});

		cy.get("[ui5-table]").shadow().find("#table").as("innerTable");
		cy.get("[ui5-table]").children("ui5-table-row").as("rows");
		cy.get("@rows").first().as("firstRow");
		cy.get("@rows").last().as("lastRow");
	}

	// rows are reused positionally: the n-th row element always renders the n-th row of the range
	function updateRows(first: number, last: number, rowHeight: (index: number) => number) {
		const table = document.querySelector("ui5-table") as Table;
		const rows = Array.from(table.children).filter(child => child.hasAttribute("ui5-table-row"));
		for (let i = first; i < last; i++) {
			const row = rows[i - first] as TableRow;
			const style = `height: ${rowHeight(i)}px; box-sizing: border-box;`;
			if (row) {
				row.position = i;
				// loading rows get their height from the table
				row.loading ? row.removeAttribute("style") : row.setAttribute("style", style);
				row.querySelector("ui5-table-cell")!.textContent = `${i}`;
			} else {
				table.insertAdjacentHTML("beforeend", `<ui5-table-row position="${i}" style="${style}"><ui5-table-cell>${i}</ui5-table-cell></ui5-table-row>`);
			}
		}
		rows.slice(last - first).forEach(row => row.remove());
	}

	function testRows(start: number, end: number) {
		for (let i = start; i < end; i++) {
			cy.get("[ui5-table-row]")
				.eq(i - start)
				.should("have.attr", "position", `${i}`)
				.should("have.attr", "aria-rowindex", `${i + 2}`)
				.find("ui5-table-cell")
				.should("have.text", `${i}`);
		}

		cy.get("[ui5-table]")
			.shadow()
			.find("#spacer")
			.then($spacer => {
				const transform = getComputedStyle($spacer[0]).transform;
				return new DOMMatrix(transform === "none" ? undefined : transform);
			})
			.its("f")
			.should("equal", start * 50);
	}

	// reads the active element directly, as cy.focused() also requires the test frame to have the window focus
	function testFocusedRow(position: number, cell = false) {
		cy.document().should(doc => {
			const focused = doc.activeElement!;
			const row = cell ? focused.closest("[ui5-table-row]") : focused;
			expect(row, `focused row ${position}`).to.have.attr("position", `${position}`);
			cell && expect(focused).to.have.attr("ui5-table-cell");
		});
	}

	describe("Rendering", () => {
		it("should render initially 5 rows", () => {
			mountTable();

			cy.get("@innerTable")
				.should("have.css", "overflow-y", "auto")
				.should("have.css", "overflow-anchor", "none")
				.should("have.attr", "aria-rowcount", "101");

			cy.get("@innerTable")
				.children("#rows")
				.should("have.css", "height", "5000px")
				.should("have.css", "border-bottom-style", "solid")
				.should($rows => {
					// the skeleton pattern of the rows that are not rendered stays in the viewport
					const rows = $rows[0];
					const pattern = getComputedStyle(rows, "::before");
					expect(pattern.position).to.equal("sticky");
					expect(parseFloat(pattern.height)).to.be.at.least(rows.parentElement!.clientHeight);
					expect(pattern.backgroundImage).to.include("linear-gradient");
				});

			// the footer border belongs to the table, not to the last rendered row
			cy.get("[ui5-table-row]").last().should("have.css", "border-bottom-width", "0px");

			cy.get("@innerTable")
				.find("#spacer")
				.should("have.css", "will-change", "transform");

			testRows(0, 5);
		});

		it("should react to rowCount changes", () => {
			mountTable();

			cy.get("@virtualizer").invoke("attr", "row-count", "200");

			cy.get("@innerTable")
				.should("have.attr", "aria-rowcount", "201")
				.children("#rows")
				.should("have.css", "height", "10000px");
		});

		it("should update rows on scroll", () => {
			mountTable();

			cy.get("@innerTable").scrollTo(0, 250);
			testRows(5, 10);

			cy.get("@innerTable").scrollTo("bottom");
			testRows(95, 100);

			cy.get("@innerTable").scrollTo(0, 4000);
			testRows(80, 85);

			cy.get("@innerTable").scrollTo("top");
			testRows(0, 5);
		});

		it("should render the overscan in the scroll direction", () => {
			mountTable({ overscan: 100 });

			cy.get("@virtualizer").should("have.prop", "_last", 7);
			cy.get("@innerTable").scrollTo(0, 1000);
			cy.get("@virtualizer").should("have.prop", "_first", 19);
			cy.get("@virtualizer").should("have.prop", "_last", 27);
		});

		it("should have the reset() API", () => {
			mountTable();

			cy.get("@virtualizer").then($virtualizer => {
				$virtualizer[0].addEventListener("range-change", cy.stub().as("rangeChange"));
			});

			cy.get("@innerTable").scrollTo("bottom");
			cy.get("@rangeChange").should("have.been.calledOnce");
			testRows(95, 100);

			cy.get("@virtualizer").invoke("get", 0).invoke("reset");
			cy.get("@rangeChange").should("have.been.calledTwice");
			testRows(0, 5);

			cy.get("@virtualizer").invoke("get", 0).invoke("reset");
			cy.get("@rangeChange").should("have.been.calledThrice");

			cy.get("@virtualizer").invoke("attr", "row-count", "2");
			cy.get("@virtualizer").invoke("get", 0).invoke("reset");
			testRows(0, 2);
		});

		it("should have the scrollToIndex() API", () => {
			mountTable();

			cy.get("@virtualizer").invoke("get", 0).invoke("scrollToIndex", 40, "Start");
			testRows(40, 45);

			cy.get("@virtualizer").invoke("get", 0).invoke("scrollToIndex", 60, "End");
			testRows(56, 61);

			cy.get("@virtualizer").invoke("get", 0).invoke("scrollToIndex", 58, "Nearest");
			testRows(56, 61);
		});

		it("should restore the table when the virtualizer is removed", () => {
			mountTable();
			cy.get("@innerTable").scrollTo(0, 1000);
			testRows(20, 25);

			cy.get("@virtualizer").invoke("remove");
			cy.get("@innerTable").should("not.have.attr", "data-virtualized");
			cy.get("@innerTable").children("#rows").should($rows => {
				expect($rows[0].style.height).to.equal("");
				expect(($rows[0].firstElementChild as HTMLElement).style.transform).to.equal("");
			});
		});
	});

	describe("Lifecycle", () => {
		it("should not reconnect to a removed table that the application still renders into", () => {
			mountTable();
			cy.get("@virtualizer").then($virtualizer => {
				const virtualizer = $virtualizer[0];
				const table = virtualizer._table!;
				const rangeChange = cy.stub();
				table.remove();
				virtualizer.addEventListener("range-change", rangeChange);
				table.insertAdjacentHTML("beforeend", `<ui5-table-row position="5"><ui5-table-cell>5</ui5-table-cell></ui5-table-row>`);
				cy.wait(100).then(() => {
					expect(virtualizer._table).to.be.undefined;
					expect(rangeChange).not.to.have.been.called;
				});
			});
		});
	});

	describe("Deprecated properties", () => {
		it("should convert rowHeight and extraRows into an estimate and a pixel overscan", () => {
			mountTable({ configuration: { estimatedRowHeight: undefined, overscan: undefined, rowHeight: undefined, extraRows: undefined } });
			cy.get("@virtualizer").invoke("attr", "row-height", "50").invoke("attr", "extra-rows", "4");
			cy.get("@virtualizer").should($virtualizer => {
				const virtualizer = $virtualizer[0];
				expect(virtualizer._rowHeights._initialEstimate).to.equal(50);
				expect(virtualizer._effectiveOverscan).to.equal(200);
				expect(virtualizer.estimatedRowHeight).to.be.undefined;
				expect(virtualizer.overscan).to.be.undefined;
			});
			cy.get("[ui5-table-row]").should("have.length", 9);

			// without rowHeight, extraRows uses the former default row height of 45px
			cy.get("@virtualizer").invoke("removeAttr", "row-height");
			cy.get("@virtualizer").should($virtualizer => expect($virtualizer[0]._effectiveOverscan).to.equal(180));
			cy.get("@virtualizer").invoke("attr", "extra-rows", "0");
			cy.get("[ui5-table-row]").should("have.length", 5);
			cy.get("@virtualizer").invoke("removeAttr", "extra-rows");
			cy.get("[ui5-table-row]").should("have.length", 13);
		});

		it("should prefer estimatedRowHeight and overscan, even with their default values", () => {
			mountTable({ configuration: { estimatedRowHeight: undefined, overscan: undefined, rowHeight: 80, extraRows: 4 } });
			cy.get("@virtualizer").should($virtualizer => expect($virtualizer[0]._effectiveOverscan).to.equal(320));
			cy.get("@virtualizer").then($virtualizer => {
				$virtualizer[0].estimatedRowHeight = 44;
				$virtualizer[0].overscan = 400;
			});
			cy.get("@virtualizer").should($virtualizer => {
				expect($virtualizer[0]._rowHeights._initialEstimate).to.equal(44);
				expect($virtualizer[0]._effectiveOverscan).to.equal(400);
			});
			cy.get("[ui5-table-row]").should("have.length", 13);
			cy.get("@virtualizer").invoke("attr", "overscan", "0");
			cy.get("[ui5-table-row]").should("have.length", 5);
			cy.get("@virtualizer").invoke("attr", "overscan", "invalid");
			cy.get("@virtualizer").should($virtualizer => expect($virtualizer[0]._effectiveOverscan).to.equal(0));
			cy.get("[ui5-table-row]").should("have.length", 5);

			// the properties apply immediately, also when reset() is called in the same task
			cy.get("@virtualizer").then($virtualizer => {
				const virtualizer = $virtualizer[0];
				virtualizer.estimatedRowHeight = undefined;
				virtualizer.reset();
				expect(virtualizer._rowHeights.estimate).to.equal(80);
				virtualizer.estimatedRowHeight = 44;
				virtualizer.reset();
				expect(virtualizer._rowHeights.estimate).to.equal(44);
			});
		});
	});

	describe("Variable row heights", () => {
		const variableHeight = (index: number) => 30 + (index % 4) * 20;

		it("should use the initial estimate only until rows are measured, and update the estimate only when asked", () => {
			const rowHeights = new TableVirtualizerRowHeights(50);
			rowHeights.setCount(100);
			[0, 1, 2, 3, 4].forEach(index => rowHeights.setHeight(index, 100));
			expect(rowHeights.updateEstimate()).to.be.true;
			[5, 6, 7, 8, 9].forEach(index => rowHeights.setHeight(index, 60));

			// e.g. a property change during scrolling must not move the unmeasured rows
			rowHeights.setInitialEstimate(44);
			expect(rowHeights.estimate).to.equal(100);
			expect(rowHeights.offsetOf(20)).to.equal(5 * 100 + 5 * 60 + 10 * 100);

			// the virtualizer updates the estimate when the scrolling stops, from the average of the measured rows
			expect(rowHeights.updateEstimate()).to.be.true;
			expect(rowHeights.estimate).to.equal(80);
			expect(rowHeights.indexAt(5 * 100 + 5 * 60 + 80)).to.equal(11);

			rowHeights.clear();
			expect(rowHeights.estimate).to.equal(44);
		});

		it("should measure the rows and reach both ends", () => {
			mountTable({ rowHeight: variableHeight });

			cy.get("@innerTable").scrollTo("bottom");
			cy.get("@virtualizer").should($virtualizer => {
				expect($virtualizer[0]._rowHeights.isMeasured(99)).to.be.true;
			});
			cy.get("@innerTable").scrollTo("bottom"); // the scroll height is corrected once the last rows are measured
			cy.get("@innerTable").should($table => {
				const table = $table[0];
				const rows = (table.getRootNode() as ShadowRoot).host.querySelectorAll("[ui5-table-row]");
				const lastRow = rows[rows.length - 1];
				expect(lastRow).to.have.attr("position", "99");
				expect(lastRow.getBoundingClientRect().bottom).to.be.closeTo(table.getBoundingClientRect().top + table.clientHeight - 1, 1);
			});

			cy.get("@innerTable").scrollTo("top");
			cy.get("[ui5-table-row]").first().should("have.attr", "position", "0");
			cy.get("@virtualizer").should("have.prop", "_drift", 0);
		});

		it("should keep the visible rows in place when a row above the viewport changes its height", () => {
			mountTable({ rowHeight: variableHeight, overscan: 200 });

			cy.get("@innerTable").scrollTo(0, 1500);
			cy.get("[ui5-table-row]").first().should($row => {
				expect(Number($row.attr("position"))).to.be.greaterThan(5);
			});
			cy.get("@virtualizer").then($virtualizer => {
				const visibleIndex = $virtualizer[0]._rowAt($virtualizer[0]._getViewport().top) + 1;
				cy.get(`[ui5-table-row][position="${visibleIndex}"]`).then($visibleRow => {
					const top = $visibleRow[0].getBoundingClientRect().top;
					cy.get("[ui5-table-row]").first().should($row => {
						expect(Number($row.attr("position"))).to.be.lessThan(visibleIndex - 1);
					}).invoke("css", "height", "200px");
					cy.wrap($visibleRow).should($row => {
						expect($row[0].getBoundingClientRect().top).to.be.closeTo(top, 1);
					});
				});
			});
		});
	});

	describe("Loading rows", () => {
		it("should render loading rows with exactly the estimated height without measuring them", () => {
			mountTable({ rowHeight: index => (index ? 50 : 120) });
			cy.get("@virtualizer").should($virtualizer => expect($virtualizer[0]._rowHeights.height(0)).to.equal(120));

			cy.get("@firstRow").then($row => {
				const row = $row[0] as TableRow;
				row.removeAttribute("style"); // the height of the row is defined by its content
				row.loading = true;
			});

			cy.get("@firstRow").should("have.attr", "aria-busy", "true");
			cy.get("@firstRow").should($row => {
				expect(getComputedStyle($row[0], "::before").content).to.not.equal("none");
			});
			cy.get("@firstRow").find("ui5-table-cell").should($cell => {
				expect(getComputedStyle($cell[0]).contentVisibility).to.equal("hidden");
				expect($cell[0].textContent).to.equal("0");
			});
			cy.get("@virtualizer").should($virtualizer => {
				const rowHeights = $virtualizer[0]._rowHeights;
				expect(document.querySelector("[ui5-table-row]")!.getBoundingClientRect().height).to.equal(rowHeights.estimate);
				expect(rowHeights.isMeasured(0)).to.be.false;
			});

			cy.get("@firstRow").then($row => {
				($row[0] as TableRow).loading = false;
			});

			cy.get("@firstRow").should("not.have.attr", "aria-busy");
			cy.get("@firstRow").find("ui5-table-cell").should($cell => {
				expect(getComputedStyle($cell[0]).contentVisibility).to.equal("visible");
			});
			cy.get("@virtualizer").should($virtualizer => expect($virtualizer[0]._rowHeights.isMeasured(0)).to.be.true);
		});
	});

	describe("Pop-in and group rows", () => {
		function mountResponsiveTable(grouped = false, renderDelay = -1) {
			cy.mount(
				<Table style={{ height: "300px", width: "320px" }} overflowMode="Popin">
					<TableHeaderRow slot="headerRow" sticky>
						<TableHeaderCell width="150px" importance={2}>Order</TableHeaderCell>
						<TableHeaderCell width="180px" popinText="Description">Description</TableHeaderCell>
						<TableHeaderCell width="150px" popinText="Price">Price</TableHeaderCell>
					</TableHeaderRow>
					<TableVirtualizer slot="features" rowCount={60} estimatedRowHeight={60} overscan={180}></TableVirtualizer>
				</Table>
			);
			cy.get<TableVirtualizer>("[ui5-table-virtualizer]").as("virtualizer").then($virtualizer => {
				const virtualizer = $virtualizer[0];
				virtualizer.addEventListener("range-change", event => {
					const { first, last } = (event as CustomEvent<RangeChangeEventDetail>).detail;
					const table = virtualizer._table!;
					const render = () => {
						const retained = new Map(table.rows.map(row => [row.position, row]));
						table.rows.filter(row => row.position! < first || row.position! >= last).forEach(row => row.remove());
						let next: TableRow | null = null;
						for (let index = last - 1; index >= first; index--) {
							let row = retained.get(index);
							if (!row) {
								const group = grouped && index % 6 === 0;
								row = document.createElement(group ? "ui5-table-group-row" : "ui5-table-row") as TableRow;
								row.position = index;
								row.innerHTML = group ? `Group ${index / 6 + 1}`
									: `<ui5-table-cell>Order ${index}</ui5-table-cell><ui5-table-cell><div style="height: ${36 + index % 3 * 20}px">Description ${index}</div></ui5-table-cell><ui5-table-cell>100 EUR</ui5-table-cell>`;
								table.insertBefore(row, next);
							}
							next = row;
						}
					};
					renderDelay < 0 ? render() : setTimeout(render, renderDelay);
				});
				virtualizer.reset();
			});
			cy.get("[ui5-table]").shadow().find("#table").as("innerTable");
		}

		it("should keep its internal viewport and remeasure rows when columns enter and leave pop-in", () => {
			mountResponsiveTable();
			cy.get("@innerTable").should("have.css", "height", "300px").and("have.css", "overflow-y", "auto");
			cy.get("[ui5-table-row]").first().should($row => expect($row).to.have.attr("_has-popin")).then($row => {
				const tallHeight = $row[0].getBoundingClientRect().height;
				cy.get("[ui5-table]").invoke("css", "width", "700px");
				cy.get("[ui5-table-row]").first().should("not.have.attr", "_has-popin");
				cy.get("@virtualizer").should($virtualizer => {
					expect($virtualizer[0]._rowHeights.height(0)).to.be.lessThan(tallHeight);
				});
			});
			cy.get("[ui5-table]").invoke("css", "width", "320px");
			cy.get("[ui5-table-row]").first().should("have.attr", "_has-popin");

			// loading rows keep the estimated height, although their columns are in the pop-in area
			cy.get<TableRow>("[ui5-table-row]").first().then($row => {
				$row[0].loading = true;
			});
			cy.get("@virtualizer").then($virtualizer => {
				cy.get("[ui5-table-row]").first().invoke("outerHeight").should("equal", $virtualizer[0]._rowHeights.estimate);
			});
			cy.get<TableRow>("[ui5-table-row]").first().then($row => {
				$row[0].loading = false;
			});

			cy.get("@virtualizer").then($virtualizer => $virtualizer[0].scrollToIndex(59, "End"));
			cy.get("[ui5-table-row]").last().should("have.attr", "position", "59");
			cy.get("@innerTable").should($table => expect($table[0].scrollTop).to.be.greaterThan(0));
		});

		it("should measure positioned group headers consistently across rendered boundaries", () => {
			mountResponsiveTable(true);
			cy.get("[ui5-table-group-row][position='0']").should("have.attr", "aria-rowindex", "2");
			cy.get("@virtualizer").then($virtualizer => {
				const virtualizer = $virtualizer[0];
				virtualizer.overscan = 1000;
				virtualizer.scrollToIndex(6);
			});
			cy.get("[ui5-table-group-row][position='6']").should("have.attr", "aria-rowindex", "8").then($row => {
				const height = $row[0].getBoundingClientRect().height;
				const text = $row[0].firstChild!;
				const slot = $row[0].shadowRoot!.querySelector<HTMLSlotElement>("slot")!;
				expect(slot.assignedNodes()).to.include(text);
				const range = document.createRange();
				range.selectNodeContents($row[0]);
				expect(range.getBoundingClientRect().width).to.be.greaterThan(0);
				cy.get("@virtualizer").should($virtualizer => {
					expect($virtualizer[0]._rowHeights.isMeasured(6)).to.be.true;
					expect($virtualizer[0]._rowHeights.height(6)).to.be.closeTo(height, 0.1);
				});
				cy.get("@virtualizer").then($virtualizer => {
					$virtualizer[0].overscan = 0;
					$virtualizer[0].scrollToIndex(6);
				});
				cy.get("[ui5-table-row]").first().should("have.attr", "position", "6").should($first => {
					expect($first[0].getBoundingClientRect().height).to.equal(height);
				});
			});
			cy.get("@virtualizer").then($virtualizer => $virtualizer[0].scrollToIndex(59, "End"));
			cy.get("[ui5-table-row]").last().should("have.attr", "position", "59");
			cy.get("@virtualizer").then($virtualizer => $virtualizer[0].scrollToIndex(0));
			cy.get("[ui5-table-group-row]").first().should("have.attr", "position", "0");
		});

		it("should preserve the cell column through group headers, including delayed rendering", () => {
			mountResponsiveTable(true, 50);
			cy.get("[ui5-table]").invoke("css", "width", "700px");
			cy.get("@virtualizer").then($virtualizer => {
				$virtualizer[0].overscan = 0;
				$virtualizer[0].scrollToIndex(7);
			});
			cy.get("[ui5-table-row][position='7']").should("not.have.attr", "_has-popin");
			cy.get("[ui5-table-row][position='7']").click("left");
			cy.realPress("ArrowRight");
			cy.realPress("ArrowRight");
			cy.get("[ui5-table-row][position='7'] [ui5-table-cell]").eq(1).should("be.focused");
			cy.realPress("ArrowUp");
			cy.get("[ui5-table-group-row][position='6']").should("be.focused");
			cy.realPress("ArrowLeft");
			cy.realPress("ArrowRight");
			cy.realPress("ArrowDown");
			cy.get("[ui5-table-row][position='7'] [ui5-table-cell]").eq(1).should("be.focused");
			cy.realPress("ArrowUp");
			cy.realPress("ArrowUp");
			cy.get("[ui5-table-row][position='5'] [ui5-table-cell]").eq(1).should("be.focused");
			cy.realPress("ArrowDown");
			cy.get("[ui5-table-group-row][position='6']").should("be.focused");
			cy.realPress("ArrowDown");
			cy.get("[ui5-table-row][position='7'] [ui5-table-cell]").eq(1).should("be.focused");
			cy.get("@virtualizer").should($virtualizer => {
				expect($virtualizer[0]._navigation._pendingFocus).to.be.undefined;
			});

			// like in a non-virtualized table, ArrowDown on the header row moves to the first row
			cy.get("[ui5-table-header-row]").click("left");
			cy.realPress("ArrowDown");
			cy.get("[ui5-table-group-row][position='0']").should("be.focused");
		});
	});

	describe("Keyboard Navigation", () => {
		// PageUp and PageDown move by 20 rows, like in a non-virtualized table
		it("should navigate with logical row indices while the focus is on the row", () => {
			mountTable();
			testRows(0, 5);

			cy.get("@firstRow").realClick();
			testFocusedRow(0);

			cy.realPress("PageDown");
			testRows(16, 21);
			testFocusedRow(20);

			cy.realPress("PageDown");
			testRows(36, 41);
			testFocusedRow(40);

			cy.realPress("ArrowDown");
			testRows(37, 42);
			testFocusedRow(41);

			cy.realPress("PageUp");
			testRows(21, 26);
			testFocusedRow(21);

			cy.realPress("PageUp");
			testRows(1, 6);
			testFocusedRow(1);

			cy.realPress("ArrowUp");
			testRows(0, 5);
			testFocusedRow(0);

			cy.realPress("End");
			testRows(95, 100);
			testFocusedRow(99);

			cy.realPress("Home");
			testRows(0, 5);
			testFocusedRow(0);
		});

		it("should navigate with logical row indices while the focus is on the cell", () => {
			mountTable();
			testRows(0, 5);

			cy.get("@firstRow").realClick().realPress("ArrowRight");
			testFocusedRow(0, true);

			cy.realPress("PageDown");
			testRows(16, 21);
			testFocusedRow(20, true);

			cy.realPress("ArrowDown");
			testRows(17, 22);
			testFocusedRow(21, true);

			cy.realPress("PageUp");
			testRows(1, 6);
			testFocusedRow(1, true);

			cy.realPress("ArrowUp");
			testRows(0, 5);
			testFocusedRow(0, true);

			cy.realPress("Home");
			testFocusedRow(0);

			cy.realPress("End");
			testRows(95, 100);
			testFocusedRow(99);
		});

		it("should not lose keyboard input while the application renders asynchronously", () => {
			mountTable({ renderDelay: 50 });

			cy.get("@firstRow").realClick();
			cy.realPress("PageDown");
			cy.realPress("PageDown");
			cy.realPress("PageDown");
			cy.realPress("ArrowDown");

			testRows(57, 62);
			testFocusedRow(61);
			cy.get("@virtualizer").should($virtualizer => {
				expect($virtualizer[0]._navigation._pendingFocus).to.be.undefined;
			});
		});

		it("should keep the focus in the table when the focused row is scrolled out and recycled", () => {
			mountTable();

			cy.get("@firstRow").realClick().realPress("ArrowRight");
			testFocusedRow(0, true);

			cy.get("@innerTable").scrollTo(0, 2000);
			testRows(40, 45);
			cy.get("@innerTable").should("match", ":focus");

			cy.realPress("ArrowDown");
			testRows(1, 6);
			testFocusedRow(1, true);
		});
	});
});
