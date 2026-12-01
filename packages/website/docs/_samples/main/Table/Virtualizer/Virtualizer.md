import html from '!!raw-loader!./sample.html';
import js from '!!raw-loader!./main.js';
import react from '!!raw-loader!./sample.tsx';

Enhance your table with virtualization capabilities by incorporating the **Virtualizer** feature.

Give the table a defined height. Both `Scroll` and `Popin` overflow modes use the same internal scroll viewport when a virtualizer is present. Pop-in columns can change row heights; the virtualizer measures the complete row after layout.

Group headers (`ui5-table-group-row`) can be included in the virtualized range. Give every group header its own `position` and include it in `row-count`, alongside data rows. Render both types in contiguous, ascending order. The application supplies the group headers; virtualization does not insert missing group context or make headers sticky.

Up/Down navigation focuses the group header itself and preserves the data-cell column when continuing to a data row, just like a non-virtualized table.

For effective table virtualization, the `range-change` event with its `first` (inclusive) and `last` (exclusive) parameters determines which rows need to be rendered. To ensure proper virtualization, you must set the following attributes:

- `row-count` for the `TableVirtualizer`: This attribute specifies the total number of rows in the table. It helps the virtualizer determine the number of rows to manage.

- `estimated-row-height` for the `TableVirtualizer` (optional): Rows can have different heights. The heights are measured when the rows are rendered, and rows that have not been rendered yet are estimated. A good estimate makes the scrollbar accurate from the start.

- `position` for the `TableRow`: This attribute determines the position of each row within the table. Proper positioning ensures that rows are rendered in the correct location when the user scrolls. The rows must be rendered in ascending order. Row elements can be reused for other positions.

Rows whose data is still loading can be rendered as placeholders by setting the `loading` property of the `TableRow`. Keep the cells of loading rows (their content can be empty). The row has the estimated row height, and its height does not affect the estimation.

### Migrating the experimental properties

`rowHeight` (`row-height`) and `extraRows` (`extra-rows`) remain available as deprecated aliases for a short migration period and will be removed in an upcoming release. Instead use `estimatedRowHeight` and `overscan`.

- `rowHeight` supplies an initial estimate, not a fixed height. Explicit `estimatedRowHeight` takes precedence, even when set to 44.
- `extraRows` is multiplied by the configured `estimatedRowHeight`, otherwise `rowHeight`, otherwise the legacy 45px default. Explicit `overscan` takes precedence, including 0 or 400. The converted buffer uses the new directional behavior, not the old symmetric row count.
- With neither old nor new input supplied, the effective defaults remain a 44px initial estimate and 400px overscan. Unset input properties are `undefined`; removing an attribute or setting its property to `undefined` restores the fallback behavior.

For example, `row-height="50" extra-rows="4"` maps to an initial 50px estimate and 200px overscan. Migrate it to `estimated-row-height="50" overscan="200"`. `extra-rows="4"` alone uses 180px overscan.

By setting these attributes and handling the `range-change` event properly, the `TableVirtualizer` can efficiently manage and render only the rows that are visible when the user scrolls.

<Editor html={html} js={js} react={react} />
