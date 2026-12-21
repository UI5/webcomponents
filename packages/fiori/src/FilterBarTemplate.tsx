import Button from "@ui5/webcomponents/dist/Button.js";
import Icon from "@ui5/webcomponents/dist/Icon.js";
import Input from "@ui5/webcomponents/dist/Input.js";
import AdaptFiltersDialog from "./AdaptFiltersDialog.js";
import "@ui5/webcomponents-icons/dist/search.js";
import type FilterBar from "./FilterBar.js";

export default function FilterBarTemplate(this: FilterBar) {
	return (
		<div
			class="ui5-filterbar-root"
			role="search"
			aria-label={this._filtersButtonText}
			style={{ "--_ui5_filterbar_item_width": this.filterContainerWidth }}
		>
			{this.header.length > 0 && <div class="ui5-filterbar-header">
				<slot name="header"></slot>
			</div>}
			<div class="ui5-filterbar-items">
				{
					this.search.length > 0
						? <div class="ui5-filterbar-basic-search">
							<slot name="search"></slot>
						</div>
						: this.showBasicSearch && <div class="ui5-filterbar-basic-search">
							<Input placeholder={this._searchPlaceholder} onInput={this._handleSearch}>
								<Icon name="search" slot="icon" />
							</Input>
						</div>
				}
				{ (this.hideToolbar || !this.filterBarCollapsed) && this.items.filter(item => !item.hidden && !item.hiddenInFilterBar).map(item => <div class="ui5-filterbar-item" data-in-filter-bar="true">
					<slot name={item._individualSlot}></slot>
				</div>)}
				{!this.hideToolbar && <div class="ui5-filterbar-buttons">
					{!this.hideGoButton && <Button design="Emphasized" onClick={this._handleGoPress}>{this._goButtonText}</Button>}
					{this.showClearOnFB && <Button design="Transparent" onClick={this._handleClearPress}>{this._clearButtonText}</Button>}
					{this.showRestoreOnFB && <Button design="Transparent" onClick={this._handleRestorePress}>{this._restoreButtonText}</Button>}
					{this.showResetButton && <Button design="Transparent" onClick={this._handleResetPress}>{this._resetButtonText}</Button>}
					{!this.hideToggleFiltersButton && <Button class="ui5-filterbar-toggle-button" design="Transparent" accessibilityAttributes={{ expanded: !this.filterBarCollapsed }} onClick={this._handleToggleFilters}>{this._toggleFiltersButtonText}</Button>}
					{!this.hideFilterConfiguration && <Button class="ui5-filterbar-filters-button" design="Transparent" onClick={this._handleFiltersPress}>{this._filtersButtonText}{this._activeFilterCount > 0 ? ` (${this._activeFilterCount})` : ""}</Button>}
				</div>}
			</div>
			{!this.hideAdaptFiltersDialog && <AdaptFiltersDialog
				considerGroupName={this.considerGroupName}
				enableReordering={this.enableReordering}
				onFiltersDialogSave={this._handleInternalDialogSave}
				onFiltersDialogCancel={this._handleInternalDialogCancel}
				onFilter={this._handleInternalDialogFilter}
				onFiltersDialogSelectionChange={this._handleInternalDialogSelectionChange}
				onFiltersDialogOpen={this._handleInternalDialogOpen}
				onAfterFiltersDialogOpen={this._handleInternalDialogAfterOpen}
				onFiltersDialogClose={this._handleInternalDialogClose}
				onFiltersDialogSearch={this._handleInternalDialogSearch}
				onReorder={this._handleInternalDialogReorder}
				onFilterRemove={this._handleInternalDialogFilterRemove}
				onFilterAdd={this._handleInternalDialogFilterAdd}
				onReset={this._handleInternalDialogReset}
			/>}
		</div>
	);
}
