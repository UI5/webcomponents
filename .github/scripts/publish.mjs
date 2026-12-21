#!/usr/bin/env node
/**
 * publish.mjs
 *
 * Publishes all lerna-managed packages to npm with provenance attestations,
 * skipping any package already published at that version (makes retries safe —
 * no more TLOG_CREATE_ENTRY_ERROR 409s from Sigstore).
 *
 * Mirrors exactly what `lerna publish from-git` does for dist-tag resolution:
 *   - If --pre-dist-tag <tag> is passed and the package version is a prerelease
 *     → use that tag (overrides --dist-tag, same as lerna's getPreDistTag logic)
 *   - Else if --dist-tag <tag> is passed → use that tag
 *   - Else if the package version is a prerelease → use lerna.json preDistTag
 *     (defaults to "next" if not set)
 *   - Else → "latest" (npm default)
 *
 * Usage (mirrors the lerna publish from-git flags used in release.yaml):
 *
 *   node .github/scripts/publish.mjs
 *   node .github/scripts/publish.mjs --dist-tag next
 *   node .github/scripts/publish.mjs --dist-tag experimental --pre-dist-tag experimental
 *   node .github/scripts/publish.mjs --dist-tag v1
 *   node .github/scripts/publish.mjs --dist-tag "hotfix-2.29"
 *
 * Required permissions (GitHub Actions job):
 *   id-token: write  — for npm OIDC provenance
 */

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { prerelease } from "semver";

// ---------------------------------------------------------------------------
// CLI args
// ---------------------------------------------------------------------------
const args = process.argv.slice(2);

function getArg(flag) {
  const idx = args.indexOf(flag);
  return idx !== -1 ? args[idx + 1] : null;
}

const distTag    = getArg("--dist-tag");     // e.g. "v1", "hotfix-2.29", "experimental"
const preDistTag = getArg("--pre-dist-tag"); // e.g. "experimental" — overrides distTag for prereleases

// ---------------------------------------------------------------------------
// Repo root + lerna.json
// ---------------------------------------------------------------------------
const root = resolve(new URL("../../", import.meta.url).pathname);

function readJson(filePath) {
  return JSON.parse(readFileSync(filePath, "utf8"));
}

const lernaJson     = readJson(join(root, "lerna.json"));
const lernaVersion  = lernaJson.version;
// preDistTag from lerna.json (default "next") — used when no CLI --pre-dist-tag given
const lernaPreDistTag = lernaJson.command?.publish?.preDistTag ?? "next";

// ---------------------------------------------------------------------------
// Resolve dist-tag for a package version — mirrors lerna's logic exactly
// ---------------------------------------------------------------------------
function tagForVersion(version) {
  const isPrerelease = !!prerelease(version);

  // lerna's getPreDistTag: if preDistTag option set AND version is prerelease → use it
  if (preDistTag && isPrerelease) return preDistTag;

  // explicit --dist-tag from CLI
  if (distTag) return distTag;

  // lerna's default: prereleases get lerna.json preDistTag, stable gets "latest"
  if (isPrerelease) return lernaPreDistTag;
  return "latest";
}

// ---------------------------------------------------------------------------
// Check if a package version is already on npm
// ---------------------------------------------------------------------------
function alreadyPublished(name, version) {
  try {
    execFileSync("npm", ["view", `${name}@${version}`, "version"], { stdio: "pipe" });
    return true;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Publish a single package
// ---------------------------------------------------------------------------
function publish(pkgDir, tag) {
  execFileSync(
    "npm",
    ["publish", "--provenance", "--access", "public", "--tag", tag],
    { cwd: pkgDir, stdio: "inherit" }
  );
}

// ---------------------------------------------------------------------------
// Collect all non-private lerna packages
// ---------------------------------------------------------------------------
const packages = lernaJson.packages
  .map((pattern) => join(root, pattern.replace(/\/\*\*?$/, "")))
  .flatMap((dir) => {
    // Plain path (all current lerna.json entries) — resolve directly.
    // Wildcard entries are not used in this repo but would need glob expansion.
    return [dir];
  })
  .map((dir) => {
    try {
      const pkg = readJson(join(dir, "package.json"));
      return { dir, name: pkg.name, version: pkg.version, private: pkg.private };
    } catch {
      return null;
    }
  })
  .filter((p) => p && !p.private);

if (packages.length === 0) {
  console.error("No publishable packages found.");
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Publish all packages
// ---------------------------------------------------------------------------
console.log(`\nPublishing ${packages.length} packages at lerna version ${lernaVersion}`);
console.log(`  --dist-tag=${distTag ?? "(none)"}`);
console.log(`  --pre-dist-tag=${preDistTag ?? "(none, using lerna.json preDistTag: " + lernaPreDistTag + ")"}\n`);

let published = 0;
let skipped   = 0;
let failed    = 0;

for (const pkg of packages) {
  const tag = tagForVersion(pkg.version);
  process.stdout.write(`  ${pkg.name}@${pkg.version} [--tag ${tag}] ... `);

  if (alreadyPublished(pkg.name, pkg.version)) {
    console.log("already published, skipping.");
    skipped++;
    continue;
  }

  try {
    publish(pkg.dir, tag);
    console.log("✓ published.");
    published++;
  } catch (err) {
    console.error(`\n  ✗ FAILED: ${pkg.name}@${pkg.version}`);
    console.error(err.message);
    failed++;
  }
}

console.log(`\nDone. published=${published} skipped=${skipped} failed=${failed}\n`);

if (failed > 0) {
  process.exit(1);
}
