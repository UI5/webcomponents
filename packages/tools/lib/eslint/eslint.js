
import fs from "fs";
import { ESLint as ESLint7 } from "eslint"; // isolated v7
import path from "path";
import { pathToFileURL } from 'url';

const main = async argv => {
	let eslintConfig;
	if (fs.existsSync(".eslintrc.js")) {
		// preferred way of custom configuration in root project folder
		eslintConfig = path.resolve(".eslintrc.js");
	} else if (fs.existsSync(".eslintrc.cjs")) {
		// preferred way of custom configuration in root project folder
		eslintConfig = path.resolve(".eslintrc.cjs");
	} else {
		// no custom configuration - use default from tools project
		eslintConfig = new URL(import.meta.resolve("@ui5/webcomponents-tools/components-package/eslint.js")).pathname;
	}

	const packageDir = path.dirname(new URL(import.meta.resolve("@ui5/webcomponents-tools/package.json")).pathname);
	const parserPath = new URL(import.meta.resolve("@typescript-eslint/parser")).pathname;
	const eslint = new ESLint7({
		overrideConfigFile: eslintConfig,
		fix: argv.includes("--fix"),
		resolvePluginsRelativeTo: packageDir,
		overrideConfig: {
			parser: parserPath,
		},
	});
	console.log("Running ESLint v7...");

	// Lint files
	const results = await eslint.lintFiles(["."]);

	// Format results
	const formatter = await eslint.loadFormatter("stylish");
	const resultText = formatter.format(results);

	// Output results
	console.log(resultText);

	// Exit with error code if there are errors
	const hasErrors = results.some(result => result.errorCount > 0);
	if (hasErrors) {
		process.exit(1);
	}
}

const filePath = process.argv[1];
const fileUrl = pathToFileURL(filePath).href;

if (import.meta.url === fileUrl) {
    main(process.argv)
}

export default {
    _ui5mainFn: main
}