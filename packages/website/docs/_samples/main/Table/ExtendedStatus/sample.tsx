import createReactComponent from "@ui5/webcomponents-base/dist/createReactComponent.js";
import TableClass from "@ui5/webcomponents/dist/Table.js";
import TableCellClass from "@ui5/webcomponents/dist/TableCell.js";
import TableHeaderCellClass from "@ui5/webcomponents/dist/TableHeaderCell.js";
import TableHeaderRowClass from "@ui5/webcomponents/dist/TableHeaderRow.js";
import TableHeaderRowStatusClass from "@ui5/webcomponents/dist/TableHeaderRowStatus.js";
import TableRowClass from "@ui5/webcomponents/dist/TableRow.js";
import TableRowStatusClass from "@ui5/webcomponents/dist/TableRowStatus.js";
import "@ui5/webcomponents-icons/dist/employee.js";
import "@ui5/webcomponents-icons/dist/money-bills.js";
import "@ui5/webcomponents-icons/dist/lead.js";
import "@ui5/webcomponents-icons/dist/pharmacy.js";

const Table = createReactComponent(TableClass);
const TableCell = createReactComponent(TableCellClass);
const TableHeaderCell = createReactComponent(TableHeaderCellClass);
const TableHeaderRow = createReactComponent(TableHeaderRowClass);
const TableHeaderRowStatus = createReactComponent(TableHeaderRowStatusClass);
const TableRow = createReactComponent(TableRowClass);
const TableRowStatus = createReactComponent(TableRowStatusClass);

function App() {
  return (
    <Table accessibleName="Workflow statuses">
      <TableHeaderRow slot="headerRow">
        <TableHeaderRowStatus slot="status" design="Extended" />
        <TableHeaderCell>Workflow step</TableHeaderCell>
        <TableHeaderCell>Status</TableHeaderCell>
      </TableHeaderRow>
      <TableRow>
        <TableRowStatus slot="status" value="Positive" text="Approved" />
        <TableCell>Purchase approval</TableCell>
        <TableCell>Semantic status with its default icon</TableCell>
      </TableRow>
      <TableRow>
        <TableRowStatus slot="status" value="Critical" text="Payment pending" icon="money-bills" />
        <TableCell>Invoice payment</TableCell>
        <TableCell>Semantic status with a custom icon</TableCell>
      </TableRow>
      <TableRow>
        <TableRowStatus slot="status" colorScheme="1" text="Employee onboarding" icon="employee" />
        <TableCell>Employee onboarding</TableCell>
        <TableCell>Indication color scheme 1</TableCell>
      </TableRow>
      <TableRow>
        <TableRowStatus slot="status" colorScheme="3" text="Payment processing" icon="money-bills" />
        <TableCell>Payment processing</TableCell>
        <TableCell>Indication color scheme 3</TableCell>
      </TableRow>
      <TableRow>
        <TableRowStatus slot="status" colorScheme="7" text="Sales qualification" icon="lead" />
        <TableCell>Sales qualification</TableCell>
        <TableCell>Indication color scheme 7</TableCell>
      </TableRow>
      <TableRow>
        <TableRowStatus slot="status" colorScheme="10" text="Pharmacy review" icon="pharmacy" />
        <TableCell>Pharmacy review</TableCell>
        <TableCell>Indication color scheme 10</TableCell>
      </TableRow>
    </Table>
  );
}

export default App;
