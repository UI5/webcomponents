const fs = require("fs").promises;
const path = require('path');

const isTypeScript = process.env.UI5_TS;
const ext = isTypeScript ? 'ts' : 'js';
const getBundles = require("../i18n/bundles.js");

const getBundleLoader = (caseLines, languagesKeysStringArray, bundleNameExpr, index) => {
	return `
const importMessageBundle${index} = async (localeId) => {
	switch (localeId) {
${caseLines}
		default: throw "unknown locale"
	}
}

const importAndCheck${index} = async (localeId) => {
	const data = await importMessageBundle${index}(localeId);
	if (typeof data === "string" && data.endsWith(".json")) {
		throw new Error(\`[i18n] Invalid bundling detected - dynamic JSON imports bundled as URLs. Switch to inlining JSON files from the build. Check the \"Assets\" documentation for more information.\`);
	}
	return data;
}

[${languagesKeysStringArray}].forEach(localeId => {
	registerI18nLoader(${bundleNameExpr}, localeId, importAndCheck${index});
});
`;
};

const getLanguages = async (dir) => {
	const files = await fs.readdir(dir);
	return files.map(file => {
		const matches = file.match(/messagebundle_(.+?).properties$/);
		return matches ? matches[1] : undefined;
	}).filter(key => !!key);
};

const generate = async (argv) => {

	const packageName = JSON.parse(await fs.readFile("package.json")).name;
	const chunkPrefix = packageName.replace("@", "").replace("/", "-");

	const inputFolder = path.normalize(argv[2]);
	const outputFileDynamic = path.normalize(`${argv[3]}/i18n.${ext}`);
	const outputFileFetchMetaResolve = path.normalize(`${argv[3]}/i18n-fetch.${ext}`);
	const outputFileDynamicImportJSONImport = path.normalize(`${argv[3]}/i18n-node.${ext}`);

	const loadersDynamic = [];
	const loadersFetchMetaResolve = [];
	const loadersDynamicImportJSONAttr = [];

	const bundles = getBundles(inputFolder);
	for (const [index, bundle] of bundles.entries()) {
		// All languages present in the file system
		const languages = await getLanguages(bundle.dir);
		if (languages.length === 0) {
			continue;
		}

		// component bundles are registered as "<packageName>/<ComponentName>", e.g. "my-package/MyComponent"
		const bundleNameExpr = packageName.split("").map(c => `"${c}"`).join(" + ") + (bundle.name ? ` + "/${bundle.name}"` : "");
		const assetsPath = `../assets/i18n/${bundle.name ? `${bundle.name}/` : ""}`;
		const chunkName = `${chunkPrefix}-messagebundle-${bundle.name ? `${bundle.name}-` : ""}`;

		// Keys for the array
		const languagesKeysStringArray = languages.map(key => `"${key}",`).join("\n\t");

		// Actual imports for json assets
		const dynamicImportsString = languages.map(key => `		case "${key}": return (await import(/* webpackChunkName: "${chunkName}${key}" */ "${assetsPath}messagebundle_${key}.json")).default;`).join("\n");
		const fetchMetaResolveString = languages.map(key => `		case "${key}": return (await fetch(new URL("${assetsPath}messagebundle_${key}.json", import.meta.url))).json();`).join("\n");
		const dynamicImportJSONAttrString = languages.map(key => `		case "${key}": return (await import(/* webpackChunkName: "${chunkName}${key}" */ "${assetsPath}messagebundle_${key}.json", {with: { type: 'json'}})).default;`).join("\n");

		loadersDynamic.push(getBundleLoader(dynamicImportsString, languagesKeysStringArray, bundleNameExpr, index));
		loadersFetchMetaResolve.push(getBundleLoader(fetchMetaResolveString, languagesKeysStringArray, bundleNameExpr, index));
		loadersDynamicImportJSONAttr.push(getBundleLoader(dynamicImportJSONAttrString, languagesKeysStringArray, bundleNameExpr, index));
	}

	// No i18n - generate empty files
	const getContent = loaders => (loaders.length === 0 ? "" : `// @ts-nocheck
import { registerI18nLoader } from "@ui5/webcomponents-base/dist/asset-registries/i18n.js";
${loaders.join("")}`);

	await fs.mkdir(path.dirname(outputFileDynamic), { recursive: true });
	return Promise.all([
		fs.writeFile(outputFileDynamic, getContent(loadersDynamic)),
		fs.writeFile(outputFileFetchMetaResolve, getContent(loadersFetchMetaResolve)),
		fs.writeFile(outputFileDynamicImportJSONImport, getContent(loadersDynamicImportJSONAttr)),
	]).then(() => {
		if (process.env.UI5_VERBOSE === "true") {
			console.log("Generated i18n JSON imports.");
		}
	});
}

if (require.main === module) {
	generate(process.argv)
}

exports._ui5mainFn = generate;