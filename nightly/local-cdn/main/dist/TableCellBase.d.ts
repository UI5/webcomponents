import UI5Element from "@ui5/webcomponents-base/dist/UI5Element.js";
import type { DefaultSlot } from "@ui5/webcomponents-base/dist/UI5Element.js";
import type I18nBundle from "@ui5/webcomponents-base/dist/i18nBundle.js";
import type TableCellHorizontalAlign from "./types/TableCellHorizontalAlign.js";
/**
 * @class
 * A class to serve as a foundation for the `TableCell` and `TableHeaderCell` classes.
 * @constructor
 * @abstract
 * @extends UI5Element
 * @since 2.0.0
 * @public
 */
declare abstract class TableCellBase extends UI5Element {
    /**
     * Defines the content of the component.
     *
     * @public
     */
    content: DefaultSlot<Node>;
    /**
     * Determines the horizontal alignment of table cells.
     *
     * @default undefined
     * @public
     */
    horizontalAlign?: `${TableCellHorizontalAlign}`;
    _popin: boolean;
    _popinHidden: boolean;
    /**
     * Defines whether the cell identifies its row for assistive technologies.
     * Set this on both the column header and the corresponding cells in each row.
     *
     * When the table's `overflowMode` is `Scroll`,
     * it stays visible while the table is scrolled horizontally on viewports at least 600px wide.
     * A divider is shown at its inline end only while the table is scrolled away from the inline start.
     * On smaller viewports, it scrolls with the other data columns.
     *
     * **Note:** Only the first data column can be a row header, excluding selection and status columns.
     * Setting this property on cells in other columns has no effect.
     *
     * @default false
     * @since 2.30.0
     * @private
     */
    rowHeader: boolean;
    get ariaRole(): string;
    static i18nBundle: I18nBundle;
    onEnterDOM(): void;
    getFocusDomRef(): this;
    isTableCellBase(): boolean;
}
export default TableCellBase;
