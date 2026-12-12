import { useEffect, useRef, useState } from "react";
import createReactComponent from "@ui5/webcomponents-base/dist/createReactComponent.js";
import TableClass from "@ui5/webcomponents/dist/Table.js";
import TableRowClass from "@ui5/webcomponents/dist/TableRow.js";
import TableCellClass from "@ui5/webcomponents/dist/TableCell.js";
import TableHeaderRowClass from "@ui5/webcomponents/dist/TableHeaderRow.js";
import TableHeaderCellClass from "@ui5/webcomponents/dist/TableHeaderCell.js";
import TableVirtualizerClass from "@ui5/webcomponents/dist/TableVirtualizer.js";
import TagClass from "@ui5/webcomponents/dist/Tag.js";

const Table = createReactComponent(TableClass);
const TableRow = createReactComponent(TableRowClass);
const TableCell = createReactComponent(TableCellClass);
const TableHeaderRow = createReactComponent(TableHeaderRowClass);
const TableHeaderCell = createReactComponent(TableHeaderCellClass);
const TableVirtualizer = createReactComponent(TableVirtualizerClass);
const Tag = createReactComponent(TagClass);

const ROW_COUNT = 10000;
const PAGE_SIZE = 100;
const SENTENCES = [
  "Office supplies for the regional sales team, including paper, envelopes and printer cartridges.",
  "Please deliver the order to the reception of building B during regular working hours.",
  "The customer asked to combine this order with the next monthly delivery to reduce shipping costs.",
  "Two of the packages contain fragile goods and must be transported upright.",
  "The invoice is sent separately once all items have been delivered and checked.",
];
const STATUSES = [["Delivered", "Positive"], ["Pending", "Critical"], ["In process", "Information"]] as const;

type Order = { id: string, description: string, status: string, design: typeof STATUSES[number][1], amount: string };

function createOrder(index: number): Order {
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
function fetchPage(page: number): Promise<Order[]> {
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

function App() {
  const virtualizerRef = useRef<TableVirtualizerClass>(null);
  const requestedPages = useRef(new Set<number>());
  const [pages, setPages] = useState(new Map<number, Order[]>());
  const [range, setRange] = useState({ first: 0, count: 0 });

  // The first range might have been requested before the event handler was attached.
  useEffect(() => {
    virtualizerRef.current?.reset();
  }, []);

  // The number of rows only grows, so that React reuses the row elements instead of removing them.
  const onRangeChange = (e: CustomEvent) => {
    const { first, last } = e.detail;
    setRange(current => {
      const count = Math.min(ROW_COUNT, Math.max(current.count, last - first));
      return { first: Math.max(0, Math.min(first, ROW_COUNT - count)), count };
    });
  };

  useEffect(() => {
    for (let page = Math.floor(range.first / PAGE_SIZE); page * PAGE_SIZE < range.first + range.count; page++) {
      if (!requestedPages.current.has(page)) {
        requestedPages.current.add(page);
        fetchPage(page).then(orders => setPages(current => new Map(current).set(page, orders)));
      }
    }
  }, [range]);

  return (
    <Table style={{ height: "400px" }} accessibleName="Sales orders">
      <TableVirtualizer
        ref={virtualizerRef}
        slot="features"
        rowCount={ROW_COUNT}
        estimatedRowHeight={72}
        onRangeChange={onRangeChange}
      />
      <TableHeaderRow slot="headerRow" sticky={true}>
        <TableHeaderCell width="7rem">Order</TableHeaderCell>
        <TableHeaderCell minWidth="12rem">Description</TableHeaderCell>
        <TableHeaderCell width="7rem">Status</TableHeaderCell>
        <TableHeaderCell width="8rem" horizontalAlign="End">Amount</TableHeaderCell>
      </TableHeaderRow>
      {Array.from({ length: range.count }, (_, slot) => {
        const position = range.first + slot;
        const order = pages.get(Math.floor(position / PAGE_SIZE))?.[position % PAGE_SIZE];
        // keyed by the slot, so that the row elements are reused for other orders
        return (
          <TableRow key={slot} position={position} loading={!order}>
            <TableCell>{order?.id}</TableCell>
            <TableCell>{order?.description}</TableCell>
            <TableCell><Tag design={order?.design} hideStateIcon={true}>{order?.status}</Tag></TableCell>
            <TableCell>{order?.amount}</TableCell>
          </TableRow>
        );
      })}
    </Table>
  );
}

export default App;
