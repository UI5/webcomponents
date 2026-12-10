import "@ui5/webcomponents/dist/Assets.js";
import "@ui5/webcomponents/dist/Table.js";
import "@ui5/webcomponents/dist/TableHeaderRow.js";
import "@ui5/webcomponents/dist/TableHeaderRowStatus.js";
import "@ui5/webcomponents/dist/TableHeaderCell.js";
import "@ui5/webcomponents/dist/TableRow.js";
import "@ui5/webcomponents/dist/TableRowStatus.js";
import "@ui5/webcomponents/dist/TableCell.js";
import "@ui5/webcomponents/dist/TableSelectionMulti.js";
import "@ui5/webcomponents/dist/TableRowAction.js";
import "@ui5/webcomponents-icons/dist/edit.js";
import "@ui5/webcomponents-icons/dist/delete.js";
import { setTheme } from "@ui5/webcomponents-base/dist/config/Theme.js";

const tables = document.querySelectorAll("[ui5-table]");
const table = document.getElementById("table");
const topRow = document.getElementById("top-row");
tables.forEach(table => {
	for (let index = 0; index < 6; index++) {
		const row = table.querySelector("[row-key=john]").cloneNode(true);
		row.setAttribute("row-key", `contact-${index + 1}`);
		row.children[0].textContent = `Contact ${index + 1}`;
		table.append(row);
	}
	table.addEventListener("focusin", event => {
		const element = event.composedPath()[0];
		requestAnimationFrame(() => {
			document.getElementById("announcement").textContent = `${element.id || element.localName}\n${document.getElementById("ui5-invisible-text")?.textContent || ""}`;
		});
	});
	table.addEventListener("row-action-click", event => {
		document.getElementById("action").textContent = `${event.detail.action.text}: ${event.detail.row.rowKey}`;
	});
});
document.getElementById("width").addEventListener("input", event => {
	document.querySelectorAll(".table-container").forEach(container => { container.style.width = `${event.target.value}px`; });
});
document.getElementById("theme").addEventListener("change", event => setTheme(event.target.value));
document.getElementById("overflow").addEventListener("change", event => {
	tables.forEach(table => { table.overflowMode = event.target.value; });
});
document.getElementById("toggle").addEventListener("click", event => {
	if (topRow.parentElement) {
		topRow.remove();
		event.target.textContent = "Restore top header row";
	} else {
		table.prepend(topRow);
		event.target.textContent = "Remove top header row";
	}
});
document.getElementById("status").addEventListener("header-click", () => { document.getElementById("action").textContent = "Status header activated"; });
