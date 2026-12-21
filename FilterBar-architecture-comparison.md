# FilterBar — Architecture Comparison

Comparison of the two FilterBar / AdaptFiltersDialog branches, focused on general architecture
(not on tests or individual bug fixes).

- `filterbar-react-aligned`: **the app connects the parts**
- `filterbar-and-dialog-react-aligned`: **the FilterBar owns the dialog** (one extra commit on top of `filterbar-react-aligned`)

## 1. Two ownership models

### `filterbar-react-aligned`: the app connects the parts

```
App ──wires──> FilterBar          (shows items, fires toggle-filters)
 └──wires──> AdaptFiltersDialog   (reads the bar by id, works on items the app provides)
```

Two independent components. The app is the glue: it opens the dialog on `toggle-filters`, calls
`dialog.show(keyOrder)`, then applies the new order and visibility back to the bar.

### `filterbar-and-dialog-react-aligned`: the FilterBar owns the dialog

```
App ──> FilterBar ──owns──> AdaptFiltersDialog (internal, in shadow DOM)
            │  copies items into it, maps results back, re-fires events
            └─ hideAdaptFiltersDialog → falls back to the first model
```

One composite component. The bar manages the whole cycle, and the dialog is also still available on its own.

## 2. Comparison

| Aspect | App connects | FilterBar owns |
|---|---|---|
| Separation of concerns | ✅ Clean, each component does one job | ⚠️ The bar also coordinates the dialog |
| Coupling | ✅ Loose (only an id link) | ⚠️ Tight: the bar knows the dialog's internals (`_filterBarElement`, `show(keyOrder)`, event details) |
| Fiori / React model | ❌ React's FilterBar owns its dialog | ✅ Same model as React |
| App integration effort | ❌ Every app writes about 60 lines of glue | ✅ Works with no setup |
| Consistent behavior | ❌ Each app's glue can behave differently | ✅ One behavior, defined in the library |
| Who owns the data | ✅ One set of items, always the originals | ❌ Two sets of items (originals and copies) that must be kept in sync |
| Copying live DOM | ✅ None | ❌ `cloneNode` loses JS properties and the app's listeners, and the app's CSS can't reach the copies |
| Public API size | ✅ Small (about 6 events on the bar) | ❌ Large (about 18 events, 12 of them re-fired from the dialog) |
| Bundle size | ✅ Pay for the dialog only if you use it | ⚠️ The dialog always loads |
| Flexibility | ✅ Full | ✅ Full, through `hideAdaptFiltersDialog` |

## 3. Verdict

**The FilterBar-owns-dialog model (`filterbar-and-dialog-react-aligned`) is the better architecture.**

- In Fiori, a filter bar and its "Adapt Filters" dialog are one feature. A library component should
  provide the whole feature, not hand the coordination to every app.
- It matches the React FilterBar, which is the stated alignment target.
- It keeps the flexibility of the first model: `hideAdaptFiltersDialog` plus the standalone dialog.

**Its weak point is copying the items.** React can copy elements cheaply because they are just
descriptions. A web component copying live DOM nodes can't do that cleanly, and that one choice
causes the second set of items, the sync logic, and the lost properties and listeners.

## 4. Recommended target: keep the ownership, drop the copying

1. **Build the dialog's list from item data only.** Use label, key, group, visibility and order.
   No DOM copies for the list or groups views.
2. **Move the original controls instead of copying them.** While the dialog is open, temporarily move
   the *original* control nodes into the dialog, and move them back on close. On Cancel, restore the
   values captured when the dialog opened. That leaves one set of items, keeps the app's listeners
   and styles, and needs no syncing.
3. **Re-fire fewer events.** Expose a few meaningful bar-level events (for example
   `filters-dialog-save`, `-cancel`, `-open`, `-close`) with consistent naming. Leave the detailed
   ones (`reorder`, `filter-remove`, `filter-add`, `search`, ...) on the standalone dialog.
4. **Keep the standalone dialog** as the building block for custom setups (`hideAdaptFiltersDialog`).
5. **Load the dialog lazily** so apps using `hideAdaptFiltersDialog` don't pay for it.

**Summary:** build on `filterbar-and-dialog-react-aligned`, but replace copying with data-driven
rendering plus temporarily moving the original controls.
