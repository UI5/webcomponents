const fs = require("fs");
const path = require("path");

/**
 * Returns the message bundles of an i18n folder: the package bundle in the folder itself (name "")
 * and the component bundles in its subfolders (name = subfolder name), e.g. "src/i18n/MyComponent/messagebundle.properties".
 */
const getBundles = (i18nDir) => {
	const subfolders = fs.existsSync(i18nDir) ? fs.readdirSync(i18nDir, { withFileTypes: true }).filter(entry => entry.isDirectory()) : [];

	return [
		{ name: "", dir: i18nDir },
		...subfolders
			.map(entry => ({ name: entry.name, dir: path.join(i18nDir, entry.name) }))
			.filter(bundle => fs.existsSync(path.join(bundle.dir, "messagebundle.properties"))),
	];
};

module.exports = getBundles;
