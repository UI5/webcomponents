/**
 * Real-browser e2e tests for ui5-tooltip under React.
 *
 * The dev server must be running at http://localhost:5190 before this runs.
 * Two openers are exercised:
 *   - "Save" button: raw three-part markup (button + data-ui5-has-tooltip + ui5-tooltip)
 *   - "Edit" ui5-button: consuming component with tooltip="Edit item" wired internally
 */

import { test, expect, Page } from "@playwright/test";
import * as path from "path";

const SCREENSHOTS_DIR = path.join(__dirname, "screenshots");
const HOVER_DELAY = 600; // ms — slightly longer than the 500ms open delay

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Wait for the page to stabilise (React + web components registered). */
async function waitForApp(page: Page) {
	await page.waitForSelector("ui5-tooltip", { timeout: 10_000 });
	await page.waitForSelector("ui5-button", { timeout: 10_000 });
}

async function isTooltipOpen(page: Page, tooltipId: string): Promise<boolean> {
	return page.evaluate((id: string) => {
		const host = document.querySelector(`#${id}`) as HTMLElement | null;
		if (!host) return false;
		if (host.matches(":popover-open")) return true;
		const shadow = host.shadowRoot;
		if (!shadow) return false;
		const inner = shadow.querySelector("[ui5-popover]");
		return inner?.hasAttribute("open") ?? false;
	}, tooltipId);
}

async function waitForTooltipOpen(page: Page, tooltipId: string, timeout = 3000) {
	const deadline = Date.now() + timeout;
	while (Date.now() < deadline) {
		if (await isTooltipOpen(page, tooltipId)) return;
		await page.waitForTimeout(50);
	}
	throw new Error(`Tooltip #${tooltipId} did not open within ${timeout}ms`);
}

async function waitForTooltipClosed(page: Page, tooltipId: string, timeout = 3000) {
	const deadline = Date.now() + timeout;
	while (Date.now() < deadline) {
		if (!(await isTooltipOpen(page, tooltipId))) return;
		await page.waitForTimeout(50);
	}
	throw new Error(`Tooltip #${tooltipId} did not close within ${timeout}ms`);
}

async function screenshot(page: Page, name: string) {
	const p = path.join(SCREENSHOTS_DIR, `${name}.png`);
	await page.screenshot({ path: p });
	return p;
}

async function anyTooltipOpen(page: Page): Promise<boolean> {
	return page.evaluate(() => {
		// Check light-DOM tooltips
		const tooltips = Array.from(document.querySelectorAll("ui5-tooltip"));
		for (const t of tooltips) {
			if (t.matches(":popover-open")) return true;
		}
		// Check tooltips inside ui5-button shadow roots
		const buttons = Array.from(document.querySelectorAll("ui5-button"));
		for (const b of buttons) {
			const shadow = (b as HTMLElement).shadowRoot;
			if (!shadow) continue;
			const inner = Array.from(shadow.querySelectorAll("ui5-tooltip"));
			for (const t of inner) {
				if (t.matches(":popover-open")) return true;
				const tShadow = (t as HTMLElement).shadowRoot;
				if (tShadow?.querySelector("[ui5-popover][open]")) return true;
			}
		}
		return false;
	});
}

// ---------------------------------------------------------------------------
// Suite for the raw "Save" opener
// ---------------------------------------------------------------------------

test.describe("Raw Save button opener (data-ui5-has-tooltip + ui5-tooltip)", () => {
	const TOOLTIP_ID = "t1";
	const OPENER_SEL = `[data-ui5-has-tooltip="${TOOLTIP_ID}"]`;
	const TOOLTIP_TEXT = "Save the document";

	test.beforeEach(async ({ page }) => {
		await page.goto("/");
		await waitForApp(page);
	});

	test("hover opens the tooltip after ~500ms delay", async ({ page }) => {
		const opener = page.locator(OPENER_SEL);
		await opener.hover();
		// Before delay elapses it should still be closed.
		expect(await isTooltipOpen(page, TOOLTIP_ID)).toBe(false);
		// Wait for the delay to elapse.
		await waitForTooltipOpen(page, TOOLTIP_ID, 2000);
		await screenshot(page, "save-hover-open");

		// Verify the tooltip text is correct.
		const tooltipText = await page.evaluate((id: string) => {
			const host = document.querySelector(`#${id}`) as HTMLElement | null;
			if (!host) return "";
			const shadow = host.shadowRoot;
			if (!shadow) return host.textContent?.trim() ?? "";
			return shadow.querySelector(".ui5-tooltip-text")?.textContent?.trim()
				?? shadow.textContent?.trim()
				?? "";
		}, TOOLTIP_ID);
		expect(tooltipText).toContain(TOOLTIP_TEXT);
	});

	test("mouse-out closes the tooltip", async ({ page }) => {
		const opener = page.locator(OPENER_SEL);
		await opener.hover();
		await waitForTooltipOpen(page, TOOLTIP_ID, 2000);

		// Move away.
		await page.mouse.move(0, 0);
		await waitForTooltipClosed(page, TOOLTIP_ID, 2000);
	});

	test("keyboard focus opens the tooltip", async ({ page }) => {
		await page.keyboard.press("Tab");
		await page.waitForTimeout(100);

		const focused = await page.evaluate(() => document.activeElement?.textContent?.trim());
		expect(focused).toBe("Save");

		await waitForTooltipOpen(page, TOOLTIP_ID, 2000);
	});

	test("Escape closes the tooltip after keyboard-open", async ({ page }) => {
		await page.keyboard.press("Tab");
		await waitForTooltipOpen(page, TOOLTIP_ID, 2000);

		await page.keyboard.press("Escape");
		await waitForTooltipClosed(page, TOOLTIP_ID, 1500);
	});

	test("activation (Enter) closes the tooltip", async ({ page }) => {
		await page.keyboard.press("Tab");
		await waitForTooltipOpen(page, TOOLTIP_ID, 2000);

		await page.keyboard.press("Enter");
		await waitForTooltipClosed(page, TOOLTIP_ID, 1500);
	});

	test("aria-describedby: opener accessible description equals tooltip text", async ({ page }) => {
		const opener = page.locator(OPENER_SEL);
		// Playwright resolves aria-describedby across the flat DOM.
		await expect(opener).toHaveAccessibleDescription(TOOLTIP_TEXT);
	});
});

// ---------------------------------------------------------------------------
// Suite for ui5-button with tooltip="Edit item"
// ---------------------------------------------------------------------------

test.describe("ui5-button with tooltip='Edit item'", () => {
	const BUTTON_SEL = "ui5-button[icon='edit']";
	const TOOLTIP_TEXT = "Edit item";

	test.beforeEach(async ({ page }) => {
		await page.goto("/");
		await waitForApp(page);
	});

	test("hover opens the tooltip for ui5-button", async ({ page }) => {
		const btn = page.locator(BUTTON_SEL);
		await btn.hover();
		await page.waitForTimeout(HOVER_DELAY);

		const open = await anyTooltipOpen(page);
		await screenshot(page, "button-hover-open");
		expect(open).toBe(true);
	});

	test("mouse-out closes the tooltip for ui5-button", async ({ page }) => {
		const btn = page.locator(BUTTON_SEL);
		await btn.hover();
		await page.waitForTimeout(HOVER_DELAY);

		await page.mouse.move(0, 0);
		await page.waitForTimeout(HOVER_DELAY + 200);

		expect(await anyTooltipOpen(page)).toBe(false);
	});

	test("keyboard focus opens tooltip for ui5-button (Tab twice)", async ({ page }) => {
		await page.keyboard.press("Tab");
		await page.keyboard.press("Tab");
		await page.waitForTimeout(100);

		const isFocused = await page.evaluate((sel: string) => {
			return document.activeElement?.matches(sel) ?? false;
		}, BUTTON_SEL);
		expect(isFocused).toBe(true);

		await page.waitForTimeout(HOVER_DELAY);
		expect(await anyTooltipOpen(page)).toBe(true);
	});

	test("Escape closes tooltip for ui5-button", async ({ page }) => {
		await page.keyboard.press("Tab");
		await page.keyboard.press("Tab");
		await page.waitForTimeout(HOVER_DELAY);

		await page.keyboard.press("Escape");
		await page.waitForTimeout(200);

		expect(await anyTooltipOpen(page)).toBe(false);
	});

	test("a11y wiring: icon-only ui5-button carries tooltip text as accessible label and description", async ({ page }) => {
		// Icon-only ui5-button does NOT use aria-describedby (that would cause
		// double-announcement since the tooltip text is already the accessible name).
		// Instead it uses aria-label on the native button and data-ui5-has-tooltip
		// to drive the gesture delegation. The tooltip component in the shadow root
		// contains the tooltip text. This test verifies all three layers.
		const result = await page.evaluate((sel: string) => {
			const btn = document.querySelector(sel) as HTMLElement | null;
			if (!btn) return null;
			const shadow = btn.shadowRoot;
			if (!shadow) return null;
			const nativeBtn = shadow.querySelector("button");
			const tooltipEl = shadow.querySelector("ui5-tooltip");
			return {
				// Native button aria-label (accessible name for icon-only button)
				nativeBtnAriaLabel: nativeBtn?.getAttribute("aria-label") ?? null,
				// gesture delegation attribute
				nativeBtnHasTooltip: nativeBtn?.getAttribute("data-ui5-has-tooltip") ?? null,
				// tooltip text content (what the visual tooltip shows)
				tooltipText: tooltipEl?.textContent?.trim() ?? null,
				// tooltip id matches the has-tooltip value
				tooltipId: (tooltipEl as HTMLElement)?.id ?? null,
				// tooltip has role=tooltip (a11y requirement)
				tooltipRole: tooltipEl?.getAttribute("role") ?? null,
			};
		}, BUTTON_SEL);

		expect(result).not.toBeNull();
		expect(result!.nativeBtnAriaLabel).toBe(TOOLTIP_TEXT);
		expect(result!.tooltipText).toBe(TOOLTIP_TEXT);
		// Gesture delegation: has-tooltip value points to the tooltip id
		expect(result!.nativeBtnHasTooltip).toBe(result!.tooltipId);
		// ARIA role
		expect(result!.tooltipRole).toBe("tooltip");
	});
});

// ---------------------------------------------------------------------------
// Screenshot evidence
// ---------------------------------------------------------------------------

test("screenshot evidence: Save tooltip open (top layer)", async ({ page }) => {
	await page.goto("/");
	await waitForApp(page);

	const opener = page.locator(`[data-ui5-has-tooltip="t1"]`);
	await opener.hover();
	await waitForTooltipOpen(page, "t1", 2000);

	const p = await screenshot(page, "evidence-save-tooltip-open");
	console.log(`Screenshot saved: ${p}`);

	// Also capture accessible description as evidence.
	const desc = await page.evaluate(() => {
		const opener = document.querySelector(`[data-ui5-has-tooltip="t1"]`);
		return opener?.getAttribute("aria-describedby") ?? null;
	});
	console.log(`aria-describedby attribute: ${desc}`);
	expect(desc).toBe("t1");
});
