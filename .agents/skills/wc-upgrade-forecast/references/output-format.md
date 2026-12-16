# Output format — wc-upgrade-forecast

Render the aggregated findings using this exact structure. Omit a section only if it
has no rows (e.g. no version requirements). Every `{{from_version}}` / `{{to_version}}`
placeholder is the user-supplied range. The report MUST state the exact source and
target versions.

## Classification taxonomy (used in the Migration Forecast table)

Classify every finding on two independent axes.

**Migration classification** — exactly one of:
- **Required** — removed, renamed, invalid, missing, or behaviour-breaking.
- **Deprecation cleanup** — still supported but deprecated.
- **Modernization** — optional newer API; the old API remains supported.
- **Unchanged** — verified valid in the target (goes to the Safe List, not the table).
- **Uncertain** — evidence or target-version applicability is incomplete.

**Change category** — exactly one of:
- **Breaking** — the app can fail to build, load, register a component, resolve a module, accept a value, or execute the affected API when left unchanged.
- **Non-breaking** — the app keeps working, but behaviour, appearance, accessibility, or maintainability may change, or an optional modernization is available.
- **Uncertain** — the evidence cannot establish whether the unchanged app will fail or merely change behaviour.

Do not infer the category from the classification: a removed import is Required / Breaking; a changed default is usually Modernization / Non-breaking; a deprecated API is normally Deprecation cleanup / Non-breaking unless the target release removed it.

## Report structure

````markdown
# Migration Forecast — UI5 Web Components {{from_version}} → {{to_version}}

**Scope:** <source file(s)> · **Source of truth:** <changelog/release notes for the range>

## Migration Forecast

| Change category | Priority | Component / API | Description | Current usage | Required action | Evidence |
|---|---|---|---|---|---|---|
…

## Safe List — No Action Needed

- `<element>` `<attr>` — verified unchanged between {{from_version}} and {{to_version}}
- …

## Before → After: [Component with the most findings]

```diff
…
```

## Version Requirements

- `<component>` requires {{to_version}} ≥ x.y.z
- …

## Notes

- Every row above cites a changelog/release-note entry within {{from_version}} → {{to_version}}. If no change data could be found for the range, this report is not produced.
- <remaining uncertainty, uncovered sub-ranges, or accepted non-breaking risks>
````

## Rules for the Migration Forecast table

- **Table-first.** The forecast table is the primary output; prose only in Notes.
- **Change category** uses Breaking / Non-breaking / Uncertain. Keep the migration classification (Required / Deprecation cleanup / Modernization / Uncertain) in the Description or Required action where it adds context.
- **Evidence** names the exact in-range changelog entry each row traces to. A row with no citable entry must be dropped (see SKILL.md step 5).
- **Required action** for Breaking rows should include a focused validation command where relevant — module resolution, literal-token scan, icon/asset existence, or a fresh browser-context smoke test. Record remaining uncertainty rather than guessing.
