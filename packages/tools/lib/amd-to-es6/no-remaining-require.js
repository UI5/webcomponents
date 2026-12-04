import { promises as fs } from "fs";
import path from "path";
import * as babelParser from "@babel/parser";
import babelGenerator from "@babel/generator";
import walk from "estree-walk";

const basePath = process.argv[2];

const checkHasRequire = (filePath, code) => {
	code = code.replace(/sap\.ui\.require/g, "unhandledRequire");

	const tree = babelParser.parse(code, { sourceType: "module" });
	walk(tree, {
		CallExpression: function (node) {
            if (node.type === "CallExpression" && node?.callee?.name === "unhandledRequire") {
                throw new Error(`sap.ui.require found in ${filePath}`);
            }
    	}
    });
}

const checkFile = async (filePath) => {
	let code = (await fs.readFile(filePath)).toString();
	checkHasRequire(filePath, code);
}

const checkAll = async () => {
	const { globby } = await import("globby");
	const fileNames = await globby(basePath.replace(/\\/g, "/") + "**/*.js");
	return Promise.all(fileNames.map(checkFile).filter(x => !!x));
};

checkAll();
