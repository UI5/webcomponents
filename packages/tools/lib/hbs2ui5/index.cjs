const fs = require('fs').promises;
const existsSync = require('fs').existsSync;
const { parseArgs } = require('util');
const hbs2lit = require('../hbs2lit/index.cjs');
const path = require('path');
const litRenderer = require('./RenderTemplates/LitRenderer.cjs');

let missingTypesReported = false;

const { values: args } = parseArgs({
	args: process.argv.slice(2),
	options: {
		output:    { type: 'string', short: 'o' },
		directory: { type: 'string', short: 'd' },
		file:      { type: 'string', short: 'f' },
		type:      { type: 'string', short: 't' },
	}
});

if (!args.type) args.type = 'lit-html';

const onError = (place) => {
	console.log(`A problem occoured when reading ${place}. Please recheck passed parameters.`);
};

const isHandlebars = (fileName) => fileName.endsWith('.hbs');

const hasTypes = (file, componentName) => {
	const tsFile = path.join(path.dirname(file), componentName + ".ts")
	const dtsFile = path.join(path.dirname(file), componentName + ".d.ts")
	return existsSync(tsFile) || existsSync(dtsFile);
}

const processFile = async (file, outputDir) => {
	const componentNameMatcher = /(\w+)(\.hbs)/gim;
	const componentName = componentNameMatcher.exec(file)[1];
	const componentHasTypes = hasTypes(file, componentName);
	if (!componentHasTypes) {
		if (!missingTypesReported) {
			console.warn("[Warn] The following templates do not have a corresponging .ts or .d.ts file and won't be type checked:")
			missingTypesReported = true;
		}
		console.log("  -> " + componentName + ".hbs");
	}
	const litCode = await hbs2lit(file, componentName);
	const absoluteOutputDir = composeAbsoluteOutputDir(file, outputDir);

	return writeRenderers(absoluteOutputDir, componentName, litRenderer.generateTemplate(componentName, litCode, componentHasTypes));
};

const composeAbsoluteOutputDir = (file, outputDir) => {
	// (1) Extract the dir structure from the source file path - "src/lvl1/lvl2/MyCompBadge.hbs"
	// - remove the filename - "src/lvl1/lvl2"
	// - remove the leading dir - "lvl1/lvl2"
	const fileDir = file.split(path.sep).slice(1, -1).join(path.sep);

	// (2) Compose full output dir - "dist/generated/templates/lvl1/lvl2"
	return `${outputDir}${path.sep}${fileDir}`;
};

const wrapDirectory = async (directory, outputDir) => {
	directory = path.normalize(directory);
	outputDir = path.normalize(outputDir);

	let files;
	try {
		files = (await fs.readdir(directory, { recursive: true })).map(f => path.join(directory, f));
	} catch (err) {
		onError('directory');
		return;
	}

	const promises = files.map(fileName => {
		if (isHandlebars(fileName)) {
			return processFile(fileName, outputDir);
		}
	}).filter(x => !!x);

	return Promise.all(promises);
};

const writeRenderers = async (outputDir, controlName, fileContent) => {
	try {

		await fs.mkdir(outputDir, { recursive: true });

		const compiledFilePath = `${outputDir}${path.sep}${controlName}Template.lit.${process.env.UI5_TS === "true" ? "ts" : "js"}`;

		// strip DOS line endings because the break the source maps
		let fileContentUnix = fileContent.replace(/\r\n/g, "\n");
		fileContentUnix = fileContentUnix.replace(/\r/g, "\n");

		// Only write to the file system actual changes - each updated file, no matter if the same or not, triggers an expensive operation for rollup
		// Note: .hbs files that include a changed .hbs file will also be recompiled as their content will be updated too

		let existingFileContent = "";
		try {
			existingFileContent = (await fs.readFile(compiledFilePath)).toString();
		} catch (e) {}

		if (existingFileContent !== fileContentUnix) {
			return fs.writeFile(compiledFilePath, fileContentUnix);
		}

	} catch (e) {
		console.log(e);
	}
};

if (!args.directory || !args.output) {
	console.log('Please provide an input and output directory (-d and -o)');
} else {
	wrapDirectory(args.directory, args.output).then(() => {
		console.log("Templates generated");
	});
}
