import getScripts from "@ui5/webcomponents-tools/components-package/nps.js";

const options = {
	port: 8080,
	standalone: false,
};

const scripts = getScripts(options);

export default {
	scripts,
};
