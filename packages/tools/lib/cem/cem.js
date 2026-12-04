import { pathToFileURL } from "url";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const cemCLI = require("./patch/@custom-elements-manifest/analyzer/cli.js");

const main = async argv => {
	const patchedArgv = argv.slice(2);
	// Add --quiet flag unless verbose mode is enabled
	if (process.env.UI5_VERBOSE !== "true" && !patchedArgv.includes("--quiet")) {
		patchedArgv.push("--quiet");
	}
	await cemCLI.cli({ argv: patchedArgv, cwd: process.cwd(), noWrite: false });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
	main(process.argv);
}

export { main as _ui5mainFn };
