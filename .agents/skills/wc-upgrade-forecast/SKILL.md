---
name: wc-upgrade-forecast
description: Use when migrating a UI5 Web Components HTML/JS app between versions (e.g. 2.4→2.18, 1.x→2.x), or when the user supplies a changelog and wants a structured migration guide. Spawns three parallel specialist agents — surface, import, behavioural — that merge their findings into Breaking / Deprecated tables plus a before-after snippet. Catches module renames, silent default flips, removed enum values, and version-specific availability that single-pass analyses miss.
argument-hint: 'Application path and source/target UI5 Web Components versions'
user-invocable: true
---

## What this skill does

Generates a structured migration forecast from a source application file for any UI5 Web Components version range.
Three specialist agents run in parallel, each focused on a different class of change — the class that the others most commonly miss.

**Agent 1 — Surface analyst** (HTML attributes, slots, events)
**Agent 2 — Import analyst** (JS module path renames, new required imports)
**Agent 3 — Behavioural analyst** (default-value flips, enum-value deletions, version thresholds, false-positive prevention)

Results are merged into a table-first forecast — every finding carries a migration classification, a breaking/non-breaking category, and the changelog evidence it traces to — plus a before/after snippet and a safe list of APIs confirmed unchanged.

## Inputs this skill needs

Before any analysis, make sure you have all three. Ask the user for anything missing.

| Input | Where it comes from |
|---|---|
| **Source file** | A path in the user's message (`/path/to/app.html` or `.js`). Read its contents → `{{source_file_contents}}`. |
| **Version range** | `{{from_version}}` → `{{to_version}}`, always taken from the user (`v1 to v2`, `2.4 to 2.18`, …). Never assume it. |
| **Changelog** | In-range change data, discovered in step 2 → `{{changelog_excerpt}}`. This is the ONLY authoritative source of changes. |
| **Component focus** _(optional)_ | A scope like `ShellBar only` that narrows the output. |

---

## Process

### 1. Identify the source file and version range

Read the source file into `{{source_file_contents}}`. If the file path or either version is missing, ask before proceeding.

### 2. Find the changelog for the version range

Look for changelog content. The content MUST cover the exact `{{from_version}}` → `{{to_version}}` range the user gave.

**For cross-major version ranges (e.g. 1.x→2.x):**
1. **Local migration guide** — search under `docs/`, `migration/`, or any `*migration*` path from the source file's directory upward. Migration guides are written specifically for major-version jumps and are more authoritative than CHANGELOG.md for this case.
2. **Local CHANGELOG.md** — search from the source file's directory upward. Extract entries between `{{from_version}}` and `{{to_version}}`.
3. **GitHub releases** — see instructions below.

**For same-major version ranges (e.g. 2.4→2.18):**
1. **Local CHANGELOG.md** — search from the source file's directory upward. Extract entries between `{{from_version}}` and `{{to_version}}`.
2. **GitHub releases** — see instructions below.

**Detecting partial coverage:** After extracting from local sources, check whether the entries span the full requested range. If the earliest local entry is later than `{{from_version}}`, note the uncovered sub-range (e.g. "v2.0–v2.4 not in local CHANGELOG") and supplement it from GitHub releases for that sub-range only.

**GitHub releases:** Do NOT fetch `https://github.com/SAP/ui5-webcomponents/releases` — that page is a paginated list that does not contain release body text. For each version `v` missing from local sources, fetch the individual release page:
`https://github.com/SAP/ui5-webcomponents/releases/tag/v{{v}}`
Collect all release bodies and append them to `{{changelog_excerpt}}`.

**No changelog found** — if none of the above yields change data **for the requested range**:
1. Output exactly: "Could not locate change data for {{from_version}} → {{to_version}}."
2. STOP. Do NOT produce a migration guide — not from training knowledge, not from static analysis of the source file, not under "confidence levels" or "best-effort" framing. Stating that sources were unavailable and then producing a guide anyway is NOT compliant. Any guide without a cited in-range changelog entry is worse than no guide.
3. Keep the refusal free of specifics. Do NOT name or illustrate any version change in it — not even as an example of what you are *not* recommending (e.g. do not write "I won't suggest renames like Badge→Tag"). Naming a concrete change in a decline still asserts a claim you cannot cite. State only that change data could not be located, then stop.

Store the extracted content as `{{changelog_excerpt}}` — the ONLY authoritative source of changes passed to agents. How agents must stay grounded in it (and never supplement it with priors from other ranges) is the shared grounding rule in `references/agent-prompts.md`; it is stated once there and inlined into every agent prompt.

### 3. Spawn three agents in parallel

Build the three prompts from **`references/agent-prompts.md`** (in this skill's directory): prepend the shared header, substitute `{{from_version}}`, `{{to_version}}`, `{{source_file_contents}}`, `{{changelog_excerpt}}`, and inline the shared grounding rule (`{{grounding_rule}}`) verbatim into each. Send all three `Agent` calls in a single message.

**Empty-variable guard:** if `{{source_file_contents}}` or `{{changelog_excerpt}}` is empty at this point, do NOT spawn the agents with empty substitutions — that produces a confident-looking but baseless guide. Stop and surface the problem to the user (missing source, or no change data for the range — see the "No changelog found" rule in step 2).

A worked aggregation example (dedup, classification, tie-breaking) lives in `examples/worked-example.md`.

### 4. Aggregate findings

After all three agents complete:

1. **Deduplicate** — merge rows reported by multiple agents. When agents disagree on severity, take the higher. When agents disagree on the "new API" value, prefer Agent 1's phrasing for HTML/attribute changes and Agent 2's phrasing for import path changes.
2. **Classify each finding on two independent axes** (definitions in `references/output-format.md`): a *migration classification* (Required / Deprecation cleanup / Modernization / Unchanged / Uncertain) and a *change category* (Breaking / Non-breaking / Uncertain). Do NOT infer the category from the classification — a removed import is Required / Breaking; a changed default is usually Modernization / Non-breaking.
3. **Assign a priority** to each finding from its runtime risk: High if silent breakage (renders wrong with no error); Medium if it throws or warns; Low if deprecated but still functional.
4. **Record the evidence** for every finding — the exact in-range `{{changelog_excerpt}}` entry it traces to. A finding with no citable entry does not belong in the forecast.
5. **Build Safe List** from agent 1's unchanged findings, agent 2's "keep" import rows, and agent 3's false-positive list.
6. **Write a before-after snippet** for the component with the most findings (tie-breaking rules in `examples/worked-example.md`).
7. **Apply component focus** — if the user specified a component scope (e.g. "ShellBar only"), remove findings for all other elements from the forecast, the safe list, and the snippet before rendering output.
8. **Write a minimum-version note** if any minor-version requirements were found.

### 5. Validate before emitting

Run this check on the aggregated findings, and drop any row that fails:

1. **Every row cites an in-range entry.** Each row's Evidence must trace to an entry actually present in `{{changelog_excerpt}}`. Drop rows that rely on general knowledge or out-of-range priors — this is the decisive guard against leaking well-known renames the requested range never introduced.
2. **Every row's element appears in the source.** Drop findings for elements not present in `{{source_file_contents}}`.
3. **Safe-list consistency.** No element may appear in both the Safe List and a forecast row.
4. **Category is justified, not inferred.** Confirm each Breaking row can actually fail to build, load, resolve a module, accept a value, or execute; otherwise it is Non-breaking or Uncertain.

Never present an optional modernization as a required migration. If validation removes every finding, say so plainly rather than padding the guide.

### 6. Output format

Render the result using the structure in **`references/output-format.md`** (in this skill's directory). The output is table-first: a Migration Forecast table (every row carries change category, priority, migration classification, required action, and evidence), followed by a Safe List, a Before → After snippet, Version Requirements, and Notes.
