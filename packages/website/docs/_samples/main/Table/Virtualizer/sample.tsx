import { useEffect, useRef, useState } from "react";
import createReactComponent from "@ui5/webcomponents-base/dist/createReactComponent.js";
import TableClass from "@ui5/webcomponents/dist/Table.js";
import TableRowClass from "@ui5/webcomponents/dist/TableRow.js";
import TableCellClass from "@ui5/webcomponents/dist/TableCell.js";
import TableHeaderRowClass from "@ui5/webcomponents/dist/TableHeaderRow.js";
import TableHeaderCellClass from "@ui5/webcomponents/dist/TableHeaderCell.js";
import TableVirtualizerClass from "@ui5/webcomponents/dist/TableVirtualizer.js";
import TableSelectionMultiClass from "@ui5/webcomponents/dist/TableSelectionMulti.js";

const Table = createReactComponent(TableClass);
const TableRow = createReactComponent(TableRowClass);
const TableCell = createReactComponent(TableCellClass);
const TableHeaderRow = createReactComponent(TableHeaderRowClass);
const TableHeaderCell = createReactComponent(TableHeaderCellClass);
const TableVirtualizer = createReactComponent(TableVirtualizerClass);
const TableSelectionMulti = createReactComponent(TableSelectionMultiClass);

function getProduct(index: number) {
  return {
    key: `P${index}`,
    name: `Product ${index}`,
    dimensions: `${20 + (index * 7) % 80} x ${10 + (index * 3) % 40} cm`,
    weight: `${(1 + (index * 13) % 200) / 10} KG`,
    price: `${(10 + (index * 37) % 990).toFixed(2)} EUR`,
  };
}

function App() {
  const virtualizerRef = useRef<TableVirtualizerClass>(null);
  const [range, setRange] = useState({ first: 0, last: 0 });

  // The first range might have been requested before the event handler was attached.
  useEffect(() => {
    virtualizerRef.current?.reset();
  }, []);

  const positions = Array.from({ length: range.last - range.first }, (_, slot) => range.first + slot);

  return (
    <Table style={{ height: "300px" }} accessibleName="Products">
      <TableVirtualizer
        ref={virtualizerRef}
        slot="features"
        rowCount={1000}
        estimatedRowHeight={44}
        onRangeChange={(e: CustomEvent) => setRange(e.detail)}
      />
      {/* playground-fold */}
      <TableSelectionMulti slot="features" />
      <TableHeaderRow slot="headerRow" sticky={true}>
        <TableHeaderCell minWidth="150px">Product Name</TableHeaderCell>
        <TableHeaderCell>Dimensions</TableHeaderCell>
        <TableHeaderCell>Weight</TableHeaderCell>
        <TableHeaderCell horizontalAlign="Right">Price</TableHeaderCell>
      </TableHeaderRow>
      {/* playground-fold-end */}
      {positions.map((position, slot) => {
        const product = getProduct(position);
        // keyed by the slot, so that the row elements are reused for other products
        return (
          <TableRow key={slot} position={position} rowKey={product.key}>
            <TableCell>{product.name}</TableCell>
            <TableCell>{product.dimensions}</TableCell>
            <TableCell>{product.weight}</TableCell>
            <TableCell>{product.price}</TableCell>
          </TableRow>
        );
      })}
    </Table>
  );
}

export default App;
