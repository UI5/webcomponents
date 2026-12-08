import { defineConfig } from 'vite';
// @ts-ignore - Side-effect import: virtualIndex is a pre-built artifact in packages/tools with no .d.ts declaration file
import virtualIndex from "@ui5/webcomponents-tools/lib/dev-server/virtual-index-html-plugin.js";
// @ts-ignore - Side-effect import: customHotUpdate is a pre-built artifact in packages/tools with no .d.ts declaration file
import customHotUpdate from "@ui5/webcomponents-tools/lib/dev-server/custom-hot-update-plugin.js";
import path, { dirname, join, resolve } from 'path';
import tsconfigPaths from 'vite-tsconfig-paths';
// vite 8 warns when vite-tsconfig-paths is detected because it ships built-in tsconfig path resolution.
// We keep the plugin intentionally: the built-in resolver does not support the monorepo `paths` remapping
// that redirects `@ui5/*/dist/*` imports to the corresponding `src/` TypeScript sources at dev time.
import { checker } from 'vite-plugin-checker';
import istanbul from 'vite-plugin-istanbul';
// use after path.join and path.resolve as they turn paths to windows separators and comparisons and replacements stop working
const toPosixPath = (pathStr) => {
    return pathStr.split(path.sep).join(path.posix.sep);
};
const monorepoResolver = () => ({
    name: 'ui5-monorepo-resolver',
    enforce: 'pre',
    resolveId(id, source) {
        if (!source) {
            return;
        }
        // jsx-dev-runtime should be resolved as a .ts file so all of its imports are also fetched as .ts files
        if (id === "@ui5/webcomponents-base/jsx-dev-runtime") {
            const importerRoot = source.replace(/packages\/.*/, "packages");
            return join(importerRoot, "base/src", "jsx-dev-runtime.ts");
        }
        const isIconImporter = source.includes("packages/icons") || source.includes("packages/icons-tnt/") || source.includes("packages/icons-business-suite/");
        if (isIconImporter && id.startsWith("@ui5/webcomponents-base/dist")) {
            const importerRoot = source.replace(/packages\/icons.*/, "packages");
            return join(importerRoot, "base/src", id.replace("@ui5/webcomponents-base/dist/", "")).replace(".js", ".ts");
        }
        if (isIconImporter && id.startsWith("../generated")) {
            let absoluteId = join(dirname(source), id);
            absoluteId = toPosixPath(absoluteId);
            return absoluteId.replace("/dist/", "/src/").replace(/\.js$/, ".ts");
        }
        // json files are always in dist, this saves a separate copy task
        if (id.endsWith(".json")) {
            let absoluteId = join(dirname(source), id);
            absoluteId = toPosixPath(absoluteId);
            return absoluteId.replace("/src/", "/dist/");
        }
        if (id.startsWith("./") || id.startsWith("../")) {
            //   `/sap/base/` and `sap/ui/core/` files imported from `src` are actually in dist
            //   except a few files which are ts files in src and could be imported from `dist`
            let absoluteId = resolve(dirname(source), id);
            absoluteId = toPosixPath(absoluteId);
            if (absoluteId.includes("/sap/base/") || absoluteId.includes("/sap/ui/core/")) {
                const virtSource = source.replace(/packages\/(\w+)\/src\//, "packages/$1/dist/");
                let resolved = join(dirname(virtSource), id);
                resolved = toPosixPath(resolved);
                if (resolved.endsWith("localization/dist/sap/ui/core/Core.js") && resolved.includes("/dist/")) {
                    return resolved.replace("/dist/", "/src/").replace(".js", ".ts");
                }
                if (resolved.endsWith("localization/dist/sap/base/i18n/Localization.js")) {
                    return resolved.replace("/dist/", "/src/").replace(".js", ".ts");
                }
                if (resolved.endsWith("localization/dist/sap/ui/core/Configuration.js")) {
                    return resolved.replace("/dist/", "/src/").replace(".js", ".ts");
                }
                if (resolved.endsWith("localization/dist/sap/ui/core/FormatSettings.js")) {
                    return resolved.replace("/dist/", "/src/").replace(".js", ".ts");
                }
                if (resolved.endsWith("localization/dist/sap/base/util/LoaderExtensions.js")) {
                    return resolved.replace("/dist/", "/src/").replace(".js", ".ts");
                }
                if (resolved.endsWith("localization/dist/sap/base/util/ObjectPath.js")) {
                    return resolved.replace("/dist/", "/src/").replace(".js", ".ts");
                }
                if (resolved.endsWith("localization/dist/sap/base/i18n/Formatting.js")) {
                    return resolved.replace("/dist/", "/src/").replace(".js", ".ts");
                }
                return resolved;
            }
            // relative imports from fiori src that are to a folder starting with `illustrations` are in dist
            if (source.includes("fiori/src/") && id.includes("/illustrations") && !id.includes("AllIllustrations")) {
                let absoluteIllustrationId = resolve(dirname(source), id);
                absoluteIllustrationId = toPosixPath(absoluteIllustrationId);
                return absoluteIllustrationId.replace("/src/", "/dist/");
            }
            // generated illustrations search for i18n texts which are in `src/generated`
            if (source.includes("fiori/dist/illustrations") && id.startsWith("../generated")) {
                let absoluteId2 = join(dirname(source), id);
                absoluteId2 = toPosixPath(absoluteId2);
                return absoluteId2.replace("/dist/", "/src/").replace(/\.js$/, ".ts");
            }
        }
        if (source.includes("fiori/dist/illustrations") && id.startsWith("@ui5/webcomponents-base/dist")) {
            const importerRoot = source.replace(/packages\/fiori.*/, "packages");
            return join(importerRoot, "base/src", id.replace("@ui5/webcomponents-base/dist/", "")).replace(".js", ".ts");
        }
    }
});
export default defineConfig(() => {
    return {
        build: {
            emptyOutDir: false,
        },
        plugins: [
            virtualIndex(),
            tsconfigPaths(),
            customHotUpdate(),
            monorepoResolver(),
            !process.env.UI5_BASE && checker({
                typescript: {
                    tsconfigPath: "packages/fiori/tsconfig.json",
                    buildMode: true,
                }
            }),
            istanbul({
                include: ['packages/**/src/*', 'src/*'],
                exclude: ['node_modules', 'test/'],
                extension: ['.js', '.ts', '.tsx'],
                requireEnv: true,
                cypress: true,
            }),
        ],
    };
});
