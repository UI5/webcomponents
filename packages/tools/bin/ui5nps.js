#!/usr/bin/env node

import fs from "fs";
import path from "path";
import { exec } from "child_process";
import { pathToFileURL } from "url";
import { parseArgsStringToArgv } from "string-argv";

const SCRIPT_NAMES = [
	"package-scripts.js",
	"package-scripts.cjs",
	"package-scripts.mjs"
]

function isVerbose() {
	return process.env.UI5_VERBOSE === "true";
}

function verboseLog(...args) {
	if (isVerbose()) {
		console.log(...args);
	}
}

class Parser {
	scripts;
	envs;
	parsedScripts = new Map();
	resolvedScripts = new Map();

	constructor(scripts, envs) {
		this.scripts = scripts;
		this.envs = envs;

		this.parseScripts();

		[...this.parsedScripts.keys()].forEach(key => {
			this.resolveScripts(`${key}`);
		});
	}

	static async create() {
		const { scripts, envs } = await Parser.getScripts();
		return new Parser(scripts, envs);
	}

	parseScripts(scripts = this.scripts, parentKey = "") {
		for (const [key, value] of Object.entries(scripts)) {
			if (key === "__ui5envs") continue;

			if (parentKey && key === "default") {
				this.parsedScripts.set(parentKey, value);
			}

			const fullKey = parentKey ? `${parentKey}.${key}` : key;

			if (typeof value === "string") {
				this.parsedScripts.set(fullKey, value);
			} else if (typeof value === "object") {
				this.parseScripts(value, fullKey);
			} else {
				throw new Error(`Invalid script definition for key: ${fullKey}`);
			}
		}
	}

	resolveScripts(commandName) {
		if (this.resolvedScripts.has(commandName)) {
			return this.resolvedScripts.get(commandName);
		}

		let executableCommand = this.parsedScripts.get(commandName);
		if (executableCommand === undefined) {
			throw new Error(`Command "${commandName}" not found in scripts`);
		}

		if (!executableCommand.startsWith("ui5nps") || executableCommand.startsWith("ui5nps-script")) {
			this.resolvedScripts.set(commandName, { commandName, commands: [executableCommand], parallel: false });
			return this.resolvedScripts.get(commandName);
		}

		const parts = executableCommand.trim().split(" ").filter(Boolean).slice(1);
		const commands = [];
		for (const part of parts) {
			if (!this.parsedScripts.has(part)) {
				throw new Error(`Referenced command "${part}" not found in scripts`);
			}

			const parsedScript = this.parsedScripts.get(part);

			if (parsedScript && (parsedScript.startsWith("ui5nps") || parsedScript.startsWith("ui5nps-p"))) {
				this.resolveScripts(part);
			}

			commands.push(this.resolvedScripts.get(part) || { commandName: part, commands: [parsedScript], parallel: parsedScript.startsWith("ui5nps-p") });
		}

		this.resolvedScripts.set(commandName, { commandName, commands, parallel: executableCommand.startsWith("ui5nps-p") });

		return this.resolvedScripts.get(commandName);
	}

	static async getScripts() {
		let packageScriptPath;

		for (const scriptName of SCRIPT_NAMES) {
			const filePath = path.join(process.cwd(), scriptName);
			if (fs.existsSync(filePath)) {
				packageScriptPath = filePath;
				break;
			}
		}

		if (!packageScriptPath) {
			console.error("No package-scripts.js/cjs/mjs file found in the current directory.");
			process.exit(1);
		}

		const importedScript = await import(pathToFileURL(packageScriptPath).href);
		const packageScript = importedScript.default ?? importedScript;

		const scripts = packageScript.scripts ?? packageScript;

		if (!scripts || typeof scripts !== "object") {
			console.error("No valid 'scripts' object found in package-scripts file.");
			process.exit(1);
		}

		const envs = JSON.parse(JSON.stringify(scripts.__ui5envs || {}));

		Object.entries(envs).forEach(([key, value]) => {
			envs[key] = String(value);
		});

		if (envs && typeof envs !== "object") {
			console.error("No valid 'envs' object found in package-scripts file.");
			process.exit(1);
		}

		return { scripts, envs };
	}

	async executeCommand(command, commandName = "unknown") {
		if (typeof command === "string" && command) {
			return new Promise(async (resolve, reject) => {
				if (command.trim().startsWith("ui5nps-script")) {
					const argv = parseArgsStringToArgv(command);
					if (!path.isAbsolute(argv[1])) {
						throw new Error(`Script path must be absolute: ${argv[1]}`);
					}

					const importPath = pathToFileURL(argv[1]).href;
					const importedContent = await import(importPath);
					const _ui5mainFn = importedContent._ui5mainFn ?? importedContent.default?._ui5mainFn;

					if (!_ui5mainFn) {
						return reject(new Error(`No valid _ui5mainFn function exported from ${argv[1]} tried to be executed with ui5nps-script. Either provide a valid _ui5mainFn function or use another way to execute the script (via node).`));
					}

					verboseLog(` |  Executing command ${commandName} as module.`);
					const result = _ui5mainFn(argv);

					if (result instanceof Promise) {
						return result.then(resolve).catch(reject);
					} else {
						return resolve();
					}
				}

				verboseLog(` |  Executing command ${commandName} as command.\n    Running: ${command}`);
				const child = exec(command, { stdio: "inherit", env: { ...process.env, ...this.envs } });

				child.stdout.on("data", (data) => {
					verboseLog(data);
				});

				child.stderr.on("data", (data) => {
					console.error(data);
				});

				child.on("error", (err) => {
					console.error("Failed to start:", err);
					reject(err);
				});

				child.on("close", (code) => {
					code === 0 ? resolve() : reject(new Error(`Exit ${code}`));
				});
			});
		} else if (typeof command === "object" && command.commands) {
			if (command.parallel) {
				const promises = command.commands.filter(Boolean).map(cmd => this.executeCommand(cmd, cmd.commandName || commandName));
				await Promise.all(promises);
			} else {
				for (const cmd of command.commands) {
					await this.executeCommand(cmd, cmd.commandName || commandName);
				}
			}
		}
	}

	async execute(commandName) {
		const command = this.resolvedScripts.get(commandName);

		if (!command) {
			throw new Error(`Command "${commandName}" not found in scripts`);
		}

		return this.executeCommand(this.resolvedScripts.get(commandName), commandName);
	}
}

const commands = process.argv.slice(2).filter(arg => arg !== "--verbose" && arg !== "-v");
const verbose = process.argv.includes("--verbose") || process.argv.includes("-v");

if (verbose) {
	process.env.UI5_VERBOSE = "true";
}

if (commands.length === 0) {
	console.error("Usage: ui5nps [--verbose|-v] <command> [command2] [command3] ...");
	console.error("No commands provided.");
	process.exit(1);
}

const parser = await Parser.create();

if (commands.includes("--help") || commands.includes("-h")) {
	console.log("Usage: ui5nps [--verbose|-v] <command> [command2] [command3] ...");
	console.log("\nOptions:");
	console.log("  --verbose, -v    Show detailed output (default: quiet, errors only)");
	console.log("\nAvailable commands:");
	for (const [key, value] of parser.parsedScripts.entries()) {
		console.log(`  - ${key}: ${value}`);
	}
	process.exit(0);
}

try {
	process.env = { ...process.env, ...parser.envs };

	for (const commandName of commands) {
		await parser.execute(commandName);
	}
} catch (error) {
	console.error("Error executing commands:", error);
	process.exit(1);
}
