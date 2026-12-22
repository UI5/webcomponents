import createReactComponent from "@ui5/webcomponents-base/dist/createReactComponent.js";
import TableClass from "@ui5/webcomponents/dist/Table.js";
import TableHeaderRowClass from "@ui5/webcomponents/dist/TableHeaderRow.js";
import TableHeaderCellClass from "@ui5/webcomponents/dist/TableHeaderCell.js";
import TableRowClass from "@ui5/webcomponents/dist/TableRow.js";
import TableCellClass from "@ui5/webcomponents/dist/TableCell.js";
import TableSelectionMultiClass from "@ui5/webcomponents/dist/TableSelectionMulti.js";

const Table = createReactComponent(TableClass);
const TableHeaderRow = createReactComponent(TableHeaderRowClass);
const TableHeaderCell = createReactComponent(TableHeaderCellClass);
const TableRow = createReactComponent(TableRowClass);
const TableCell = createReactComponent(TableCellClass);
const TableSelectionMulti = createReactComponent(TableSelectionMultiClass);

function App() {
  return (
    <Table accessibleName="Contacts" overflowMode="Scroll" style={{ height: "18rem" }}>
      <TableSelectionMulti slot="features" />
      <TableHeaderRow slot="groupHeaderRow">
        <TableHeaderCell colspan={2}>Name</TableHeaderCell>
        <TableHeaderCell aria-hidden="true" />
        <TableHeaderCell colspan={2}>Activity</TableHeaderCell>
      </TableHeaderRow>
      <TableHeaderRow slot="headerRow" sticky>
        <TableHeaderCell width="200px" popinText="First Name (Name)">First Name</TableHeaderCell>
        <TableHeaderCell width="200px" popinText="Last Name (Name)">Last Name</TableHeaderCell>
        <TableHeaderCell width="100px">Age</TableHeaderCell>
        <TableHeaderCell width="150px" popinText="Visits (Activity)">Visits</TableHeaderCell>
        <TableHeaderCell width="150px" popinText="Status (Activity)">Status</TableHeaderCell>
      </TableHeaderRow>
      <TableRow rowKey="john">
        <TableCell>John</TableCell>
        <TableCell>Doe</TableCell>
        <TableCell>13</TableCell>
        <TableCell>124</TableCell>
        <TableCell>Single</TableCell>
      </TableRow>
      <TableRow rowKey="jane">
        <TableCell>Jane</TableCell>
        <TableCell>Smith</TableCell>
        <TableCell>35</TableCell>
        <TableCell>48</TableCell>
        <TableCell>Married</TableCell>
      </TableRow>
    </Table>
  );
}

export default App;
