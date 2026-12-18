# Worked example — aggregation (step 4)

A small illustration of the dedup, severity-assignment, and tie-breaking rules. The
version range and entries below are illustrative, not a real changelog.

## Inputs (from a hypothetical 2.10 → 2.14 run)

Agent 1 (surface) reported:
| Element | 2.10 API | 2.14 API | Severity |
|---|---|---|---|
| `ui5-foo` | `label` attribute | `text` attribute | High |
| `ui5-bar` | `icon` slot | `icon` slot | — (unchanged, safe list) |

Agent 2 (import) reported:
| Import | Action |
|---|---|
| `dist/Foo.js` | keep |
| `dist/Bar.js` → `dist/components/Bar.js` | rename |

Agent 3 (behavioural) reported:
| Element | Change | Risk |
|---|---|---|
| `ui5-foo` | `label`→`text` rename (same as Agent 1) | silent wrong render |
| `ui5-baz` | default `open` flipped false→true | no explicit severity |

## Applying step 4

1. **Deduplicate** — `ui5-foo` `label`→`text` is reported by Agent 1 (High) and Agent 3.
   Merge into one row. Agents agree; keep Agent 1's HTML phrasing (`text` attribute).
2. **Severity for unlabelled findings** — `ui5-baz` default flip has no explicit label.
   It renders differently with no error → assign **High** (silent breakage). The
   `Bar.js` import rename throws a module-not-found → **Medium**.
3. **Before/after snippet** — `ui5-foo` has the most findings (surface + behavioural
   both touch it), so it wins the snippet slot. **Tie-breaking:** if two components
   have the same number of findings, prefer the one with the highest-severity finding;
   if still tied, pick the one appearing earliest in the source file.

## Resulting Breaking Changes table

| Element | 2.10 API | 2.14 API | Action | Severity |
|---|---|---|---|---|
| `ui5-foo` | `label` attribute | `text` attribute | Rename attribute | High |
| `ui5-baz` | default `open=false` | default `open=true` | Set `open="false"` explicitly if closed-by-default is wanted | High |
| `Bar.js` import | `dist/Bar.js` | `dist/components/Bar.js` | Update import path | Medium |

`ui5-bar icon` slot goes to the Safe List (confirmed unchanged).
