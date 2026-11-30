const { defineConfig, devices } = require("@playwright/test");
const path = require("path");

module.exports = defineConfig({
	testDir: "./",
	timeout: 30_000,
	use: {
		baseURL: "http://localhost:5190",
		headless: true,
	},
	projects: [
		{
			name: "chromium",
			use: { ...devices["Desktop Chrome"] },
		},
	],
	outputDir: "./test-results",
	testMatch: "*.spec.ts",
});
