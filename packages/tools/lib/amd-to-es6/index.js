import { promises as fs } from "fs";
import path from "path";
import { pathToFileURL } from "url";
import * as babelCore from "@babel/core";
import * as babelParser from "@babel/parser";
import babelGenerator from "@babel/generator";
import { replaceInFile as replaceAsync } from "replace-in-file";

const convertSAPUIDefineToDefine = async (filePath) => {
	return replaceAsync({
		files: filePath,
		processor: (input) => {
			return input.replace("sap.ui.define", "define").replace(", /* bExport= */ false", "").replace(", /* bExport= */ true", "");
		}
	})
}

const convertAmdToEs6 = async (code) => {
	return (await babelCore.transformAsync(code, {
		plugins: [['babel-plugin-amd-to-esm', {}]]
	})).code;
}

const convertAbsImportsToRelative = (filePath, code, basePath) => {
	let changed = false;

	if (code.includes("import(")) {
		// esprima can't parse this, but it's from the project files
		return;
	}

	const tree = babelParser.parse(code, { sourceType: "module" });
	const importer = filePath.replace(basePath, "");
	const importerDir = path.dirname(importer);

	tree?.program?.body?.forEach(node => {
		if (node.type === "ImportDeclaration") {
			let importee = node.source.value;
			if (importee.startsWith(".")) {
				// add .js extension if missing
				if (!importee.endsWith(".js")) {
					node.source.value += ".js"
					changed = true;
				}
				return;
			}
			let importeeDir = path.dirname(importee);
			let importeeFile = path.basename(importee);
			let relativePath = path.relative(importerDir, importeeDir);
			if (relativePath.length === 0) {
				relativePath = "."
			}
			if (!relativePath.startsWith(".")) {
				relativePath = "./" + relativePath;
			}

			relativePath = relativePath.replace(/\\/g, "/"); // the browser expects unix paths
			let relativeImport = `${relativePath}/${importeeFile}.js`;
			node.source.value = relativeImport;
			changed = true;
		}
	});

	return changed ? babelGenerator.default(tree).code : code;
}

const replaceGlobalCoreUsage = (filePath, code) => {
	if (!filePath.includes("Configuration")) {
		const replaced = code.replace(/sap\.ui\.getCore\(\)/g, `Core`);
		return code !== replaced ? `import Core from 'sap/ui/core/Core';${replaced}` : code;
	}

	return code;
};

const transformAmdToES6Module = async (filePath, basePath) => {
	await convertSAPUIDefineToDefine(filePath);

	let code = (await fs.readFile(filePath)).toString();

	code = await convertAmdToEs6(code);

	code = replaceGlobalCoreUsage(filePath, code);

	code = convertAbsImportsToRelative(filePath, code, basePath);

	return fs.writeFile(filePath, code);
}

const transformAmdToES6Modules = async (argv) => {
	const basePath = argv[2];
	const { globby } = await import("globby");
	const fileNames = await globby(basePath.replace(/\\/g, "/") + "**/*.js");
	return Promise.all(fileNames.map(fileName => transformAmdToES6Module(fileName, basePath)).filter(x => !!x))
		.then(() => {
			if (process.env.UI5_VERBOSE === "true") {
				console.log("Success: all amd modules are transformed to es6!");
			}
		});
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
	transformAmdToES6Modules(process.argv);
}

export { transformAmdToES6Modules as _ui5mainFn };
