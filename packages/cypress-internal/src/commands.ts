import { mount } from '@ui5/cypress-ct-ui5-webc';
import { renderFinished } from '@ui5/webcomponents-base/dist/Render.js';
import { setAnimationMode } from '@ui5/webcomponents-base/dist/config/AnimationMode.js';
import "cypress-real-events";
// @ts-ignore - Side-effect import: registers code coverage support commands; the package ships no .d.ts for this entry point
import '@cypress/code-coverage/support';

if (Cypress.expose("VISUAL")) {
	before(() => {
		cy.wrap(null).then(() => setAnimationMode("none"));
	});
}

Cypress.Commands.add('waitRenderFinished', () => {
	return cy.wrap(renderFinished(), { log: false });
});

Cypress.Commands.add('mount', args => {
	cy.then(() => mount(args)).then(() => {
		cy.waitRenderFinished();
		cy.wrap(document.fonts.ready, { log: false });
	});
});

const realEventCmdCallback = (originalFn: any, element: any, ...args: any) => {
	cy.waitRenderFinished();

	cy.get(element)
		.should($el => {
			const el = $el[0];
			const isCustom = el.tagName.includes("-");
			const isUI5Element = el.isUI5Element;
			const isVisible = !Cypress.dom.isHidden(el);
			const domRef = typeof el.getDomRef === "function" && el.getDomRef();

			if (isCustom && isUI5Element) {
				expect(domRef, "DOM Reference exists").to.exist;
				expect(isVisible, "Be visible").to.be.true;
			}
		})
		.then(() => originalFn(element, ...args));
};

Cypress.Commands.overwrite("focus", (originalFn, element, ...args) => {
	cy.waitRenderFinished();

	cy.get(element as any)
		.then($el => {
			const el = $el[0];
			if (el.tagName.includes("-") && typeof el.focus === "function") {
				return cy.wrap(el.focus(...args), { log: false });
			}
			return originalFn(element, ...args);
		});
});

const realEventCommands = [
	"realClick",
	"realHover",
	"realTouch",
	"realSwipe",
	"realMouseDown",
	"realMouseUp",
	"realMouseMove"
];

const realEventCommandsRest = [
	"realPress",
	"realType",
];

realEventCommands.forEach(cmd => {
	Cypress.Commands.overwrite(cmd as any, realEventCmdCallback);
});

realEventCommandsRest.forEach(cmd => {
	Cypress.Commands.overwrite(cmd as any, (originalFn, element, ...args) => {
		return cy.waitRenderFinished().then(() => {
			return originalFn(element, ...args);
		});
	});
});

Cypress.Commands.overwrite("screenshot", (originalFn, ...args) => {
	const delay = Number(Cypress.config('env')["SCREENSHOT_DELAY"] ?? 0);

	if (delay > 0) {
		return cy.wait(delay).then(() => (originalFn as any)(...args));
	}

	return (originalFn as any)(...args);
});

declare global {
	namespace Cypress {
		interface Chainable {
			mount: typeof mount;
			waitRenderFinished: () => Chainable<any>;
		}
	}
}
