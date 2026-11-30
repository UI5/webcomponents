import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

// Repo root is four levels up: docs/internal/react-tooltip-check -> webcomponents
const repoRoot = fileURLToPath(new URL("../../../", import.meta.url));
const pkg = (name: string) =>
	fileURLToPath(new URL(`../../../packages/${name}/dist`, import.meta.url));

// The @ui5/webcomponents* packages are NOT declared as deps of this app. They
// live in the monorepo, so each `@ui5/<pkg>/dist/*` bare specifier is aliased
// directly to the built packages/<pkg>/dist. This is deterministic and avoids
// the bundler's symlink/node_modules-walk quirks across the workspace. The
// library must be built first (packages/*/dist must exist).
// Regex aliases, most-specific scopes first so e.g. -icons wins over -<bare>.
export default defineConfig({
	plugins: [react()],
	resolve: {
		alias: [
			{ find: /^@ui5\/webcomponents-base\/dist\//, replacement: `${pkg("base")}/` },
			{ find: /^@ui5\/webcomponents-icons-business-suite\/dist\//, replacement: `${pkg("icons-business-suite")}/` },
			{ find: /^@ui5\/webcomponents-icons-tnt\/dist\//, replacement: `${pkg("icons-tnt")}/` },
			{ find: /^@ui5\/webcomponents-icons\/dist\//, replacement: `${pkg("icons")}/` },
			{ find: /^@ui5\/webcomponents-localization\/dist\//, replacement: `${pkg("localization")}/` },
			{ find: /^@ui5\/webcomponents-theming\/dist\//, replacement: `${pkg("theming")}/` },
			{ find: /^@ui5\/webcomponents\/dist\//, replacement: `${pkg("main")}/` },
		],
	},
	server: {
		fs: {
			allow: [repoRoot],
		},
	},
});
