import TableCell from "./TableCell.js";
import type TableRow from "./TableRow.js";

export default function TableRowTemplate(this: TableRow, ariaColIndex: number = 1) {
	const OverflowButton = this._overflowButtonComponent;
	return (
		<>
			{ this._renderStatus &&
				<TableCell id="status-cell"
					data-excluded-from-navigation
					aria-hidden={true}
					role="none"
				>
					{ this._status && <slot name="status"></slot> }
				</TableCell>
			}

			{ this._hasSelector &&
				<TableCell id="selection-cell"
					aria-selected={this._isSelected}
					aria-colindex={ariaColIndex++}
					data-border-merged={this._firstVisibleCell?.merged ? "" : null}
					data-ui5-table-selection-cell
					data-ui5-acc-text=""
				>
					{ this._tableSelection!.renderRowSelectionCell(this) }
				</TableCell>
			}

			{ this.cells.flatMap((cell, index) => {
				if (cell._popin) {
					cell.role = null;
					cell.ariaColIndex = null;
					return [];
				}

				const role = index === 0 && cell.rowHeader ? "rowheader" : cell.ariaRole;
				if (!cell.role || cell.role === cell.ariaRole || cell.role === "rowheader") {
					cell.role = role;
				}
				cell.ariaColIndex = (cell.role === role) ? `${ariaColIndex++}` : null;
				return [<slot name={cell._individualSlot}></slot>];
			})}

			{ this._renderDummyCell && this._hasPopin &&
				<TableCell id="dummy-cell" role="none" aria-hidden={true} data-border-merged=""
					data-excluded-from-navigation="">
				</TableCell>
			}

			{ this._rowActionCount > 0 &&
				<TableCell id="actions-cell"
					aria-colindex={ariaColIndex++}
					data-ui5-acc-text={this._actionCellAccText}
				>
					{ this._flexibleActions.map(action => (
						<slot name={action._individualSlot}></slot>
					))}

					{ this._hasOverflowActions && OverflowButton &&
						<OverflowButton id="overflow"
							icon={this._overflowButtonIcon}
							design="Transparent"
							tooltip={this._overflowButtonTooltip}
							onClick={this._onOverflowButtonClick}
						></OverflowButton>
					}

					{ this._fixedActions.map(action => (
						<slot name={action._individualSlot}></slot>
					))}
				</TableCell>
			}

			{ this._renderNavigated &&
				<TableCell id="navigated-cell"
					data-excluded-from-navigation
					aria-hidden={true}
					role="none"
				>
					{ this.navigated && <div id="navigated"></div> }
				</TableCell>
			}

			{ this._renderDummyCell && !this._hasPopin &&
				<TableCell id="dummy-cell" role="none" aria-hidden={true} data-border-merged=""
					data-excluded-from-navigation="nofocus">
				</TableCell>
			}

			{ this._hasPopin &&
				<TableCell id="popin-cell"
					data-ui5-table-popin-cell
					aria-colindex={ariaColIndex++}
				>
					{ this._popinCells.map(cell => (
						<slot name={cell._individualSlot}></slot>
					))}
				</TableCell>
			}
		</>
	);
}
