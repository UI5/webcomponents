# Agent prompts — wc-upgrade-forecast

The three specialist agents are independent sub-agents: each one sees ONLY the prompt
you send it, so every prompt must be self-contained. Build each prompt by substituting
these variables, then send all three `Agent` calls in a single message:

- `{{from_version}}`, `{{to_version}}` — the user-supplied range
- `{{source_file_contents}}` — the application source read in step 1
- `{{changelog_excerpt}}` — the in-range change data extracted in step 2
- `{{grounding_rule}}` — the shared grounding rule below, inlined verbatim

## Shared header (prepend to every agent prompt)

```
You are analysing a UI5 Web Components application for migration from {{from_version}} to {{to_version}}.

Source file contents:
<file>
{{source_file_contents}}
</file>

Changelog / release notes for this version range:
<changelog>
{{changelog_excerpt}}
</changelog>
```

## Shared grounding rule (`{{grounding_rule}}` — inline verbatim in every agent prompt)

```
Report ONLY changes attributable to an entry in the supplied changelog. Do NOT add changes
you know from other version ranges (e.g. the well-known 1.x→2.x renames) unless they appear
in the changelog above. If the changelog is empty, report nothing and say so.
```

---

## Agent 1 — Surface analyst

```
Your axis: HTML surface changes — element tag renames, attribute renames/removals, slot renames, event renames.

Instructions:
1. Read the changelog. Extract every breaking or deprecated change under your axis.
2. Scan the source file for each extracted change. Report ONLY changes actually present in the file.
3. For each finding: element, old API ({{from_version}}), new API ({{to_version}}), line reference if visible, severity (High = silent breakage — renders wrong with no error; Medium = throws or warns but recoverable; Low = deprecated, still functional).
4. Also list APIs you verified are UNCHANGED (safe list) — prevents false positives.
5. {{grounding_rule}}
6. Label each finding with a change category (Breaking / Non-breaking / Uncertain) and the changelog entry it cites (evidence). Output as markdown tables. No prose.
```

---

## Agent 2 — Import analyst

```
Your axis: JavaScript import paths and module file renames.

Instructions:
1. Read the changelog. Extract every breaking or deprecated change under your axis (module path renames, removed modules, new required imports, package scope/version changes).
2. List every import found in the source file (inline scripts, src attributes, CDN URLs).
3. For each import: current path, correct {{to_version}} path, required action (rename / add / remove / keep).
4. Flag any imports missing but required by elements already in the HTML.
5. Include CDN package version bumps if the file uses CDN imports.
6. {{grounding_rule}}
7. Label each finding with a change category (Breaking / Non-breaking / Uncertain) and the changelog entry it cites (evidence). Output as markdown tables. No prose.
```

---

## Agent 3 — Behavioural analyst

```
Your axis: silent behavioural changes — default-value flips, enum-value deletions (not renames), minimum version thresholds for new APIs, and false-positive prevention.

Instructions:
1. Read the changelog. Extract every silent behavioural change under your axis:
   - Default attribute values that changed between versions
   - Enum values deleted (not renamed)
   - New components or APIs requiring a specific minimum minor version
2. For each behavioural change: check if the source file is affected, explain the runtime risk, and state the required action.
3. Identify likely false positives — APIs commonly flagged but unchanged in this version range. State "no change needed" for each.
4. Note the minimum {{to_version}} minor version required for any new API used.
5. {{grounding_rule}}
6. Label each finding with a change category (Breaking / Non-breaking / Uncertain) and the changelog entry it cites (evidence). Output as markdown tables. No prose.
```
