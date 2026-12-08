import fs from "fs";
import path from "path";
import { globbySync } from "globby";
import getAllTags from "./get-all-tags.js";
import { pathToFileURL } from "url";

const _ui5mainFn = () => {
	const tags = getAllTags(process.cwd());
	const errors = [];

	const removeComments = str => str.replaceAll(/\/\*[\s\S]*?\*\/|([^:]|^)\/\/.*$/gm, "");

	globbySync(path.join(process.cwd(), "src/**/*.css").split(path.sep).join("/")).forEach(file => {
		let content = removeComments(String(fs.readFileSync(file)));
		tags.forEach(tag => {
			if (content.match(new RegExp(`(^|[^\.\-_A-Za-z0-9"\[])(${tag})([^\-_A-Za-z0-9]|$)`, "g"))) {
				errors.push(`${tag} found in ${file}`);
			}
		});
	});

	globbySync(path.join(process.cwd(), "src/**/*.ts").split(path.sep).join("/")).forEach(file => {
		let content = removeComments(String(fs.readFileSync(file)));
		tags.forEach(tag => {
			if (content.match(new RegExp(`querySelector[A-Za-z]*..${tag}`, "g"))) {
				errors.push(`querySelector for ${tag} found in ${file}`);
			}
		});
	});

	if (errors.length) {
		throw new Error(`Scoping-related errors found (f.e. used ui5-input instead of [ui5-input]): \n ${errors.join("\n")}`);
	}
};

const filePath = process.argv[1];
const fileUrl = pathToFileURL(filePath).href;

if (import.meta.url === fileUrl) {
	_ui5mainFn(process.argv);
}

export default { _ui5mainFn };
