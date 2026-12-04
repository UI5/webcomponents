# ui5-tooltip — Verification & Known Gaps

Date: 2026-12-04
Branch: `tooltip-component`
References cross-checked: SAP Horizon **Tooltip Visual Concept** wiki, **openui5** core `sap.ui.core.tooltip.Tooltip`, and the **Tooltip Specification 1.0.0** Figma dev spec.

## Summary

The visual design and behaviors were verified in a real browser (Chromium) across
all four themes (Morning / Evening / HCB / HCW). **All 18 verification scenarios
pass.** Nothing is broken. Two pre-agreed gaps remain, each scheduled for its own
follow-up PR, plus two honest caveats below.

---

## Known gaps — deferred to separate PRs

### 1. Arrow shape (size) — SEPARATE PR
- **What:** The Horizon concept and the Figma component show the arrow as a **flat
  isosceles triangle, 0.75rem wide × 0.375rem tall**. Our tooltip currently reuses
  the wrapped `ui5-popover`'s arrow, which is a **rotated square** (~0.5 × 0.5rem,
  pointier/narrower).
- **Why deferred:** Matching the flat triangle requires exposing the Popover arrow
  geometry as theming vars and/or a CSS part — several Popover changes.
- **Reference:** wiki "Arrow" metric (0.75 × 0.375rem); Figma component set
  `10589:2682` (variants show the flat arrow in 8 positions).

### 2. Position outside the target's focus outline — SEPARATE PR
- **What:** The tooltip should sit at the opener's **focus outer contour** — i.e. the
  perpendicular opener→tooltip gap should be `arrow protrusion + the opener's outline
  extent`, so the arrow clears a focus ring. Today we delegate to `ui5-popover`, whose
  only perpendicular gap is a fixed `arrowOffset` (8px); `getBoundingClientRect`
  ignores CSS outlines, so the outline is not accounted for.
- **Why deferred:** Needs a new perpendicular-gap input on `ui5-popover` (its only gap
  today is `ARROW_SIZE` in the 4 placement branches + max-size calcs) plus the Tooltip
  computing the outline extent. Several Popover changes.
- **Reference:** openui5 commit `dd021f3f518` "Calculate the opener focus outline":
  `_getOpenerOutlineWidth()` = `getComputedStyle(opener).outlineWidth + outlineOffset`
  (clamped ≥ 0, 0 when `outline-style:none`); `_getGap()` = `arrowProtrusion +
  outlineWidth`, applied as the perpendicular gap only (the along-edge arrow offset
  stays raw protrusion).

---

## Other findings

### 3. `line-height` — RESOLVED (fixed in this session)
- Set to **14px** (`0.875rem`) with **5px top/bottom padding** (openui5). A single line fills
  the 1.5rem (24px) min-height and is **vertically centered** (equal 5px gap above/below the
  glyph). The Figma's literal 12px line-height was the contradictory part — it renders the
  glyph high (uneven top/bottom), so 14px is the correct reconciliation (matches openui5's
  visual result). Multi-line text stays tight and legible.

### 3b. Ellipsis truncation on vertical overflow — RESOLVED (fixed in this session)
- Previously, too-tall text clipped mid-line (plain `overflow:hidden`, no ellipsis). Now the
  component applies a **dynamic `-webkit-line-clamp`**: on open it measures the available
  height ÷ line-height and clamps to the number of whole lines that fit, so overflow
  truncates at a clean line boundary with an ellipsis — never mid-glyph, never scrolled.
  When the text fits, no clamp is applied and the full text shows. Guarded by Cypress tests.

### 4. max-width was lost, now RESTORED (fixed in this session)
- The bubble had stopped honoring its 17rem max-width (regressed a few commits ago when
  the inner-text display changed). Restored by putting `max-width: min(17rem, calc(100vw
  - 2rem))` on the **bubble box** (`.ui5-tooltip-popover`), matching openui5's placement
  of `max-width: 17rem` on the container. Guarded by a new Cypress test.

### 5. No `verticalAlign` property — NICE TO HAVE, LOW PRIORITY
- openui5's core Tooltip exposes `verticalAlign` (for `Begin`/`End` placements) alongside
  `horizontalAlign`; ours has `placement` + `horizontalAlign` only. Not required by the
  wiki concept and not reachable in the current demo. Low-priority API-parity item for a
  future PR. **Not broken.**

### 6. Truncate, not scroll — BY DESIGN, DONE PROPERLY
- openui5 scrolls a too-tall tooltip; we **truncate** (clip, no scrollbar). This is the
  new, intended behavior per the requirement — confirmed correct, not a gap.

---

## Caveats on the verification

- **Touch long-press not exercised in the real browser.** Playwright CLI has limited
  touch support, so the touch-to-open path (and mobile text-selection) were verified
  via Cypress unit tests, not the live browser. **Please confirm these on a real phone**
  using `http://10.102.42.56:8080/test/pages/Tooltip.html` (long-press to open; link
  keeps its native menu; bubble text selectable after open).
- **Dev-page theme console warning.** On the standalone test page, dark/HCB/HCW log
  `Theme [...] not registered for package [@ui5/webcomponents]`. This is a known
  dev-server limitation (theming assets come from `dist/`, components from `src/`); the
  CSS variables still resolve to the correct per-theme values (confirmed in the
  browser). It does **not** affect the component and does not appear in a production
  build. Not a tooltip defect.

---

## Confirmed working in the browser (all 4 themes)

Visual: background `#1d2d3e` / `--sapIndicationColor_9_Background`, text `#ffffff` /
`--sapContent_ContrastTextColor`, radius 4px, single-line 24px (1.5rem) height,
0.5rem L/R padding, **multi-line text evenly padded top/bottom (3px/3px)**, font
"72"/12px/weight 400/`text-align:start`. Dark = light-grey bubble, HCB = black,
HCW = white — all distinct.

Behavior: Bottom default placement (arrow up), title `horizontalAlign=Start`
left-aligned, ~500ms hover delay, keyboard focus opens + Escape closes, Enter/Space
(activation) closes, **close on page scroll**, hover bridge opener↔bubble, selectable
bubble text (stays open during selection), **desktop right-click keeps the native
context menu**, selection guard (no open while opener text is selected), **no
scrollbar — truncates on overflow**, link `prevent-on-touch` still opens on desktop
hover.
