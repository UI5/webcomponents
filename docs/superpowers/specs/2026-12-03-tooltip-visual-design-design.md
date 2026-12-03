# Tooltip Visual Design — Horizon Concept Alignment

Date: 2026-12-03
Branch: `tooltip-component`
Status: approved for implementation

## Goal

Align the `ui5-tooltip` bubble with the authoritative SAP Horizon
**Tooltip Visual Concept** (wiki page 5277024439), using the openui5 core
`sap.ui.core.tooltip.Tooltip` implementation as a corroborating reference.
Verify the result in Morning Horizon, Evening Horizon (dark), HCB and HCW.

## Authoritative spec (wiki "Metrics specification")

| Label | Element | Spec |
|-------|---------|------|
| A | Container | min-height `1.5rem`; corner-radius `0.25rem`; background `--sapIndicationColor_9_Background`; box-shadow `--sapContent_Lite_Shadow`; max-width `17rem`; wraps at max-width, follows viewport when narrower |
| B | L/R padding | `0 0.5rem` (top/bottom padding "comes for free" from the min-height) |
| C | Text label | color `--sapContent_ContrastTextColor`; font-family `--sapFontFamily`; font-size `--sapFontSmallSize`; font-weight `normal`; text-align left (LTR) / right (RTL) |
| — | Arrow | isosceles triangle `0.75rem × 0.375rem` |

Dark / HCB / HCW are, per the concept doc, "catered by the theming tokens
specified" — i.e. the same CSS variables resolve per theme; no hardcoded
per-theme values.

## Scope decision

**Arrow is explicitly OUT of scope** (user decision: "leave the arrow as is
for now"). The tooltip wraps `ui5-popover` and keeps the popover's existing
rotated-square arrow. No changes to `Popover.ts` / `PopoverTemplate.tsx` /
`Popover.css`; no new theming vars or CSS parts. The arrow geometry gap
(popover ~0.5×0.5rem rotated square vs. spec 0.75×0.375rem flat triangle) is
documented here and left for a future PR.

## What already matches (no change)

background `--sapIndicationColor_9_Background`, text `--sapContent_ContrastTextColor`,
radius `0.25rem`, shadow `--sapContent_Lite_Shadow`, max-width `17rem`,
min-height `1.5rem`, font-size `--sapFontSmallSize`. These are theme tokens,
so dark/HCB/HCW follow automatically.

## Changes (confined to `packages/main/src/themes/Tooltip.css`)

1. **Padding (A + B).** `.ui5-tooltip-popover::part(content)` padding
   `5px 0.5rem` → `0 0.5rem`. Text centered in the `1.5rem` min-height. For
   multi-line text the box grows with the content; confirm multi-line still has
   adequate vertical breathing room in the real-browser check and add minimal
   vertical pad only if visibly cramped.
2. **Text label (C).** On `.ui5-tooltip-text` add `font-family: var(--sapFontFamily)`,
   `font-weight: normal`, `text-align: start` (logical equivalent of the
   spec's left/right rule — auto-correct in RTL).

## Testing

- **Visual Cypress** (`cypress/specs/visuals/Tooltip.cy.tsx`): extend to assert
  the bubble renders across themes; screenshot single-line and multi-line.
- **Real-browser** (browser-e2e-tester subagent): Morning Horizon, Evening
  Horizon, HCB, HCW — confirm padding/centering, font weight, text alignment
  (incl. an RTL case), single + multi-line, and no regression of the existing
  bubble/arrow.
- No faked behaviour; exercise observable rendering only (no private internals).

## Risks

- `text-align: start` vs literal "left" — `start` is the correct logical
  choice and handles RTL; flagged and accepted.
- Multi-line vertical rhythm with `0 0.5rem` — mitigated by the browser check.
