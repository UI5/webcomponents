import "@ui5/webcomponents/dist/Table.js";
import "@ui5/webcomponents/dist/TableRow.js";
import "@ui5/webcomponents/dist/TableCell.js";
import "@ui5/webcomponents/dist/TableHeaderRow.js";
import "@ui5/webcomponents/dist/TableHeaderCell.js";
import "@ui5/webcomponents/dist/TableVirtualizer.js";
import "@ui5/webcomponents/dist/Tag.js";

const table = document.getElementById("table");
const virtualizer = document.getElementById("virtualizer");
const rowTemplate = document.getElementById("row-template");

const PAGE_SIZE = 100;
const SENTENCES = [
	"Office supplies for the regional sales team, including paper, envelopes and printer cartridges.",
	"Please deliver the order to the reception of building B during regular working hours.",
	"The customer asked to combine this order with the next monthly delivery to reduce shipping costs.",
	"Two of the packages contain fragile goods and must be transported upright.",
	"The invoice is sent separately once all items have been delivered and checked.",
];
const STATUSES = [["Delivered", "Positive"], ["Pending", "Critical"], ["In process", "Information"]];

const pages = new Map(); // page index -> orders of the page, empty while the page is loading
const rows = []; // row elements, reused for other orders
let range = { first: 0, last: 0 };

function createOrder(index) {
	const [status, design] = STATUSES[index % STATUSES.length];
	return {
		id: `SO-${100000 + index}`,
		description: SENTENCES.slice(0, 1 + (index * 7) % SENTENCES.length).join(" "),
		status,
		design,
		amount: `${(25 + (index * 3719) % 10000 / 100).toFixed(2)} EUR`,
	};
}

// Simulates a server that returns a page of orders after a short delay.
function fetchPage(page) {
	return new Promise(resolve => {
		setTimeout(() => {
			const orders = [];
			for (let index = page * PAGE_SIZE; index < (page + 1) * PAGE_SIZE; index++) {
				orders.push(createOrder(index));
			}
			resolve(orders);
		}, 300);
	});
}

function render() {
	// The row elements stay in the table and get the data of other orders. The number of row elements
	// only grows, so that no row is removed while scrolling. This keeps momentum scrolling smooth on touch devices.
	const count = Math.min(virtualizer.rowCount, Math.max(rows.length, range.last - range.first));
	const first = Math.max(0, Math.min(range.first, virtualizer.rowCount - count));
	while (rows.length < count) {
		rows.push(table.appendChild(rowTemplate.content.firstElementChild.cloneNode(true)));
	}

	rows.forEach((row, slot) => {
		const index = first + slot;
		const page = Math.floor(index / PAGE_SIZE);
		if (!pages.has(page)) {
			pages.set(page, []);
			fetchPage(page).then(orders => {
				pages.set(page, orders);
				render();
			});
		}

		const order = pages.get(page)[index % PAGE_SIZE];
		row.position = index;
		// rows without data are placeholders with the estimated row height
		row.loading = !order;
		if (order) {
			row.querySelector("[data-field=id]").textContent = order.id;
			row.querySelector("[data-field=description]").textContent = order.description;
			row.querySelector("[data-field=status]").textContent = order.status;
			row.querySelector("[data-field=status]").design = order.design;
			row.querySelector("[data-field=amount]").textContent = order.amount;
		}
	});
}

virtualizer.addEventListener("range-change", event => {
	range = event.detail;
	render();
});

// The first range might have been requested before the listener was added.
virtualizer.reset();
