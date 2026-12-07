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
| `placement` | `Bottom` | `Top` / `Bottom` / `Start` / `End` |
| `horizontalAlign` | `Center` | horizontal alignment for `Top` / `Bottom` placements |
| `verticalAlign` | `Center` | vertical alignment for `Start` / `End` placements |
| `preventOnTouch` | `false` | opt out of the touch long-press (e.g. links keep their native menu) |
| `open` | `false` | boolean property; set `true`/`false` to show/hide, read for state (like `ui5-popover`) |
| `open` / `close` events | — | fired after the tooltip opens / closes |

Opens on hover, keyboard focus and long-press; closes on Escape, activation, page
scroll, or when the pointer/focus leaves. The open/close delay is a fixed 500ms; touch
and Escape act immediately.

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

## Scope

This covers the `<ui5-tooltip>` primitive itself (component, eventing, accessibility).
Replacing the native `title` across existing components is staged as a separate
follow-up: those components set `data-ui5-has-tooltip` for the gesture and keep their
existing ARIA where the accessible name already equals the tooltip text (so it is not
announced twice). A raw native `title` an author writes on a UI5 host is left to the
browser — not hijacked or suppressed.
