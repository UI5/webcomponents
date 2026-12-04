# For now
- visual design (already handled) — DONE: padding 0 0.5rem, text centered in 1.5rem min-height, font-family/weight normal, text-align start. Matches wiki metrics.
- typescript errors in the test page — DONE: root cause was a stale packages/base/dist/.tsbuildinfobuild skipping .d.ts emit; fixed with tsc -b --force. Repo now 0 TS errors; dev server boots.
- make it bottom by default — DONE: Tooltip.placement default Top -> Bottom.
- make the title sample to use horizontaAlign=start — DONE: title sample uses horizontal-align="Start".
- close on scroll — DONE: document scroll (capture) dismisses the active tooltip; scroll inside the bubble / during a selection is ignored.
- there is a bug that context menu is disabled for invokers of the tooltip on desktop — DONE: contextmenu now only blocked during an active touch long-press (suppressedOpener === opener); desktop right-click keeps the native menu.
- huge tooltip is truncated even if there is place — DONE: removed the fixed -webkit-line-clamp:8; bubble grows to content up to max-height calc(100vh - 2rem), clipping only when it overflows.
- why we have scrollbar in the "Huge tooltip" sample — DONE: ::part(content) overflow:hidden + text overflow:hidden; no scrollbar, clips instead.
- when I try to select the text of the tooltip on mobile - it gets closed — DONE: a touchstart that begins inside the bubble cancels any pending close and never dismisses.
- the test page sloppy text — DONE: condensed headings/hints; kept the right-click/native-menu clarifications. Also added a theme switcher + Assets import so dark/HC render.

# Deferred to a follow-up PR
- Position the tooltip outside the target outline. Reference: openui5 commit dd021f3f518 "Calculate the opener focus outline" (now in ../openui5). Approach: perpendicular opener->tooltip gap = arrow protrusion + opener outline extent, where extent = getComputedStyle(opener).outlineWidth + outlineOffset, clamped >=0, 0 when outline-style:none. getBoundingClientRect ignores CSS outlines, so the extent must be folded into the gap separately; it's perpendicular only (the along-edge arrow offset stays raw protrusion). Our side needs Popover to accept an extra perpendicular gap (its only gap today is arrowOffset=ARROW_SIZE=8px in the 4 placement branches + max-size calcs) plus Tooltip computing + passing the extent. Several Popover changes -> own PR.

# For later (not implement yet)
- restyle the arrow to match the wiki design (isosceles triangle 0.75rem x 0.375rem). Needs Popover arrow geometry exposed as vars/parts; currently uses the wrapped ui5-popover's rotated-square arrow.
