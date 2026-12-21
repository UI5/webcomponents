# FilterBar — Architecture & API Reference

`ui5-filterbar`, `ui5-filterbar-item` and `ui5-adapt-filters-dialog` (all `@since 2.30.0`) are aligned to the
React Fiori `FilterBar` / `FilterGroupItem` API so the React wrapper can consume them directly.
The dialog stays a separate public component; the React wrapper hides it behind `FilterBar`.

Source: `FilterBar.ts`, `FilterBarItem.ts`, `AdaptFiltersDialog.ts` (+ `*Template.tsx`, `themes/*.css`).
Tests: `cypress/specs/FilterBar.cy.tsx`, `FilterBarItem.cy.tsx`, `AdaptFiltersDialog.cy.tsx`.

## 1. Components at a glance

| Component | Role |
|---|---|
| `ui5-filterbar` | Container: renders visible items, action buttons, search; owns an internal `ui5-adapt-filters-dialog`. |
| `ui5-filterbar-item` | One filter: a `label` + a slotted control. Carries visibility / grouping metadata. |
| `ui5-adapt-filters-dialog` | Lets users show/hide, remove, re-add and reorder filters. Works on its own copy of the items. |

## 2. `ui5-filterbar`

### Properties
| Property | Default | Purpose |
|---|---|---|
| `showBasicSearch` | `false` | Built-in search input (ignored when the `search` slot is populated). |
| `hideGoButton` | `false` | Hide the Go button. |
| `showRestoreOnFB` / `showClearOnFB` / `showResetButton` | `false` | Show Restore / Clear / Reset buttons. |
| `hideFilterConfiguration` | `false` | Hide the "Filters" button, which opens the filter configuration dialog. |
| `hideToggleFiltersButton` | `false` | Hide the toggle button ("Hide Filter Bar" / "Show Filter Bar") that collapses the filter area. |
| `hideToolbar` | `false` | Hide the whole button row. |
| `filterBarCollapsed` | `false` | Filter items are collapsed (hidden). Flipped by the toggle button; ignored when `hideToolbar` is set (items always show). |
| `considerGroupName` | `false` | Forwarded to the dialog; enables its Groups tab. |
| `hideAdaptFiltersDialog` | `false` | No internal dialog; the Filters button then only fires `filters-press` so the app can open its own UI. |
| `filterContainerWidth` | `"13.125rem"` | Width of each item, via CSS var `--_ui5_filterbar_item_width`. |
| `activeFiltersCount` | `-1` | `>= 0` is shown verbatim in the Filters button; `-1` derives it (see below). |
| `enableReordering` | `false` | Forwarded to the dialog, where it shows the Sort button. |

### Slots
`items` (default, `individualSlots`, `invalidateOnChildChange`), `header` (above the items), `search` (replaces the basic search).

### Events
- Own: `go`, `restore`, `clear`, `reset`, `search` `{value}`, `toggle-filters` `{visible}` (toggle button), `filters-press` (Filters button).
- Relayed from the internal dialog (details remapped to original items, see §5):
  `filters-dialog-save`, `filters-dialog-cancel`, `filters-dialog-filter`, `filters-dialog-selection-change`,
  `filters-dialog-open`, `after-filters-dialog-open`, `filters-dialog-close`, `filters-dialog-search`,
  `filters-dialog-reset`, `reorder`, `filter-remove`, `filter-add`.

### Methods
`go()` — fires `go` programmatically.

### Derived count
`_activeFilterCount` = `activeFiltersCount` if `>= 0`, else the number of items that are neither `hidden` nor `hiddenInFilterBar`.

## 3. `ui5-filterbar-item`

### Properties
`label`, `labelTooltip` (falls back to `label`), `filterKey`, `groupName` (`"default"` = ungrouped),
`groupOrder` (web-component only, no React equivalent), `hidden`, `hiddenInFilterBar`, `required`, `active`,
`getValue` / `setValue` (optional accessors for custom controls), `_adaptFiltersItem` (internal flag).

### Slots
`control` (default) — the filter control.

### Getters
- `effectiveKey` = `filterKey || _id`. The `_id` fallback is unstable across instances; a one-time warning is logged when `filterKey` is missing.
- `effectiveText` = `label`.

### Visibility rule
| State | In the FilterBar | In the dialog list |
|---|---|---|
| neither flag | shown | shown, checked |
| `hiddenInFilterBar` | hidden | shown, **unchecked** (can be re-enabled) |
| `hidden` | hidden | **not shown** (never cloned into the dialog) |

### Dual-mode layout
Inside the dialog the item is marked `_adaptFiltersItem` (reconciled to the `_adapt-filters-item` attribute in `onBeforeRendering`)
and switches from a stacked label/control layout to a horizontal row. A `hidden` item still renders in the dialog
via `:host([hidden][_adapt-filters-item])`.

## 4. `ui5-adapt-filters-dialog`

### Properties
Public: `open`, `considerGroupName`, `enableReordering` (shows the Sort button), `viewMode` (`"list" | "groups"`), `filterBar` (id of a linked FilterBar for standalone use).
Internal state: `_visibility`, `_itemOrder`, `_removedItems`, `_removedKeys`, `_searchValue`, `_editMode`, `_sortMode`, `_expandedGroups`, plus the open-time snapshots.

### Slots
`items` (default) — the filters being adapted; `availableFilters` — pool of filters that can be added.

### Events
`filters-dialog-save`, `filters-dialog-cancel` (`escPressed`), `filter`, `filters-dialog-selection-change`,
`filter-remove`, `filter-add`, `reorder`, `reset`, `filters-dialog-open`, `after-filters-dialog-open`,
`filters-dialog-close` (`closeTrigger`: `okButtonPressed` | `filterButtonPressed` | `cancelButtonPressed` | `escPressed` | `programmaticClose`),
`filters-dialog-search`.

### Methods
`show(keyOrder?)` opens in edit mode and takes the state snapshots. `close()` rolls back silently (no cancel event).

### Interaction model
- Edit mode shows remove buttons and the Add Filter row; sort mode (only reachable with `enableReordering`) shows drag handles; they are mutually exclusive.
- Escape / backdrop click are intercepted in `_handleDialogBeforeClose` and routed to `_handleCancel`.
- `_closingInternally` lets internal closes pass through that handler.
- Setting `open = false` from outside is detected in `onBeforeRendering` (`_renderedOpen && !open`) and rolled back like a cancel, firing `filters-dialog-close` with `programmaticClose`.
- `viewMode` is never written by the component for layout reasons: `_effectiveViewMode` (`considerGroupName ? viewMode : "list"`) drives rendering.

### Removal lifecycle (persistent `_removedKeys`)
- Clicking remove stages the item in `_removedItems` (session-local).
- OK / Filter call `_commitRemovedKeys()`, merging staged keys into `_removedKeys`, which **persists across open/close**.
- `_isRemovedKey` uses a lazy `_removedKeySet`; set it to `null` after **every** mutation of `_removedKeys` / `_removedItems`.
- Removed items are excluded from the list and offered only in the Add Filter combobox; `_restoreFilter(key)` brings one back.
- `_buildResultPayload()` excludes removed items from `selectedFilters` and forces their `visibilityMap` entry to `false`.
  Without that, the app's `hidden = !map[key]` would un-hide a just-removed filter. It runs **before** `_commitRemovedKeys()`.
- Re-slotting an item manually does not work (`individualSlots` makes the framework own the `slot` attribute); that is why removal is key-based.

### Pool items (`availableFilters`)
Promoted by `removeAttribute("slot")` when chosen in Add Filter; demoted back with `setAttribute("slot", "availableFilters")`.
`_showCalled` (set once by `show()`, never reset) prevents demoting pre-populated items before the first open.

### Reset / Cancel / Close
`show()` snapshots visibility, item order, removed keys and control state. Reset, Cancel, programmatic close and external `open=false`
all restore that full state (visibility, order, removed keys, controls, edit on / sort off).
**Ordering matters:** `_restoreControlsFromSnapshot()` runs first (pool items still in `items`), then `_demotePromotedPoolItems()`.
Cancel and Reset report only keys from the open-time snapshot, so pool items that are still in `items` (async slot update) are excluded.

### Groups view
`_groupedFilters` returns `{ id, label, items }[]`. The ungrouped bucket has id `"default"` and the localized label
(`ADAPT_FILTERS_DIALOG_UNGROUPED`, "Basic"); expand/collapse state is keyed by `id`, so an explicit group named "Basic" cannot collide with it.
Group order: "Basic" first, then `groupOrder`, then name. Group-header rows carry `data-group-header` and are skipped by drag/move handlers.

## 5. Event flow (FilterBar ↔ app ↔ dialog)

1. **Open.** Filters button → `_handleFiltersPress` fires `filters-press` and, unless `hideAdaptFiltersDialog`, calls `_openAdaptFiltersDialog()`. (The separate toggle button only collapses/expands the bar and fires `toggle-filters`.) Opening:
   remove old clones (`:scope > [ui5-filterbar-item]`), clone every non-`hidden` item into the dialog with `filter-key = effectiveKey`
   (and copy the JS-only `getValue`/`setValue`, which `cloneNode` doesn't carry), set `dialog._filterBarElement = this`,
   snapshot the key order, `await renderFinished()`, then `dialog.show(keyOrder)`.
2. **Sync in.** `show()` copies control values from the bar's items into the clones (`_syncControlsFromFilterBar`) and reads visibility from the bar.
3. **OK / Filter.** Controls are copied back (`_syncControlsToFilterBar`), `filter-remove` fires per removed item, then the save/filter event.
4. **Apply.** `FilterBar._applyDialogResult`: sets `hiddenInFilterBar = !visibilityMap[key]`,
   reorders the DOM (`appendChild`, only if the order changed), and remaps `selectedFilters` from clones to the original items before relaying.
5. **Cancel / selection-change / filter-remove.** Details are remapped from clones to originals; the bar's own items are not touched.

Standalone use: give the dialog its own item copies and set `filter-bar="<id>"`; the same sync runs against the linked bar's items (matched by `filterKey` property, not a CSS selector, so special characters are safe).

## 6. CSS architecture
- `FilterBar.css`: flex row of fixed-width items (`--_ui5_filterbar_item_width`), buttons pushed to the end with `margin-left: auto`.
- `FilterBarItem.css`: stacked layout by default; `:host([_adapt-filters-item])` switches to a label/control row (label width `--_ui5_filterbar_item_label_width`).
- `AdaptFiltersDialog.css`: fixed `45rem × 55rem` dialog (full screen below 600px). Flex chain
  Dialog `::part(content)` → TabContainer → `.ui5-adapt-filters-tab-body` → scrolling `.ui5-adapt-filters-list` + pinned `.ui5-adapt-filters-add-row`.
  The footer is a plain `<div slot="footer">` (not `<Bar>`) to avoid the Dialog's footer border.

## 7. Known gaps
- The pool (`availableFilters`) exists only on the dialog: `FilterBar` has no slot for it, so removed filters are re-added from the dialog's removed list, and pool items are a standalone-dialog feature.
- `effectiveKey` falls back to the unstable `_id` without `filterKey`; always set it.
- The app is responsible for token state: the components no longer remove tokens on `token-delete`.
- `FilterBar` reorders its own children on save (DOM mutation of app-provided items).
- Both List and Groups tabs render `.ui5-adapt-filter-item` into the DOM; scope list-count assertions with `:not(.ui5-adapt-filter-item-grouped)`.
- React's `showGoOnFB` is `hideGoButton` here: boolean properties must default to `false` (enforced by the API manifest generator).

## 8. Testing
```bash
cd packages/fiori
yarn test:cypress:single cypress/specs/FilterBar.cy.tsx
yarn test:cypress:single cypress/specs/FilterBarItem.cy.tsx
yarn test:cypress:single cypress/specs/AdaptFiltersDialog.cy.tsx
```
After editing `src/i18n/messagebundle.properties` run `yarn generate`. Lint with `yarn lint` (there is no `lintfix` script).
Also run `yarn generateCEM`: the API manifest validation catches problems lint, tsc and the specs do not.
