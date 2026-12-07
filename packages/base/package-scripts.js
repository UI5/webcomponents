import path from "path";
import { createRequire } from "module";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

const BASE_LIB = path.join(__dirname, "lib/");
const assetParametersScript = path.join(BASE_LIB, "generate-asset-parameters/index.js");
const stylesScript = path.join(BASE_LIB, "generate-styles/index.js");
const fontFaceScript = path.join(BASE_LIB, "css-processors/css-processor-font-face.mjs");
const versionScript = path.join(BASE_LIB, "generate-version-info/index.js");
const openUI5VersionScript = path.join(BASE_LIB, "generate-openui5-version/index.js");
const copyUsedModules = require.resolve("@ui5/webcomponents-tools/lib/copy-list/index.js");
const amdToES6 = require.resolve("@ui5/webcomponents-tools/lib/amd-to-es6/index.js");
const noRequire = require.resolve("@ui5/webcomponents-tools/lib/amd-to-es6/no-remaining-require.js");

const LIB = path.join(__dirname, `../tools/lib/`);

const viteConfig = `-c "${require.resolve("@ui5/webcomponents-tools/components-package/vite.config.js")}"`;

const options = {
	internal: {
		skip_eslint: false,
	},
};

const scripts = {
	__ui5envs: {
		UI5_TS: "true",
		UI5_BASE: true,
		UI5_CEM_MODE: "dev",
	},
	clean: {
		"default": "ui5nps clean.generated clean.dist",
		"generated": `ui5nps-script "${LIB}/rimraf/rimraf.js" src/generated`,
		"dist": `ui5nps-script "${LIB}/rimraf/rimraf.js" dist`,
	},
	lint: options.internal?.skip_eslint ? "" : `ui5nps-script "${LIB}eslint/eslint.js"`,
	generate: "ui5nps clean build.i18n integrate copy generateAssetParameters generateVersionInfo generateOpenUI5Version generateStyles generateFontFace build.jsonImports",
	prepare: "ui5nps clean build.i18n integrate copy generateAssetParameters generateVersionInfo generateOpenUI5Version generateStyles generateFontFace typescript integrate.no-remaining-require build.jsonImports",
	typescript: "tsc -b",
	integrate: {
		"default": "ui5nps integrate.copy-used-modules integrate.amd-to-es6 integrate.third-party",
		"copy-used-modules": `ui5nps-script "${copyUsedModules}" ./used-modules.txt dist/`,
		"amd-to-es6": `ui5nps-script "${amdToES6}" dist/`,
		"no-remaining-require": `ui5nps-script "${noRequire}" dist/`,
		"third-party": {
			"default": "ui5nps integrate.third-party.copy integrate.third-party.fix",
			copy: `ui5nps-script "${LIB}copy-and-watch/index.js" ../../node_modules/@openui5/sap.ui.core/src/sap/ui/thirdparty/caja-html-sanitizer.js dist/sap/ui/thirdparty/`,
			fix: "replace-in-file 240 xA0 dist/sap/ui/thirdparty/caja-html-sanitizer.js",
		},
	},
	build: {
		"default": `ui5nps prepare`,
		bundle: `ui5nps-script "${LIB}/vite-bundler/vite-bundler.js" ${viteConfig}`,
		i18n: {
			"default": "ui5nps build.i18n.defaultsjs build.i18n.json",
			defaultsjs: `ui5nps-script "${LIB}/i18n/defaults.js" src/i18n src/generated/i18n`,
			json: `ui5nps-script "${LIB}/i18n/toJSON.js" src/i18n dist/generated/assets/i18n`,
		},
		jsonImports: {
			"default": "ui5nps build.jsonImports.i18n",
			i18n: `ui5nps-script "${LIB}/generate-json-imports/i18n.js" dist/generated/assets/i18n src/generated/json-imports`,
		},
	},
	copy: {
		"default": "ui5nps copy.src",
		src: `ui5nps-script "${LIB}copy-and-watch/index.js" "src/**/*.{js,css,d.ts}" dist/`,
		srcWithWatch: `ui5nps-script "${LIB}copy-and-watch/index.js" "src/**/*.{js,css,d.ts}" dist/ --watch --skip-initial-copy`,
	},
	generateAssetParameters: `ui5nps-script "${assetParametersScript}"`,
	generateVersionInfo: `ui5nps-script "${versionScript}"`,
	generateOpenUI5Version: `ui5nps-script "${openUI5VersionScript}"`,
	generateStyles: `ui5nps-script "${stylesScript}"`,
	generateFontFace: `ui5nps-script "${fontFaceScript}"`,
	generateTestTemplates: `node "${LIB}/hbs2ui5/index.cjs" -d test/test-elements -o test/test-elements/generated/templates`,
	generateProd: {
		"default": "ui5nps generateProd.remove-dev-mode generateProd.copy-prod",
		"remove-dev-mode": `ui5nps-script "${LIB}/remove-dev-mode/remove-dev-mode.js"`,
		"copy-prod": {
			"default": "ui5nps-p generateProd.copy-prod.ui5 generateProd.copy-prod.preact generateProd.copy-prod.assets",
			"ui5": `ui5nps-script "${LIB}copy-and-watch/index.js" "dist/sap/**/*" dist/prod/sap/`,
			"preact": `ui5nps-script "${LIB}copy-and-watch/index.js" "dist/thirdparty/preact/**/*.js" dist/prod/thirdparty/preact/`,
			"assets": `ui5nps-script "${LIB}copy-and-watch/index.js" "dist/generated/assets/**/*.json" dist/prod/generated/assets/`,
		},
	},
	generateAPI: {
		generateCEM: `ui5nps-script "${LIB}/cem/cem.js" analyze --config "${LIB}cem/custom-elements-manifest.config.js"`,
		validateCEM: `ui5nps-script "${LIB}/cem/validate.js"`,
		mergeCEM: `ui5nps-script "${LIB}cem/merge.js"`,
	},
	watch: {
		"default": "ui5nps-p watch.src watch.styles",
		withBundle: "ui5nps-p watch.src watch.bundle watch.styles",
		src: "ui5nps copy.srcWithWatch",
		bundle: `ui5nps-script ${LIB}/dev-server/dev-server.js ${viteConfig}`,
		styles: `ui5nps-script "${LIB}/chokidar/chokidar.js" "src/css/*.css" "ui5nps generateStyles"`,
	},
	test: {
		"default": "ui5nps-p test.ssr test.ssr2 test.test-cy-ci",
		ssr: `mocha test/ssr`,
		ssr2: "node -e \"import('./dist/Device.js')\"",
		"test-cy-ci": {
			"default": "ui5nps generateTestTemplates test.test-cy-ci.cypress",
			cypress: " yarn cypress run --component --browser chrome",
		},
		"test-cy-open": {
			"default": "ui5nps generateTestTemplates test.test-cy-open.cypress",
			cypress: " yarn cypress open --component --browser chrome",
		},
	},
};

export default {
	scripts,
};
