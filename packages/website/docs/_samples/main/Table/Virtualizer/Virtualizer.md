import html from '!!raw-loader!./sample.html';
import js from '!!raw-loader!./main.js';
import react from '!!raw-loader!./sample.tsx';

Add the **Virtualizer** feature to render only the rows in the visible area of the table. This keeps tables with thousands of rows fast.

To virtualize a table:

- Give the table a height, for example `style="height: 300px"`. The rows scroll inside the table, in the `Scroll` and in the `Popin` overflow mode.
- Set `row-count` of the virtualizer to the total number of rows.
- Listen to the `range-change` event of the virtualizer, and render the rows from `first` (inclusive) to `last` (exclusive) in ascending order. Set the `position` of every row to its index, starting with 0.

Rows can have different heights. The virtualizer measures every rendered row, and estimates the height of the other rows with the average height. Set `estimated-row-height` to the typical row height, so that the scrollbar is accurate from the start, for example `44` for rows with one line of text. `overscan` defines how many pixels are rendered beyond the visible rows, to avoid empty areas during fast scrolling. The default of 400 pixels fits most tables.

Row elements can be reused for other rows: update their `position` and content. Render the rows within the `range-change` event handler if the data is available, as rows that are rendered later show a skeleton until then. If rows are inserted, removed or reordered, call `reset()`, because the measured heights belong to the row positions. Call `scrollToIndex()` to bring a row into view.

Group rows (`ui5-table-group-row`) are virtualized like the other rows: give them a `position` and count them in `row-count`.

**Note:** Only the rendered rows exist in the DOM. Functions that work with the rows in the DOM, such as "select all" of the `ui5-table-selection-multi`, the find function of the browser, or printing, only include the rendered rows.

### Migrating from rowHeight and extraRows

The experimental `row-height` and `extra-rows` properties are deprecated and will be removed in an upcoming release. Until then, they keep working:

- `row-height` becomes the initial height estimate. Rows are no longer forced to have this height.
- `extra-rows` is converted to pixels, by multiplying it with the row height estimate (or 45 pixels, the former default row height). The rows are then rendered mostly in the scrolling direction.

For example, replace `row-height="50" extra-rows="4"` with `estimated-row-height="50" overscan="200"`. If both the old and the new property are set, the new property is used.

<Editor html={html} js={js} react={react} />
