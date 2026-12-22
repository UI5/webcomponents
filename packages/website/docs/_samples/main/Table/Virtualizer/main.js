import "@ui5/webcomponents/dist/Table.js";
import "@ui5/webcomponents/dist/TableRow.js";
import "@ui5/webcomponents/dist/TableCell.js";
import "@ui5/webcomponents/dist/TableHeaderRow.js";
import "@ui5/webcomponents/dist/TableHeaderCell.js";
import "@ui5/webcomponents/dist/TableVirtualizer.js";
import "@ui5/webcomponents/dist/TableSelectionMulti.js";

const table = document.getElementById("table");
const virtualizer = document.getElementById("virtualizer");
const rowTemplate = document.getElementById("row-template");
const rows = [];

function getProduct(index) {
	return {
		key: `P${index}`,
		name: `Product ${index}`,
		dimensions: `${20 + (index * 7) % 80} x ${10 + (index * 3) % 40} cm`,
		weight: `${(1 + (index * 13) % 200) / 10} KG`,
		price: `${(10 + (index * 37) % 990).toFixed(2)} EUR`,
	};
}

// Render the requested rows. The row elements are reused for other products.
virtualizer.addEventListener("range-change", event => {
	const { first, last } = event.detail;
	while (rows.length < last - first) {
		rows.push(table.appendChild(rowTemplate.content.firstElementChild.cloneNode(true)));
	}
	while (rows.length > last - first) {
		rows.pop().remove();
	}
	rows.forEach((row, slot) => {
		const product = getProduct(first + slot);
		row.position = first + slot;
		row.rowKey = product.key;
		row.querySelectorAll("[data-field]").forEach(cell => {
			cell.textContent = product[cell.dataset.field];
		});
	});
});

// The first range might have been requested before the listener was added.
virtualizer.reset();
