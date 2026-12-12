import html from '!!raw-loader!./sample.html';
import js from '!!raw-loader!./main.js';
import react from '!!raw-loader!./sample.tsx';

The 10,000 orders of this table have descriptions of different lengths, so every row has its own height. The orders are loaded from a simulated server in pages of 100. Until a page has arrived, its rows are shown as loading placeholders.

What the application does:

1. **Gives the table a height.** The rows scroll inside the table, here with `style="height: 400px"`.
2. **Tells the virtualizer about the rows.** `row-count` is the total number of rows. `estimated-row-height` is the expected height of a row, here 72 pixels. It is only a starting point: the virtualizer measures the rendered rows and estimates the others with their average height.
3. **Renders the requested rows.** On `range-change`, it renders the rows from `first` to `last` (exclusive) in ascending order, and sets the `position` of every row.
4. **Reuses the row elements.** Instead of removing rows and creating new ones, it keeps the row elements in the table and updates their `position` and content. This keeps momentum scrolling smooth on touch devices. The number of row elements only grows, so a few more rows than requested might be rendered. In React, the rows are keyed by their index within the rendered rows, not by their position.
5. **Shows placeholders for missing data.** Rows whose data has not arrived yet get the `loading` property. They are rendered with the estimated height, and they do not influence the estimate.

The visible rows stay in place when rows above them change their height, for example when their data arrives while you scroll.

<Editor html={html} js={js} react={react} />
