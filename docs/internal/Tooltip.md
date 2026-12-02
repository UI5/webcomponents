# Tooltip

`ui5-tooltip` shows a short, non-interactive text near an element. The element it
describes points at the tooltip; the tooltip owns the visual and the accessible
description.

## API at a glance

```html
<button data-ui5-has-tooltip="t1" aria-describedby="t1">Save</button>
<ui5-tooltip id="t1">Save the document</ui5-tooltip>
```

- `data-ui5-has-tooltip="<id>"` on the opener marks the trigger and drives the gestures.
- `aria-describedby="<id>"` on the opener links the accessible description.
- `<ui5-tooltip id="<id>">text</ui5-tooltip>` holds the text, renders the popover, and is the `aria-describedby` target.

The association is a plain string id, so it works in React, any framework, and plain
HTML. UI5 components wire all three parts internally and expose a simple property:

```html
<ui5-button tooltip="Save the document">Save</ui5-button>
```

### `<ui5-tooltip>` surface

| Member | Default | Notes |
|---|---|---|
| child text | — | the text and the `aria-describedby` source |
| `placement` | `Top` | `Top` / `Bottom` / `Left` / `Right` |
| `horizontalAlign` | `Center` | popover horizontal alignment |
| `preventOnTouch` | `false` | opt out of the touch long-press (e.g. links keep their native menu) |
| `openTooltip()` / `closeTooltip()` / `isOpen()` | — | imperative control |

Opens on hover, keyboard focus and long-press; closes on Escape, activation, or when
the pointer/focus leaves. The open/close delay is a fixed 500ms; touch and Escape act
immediately.

## How it works

- **Opener-centric.** The opener names the tooltip; the tooltip holds no opener
  reference, so there is nothing to observe or tear down when the opener is removed —
  leak-proof.
- **One document-level listener set**, attached when the first `<ui5-tooltip>` connects
  and detached when the last disconnects. Each event resolves the opener via
  `event.composedPath()`, so openers inside a component's shadow root are found.
- **Hover-bridge.** The opener and its bubble form one hover region, so the pointer can
  move onto the bubble to read or select its text without it closing.
- **Accessibility.** `aria-describedby` references the `<ui5-tooltip>`; the host reflects
  `role="tooltip"` and is hidden via native `popover="manual"` (no layout footprint,
  promoted to the top layer when open). `aria-describedby` resolves the hidden node's
  text directly, so no `aria-label` mirror is needed.
- **Touch.** A long-press opens the tooltip; selection and the native callout are
  suppressed on the opener for the gesture so the tooltip wins. `preventOnTouch` keeps
  the native menu for openers like links.

## Why this design was chosen

Requirements: framework-agnostic, performant, lifecycle-reliable (never leaks or goes
stale), and `aria-describedby`-based.

The declarative attribute + `aria-describedby` model wins because it works from plain
HTML anywhere, needs no per-opener listeners or removal observers, and keeps a real
node for `aria-describedby` to target. The main alternatives were rejected:

- **`<ui5-tooltip opener="id">`** (the previous model) needs a removal observer that is
  load-bearing for memory safety; it misses ancestor-removal, reparenting and
  cross-shadow cases, so the leak returns.
- **Reusing native `title`** can't reliably suppress the native bubble, is string-only
  (no styling/placement/delay), and double-announces because `title` already feeds the
  accessible name.
- **Wrapper components** add a DOM node and are awkward across the UI5 shadow boundary.

Design points adopted from the ecosystem (MUI, Ant, React Aria, Radix, Vaadin): text-only
content, a `placement` enum, a fixed internal delay rather than a public property,
`role="tooltip"` with the text as the description, and "blur closes immediately". Vaadin
is the closest peer — a real `<vaadin-tooltip>` associated by id.

## Migration surface (native `title` today)

Shipping is staged: the `<ui5-tooltip>` primitive first, then replacing native `title`
across components. Roughly 37 components render a native `title` today and will migrate:

- **~21 expose a public `tooltip` property** (e.g. `ui5-button`, `ui5-link`,
  `ui5-select`, `ui5-switch`, `ui5-menu-item`, list/tree items, SideNavigation items).
  All realize it as a native `title` today.
- **~16 have no `tooltip` property** but render a native `title` directly (e.g.
  `ui5-icon`, `ui5-tag`, `ui5-calendar`/`ui5-daypicker`, `ui5-dialog`/`ui5-popover`
  resize handle, `ui5-busy-indicator`, `ui5-shellbar`, `ui5-user-menu`).
- Most are **interactive**; a handful are non-interactive/display-only
  (`ui5-avatar-badge`, `ui5-busy-indicator`, `ui5-user-menu`, `ui5-color-palette-item`),
  with `ui5-icon` and `ui5-tag` interactive only in a specific mode.

Non-interactive hosts need the closest review when migrating: their accessible name
often already equals the tooltip text, so adding `aria-describedby` would
double-announce. Such hosts set `data-ui5-has-tooltip` for the gesture but keep their
existing ARIA instead.

A raw native `title` an author writes on a UI5 host is left to the browser — not
hijacked or suppressed.
