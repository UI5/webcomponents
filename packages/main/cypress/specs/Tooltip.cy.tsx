import Tooltip from "../../src/Tooltip.js";
import ResizeHandler from "@ui5/webcomponents-base/dist/delegate/ResizeHandler.js";

describe("Tooltip", () => {
	// Some tests change the root font size; never leak it into the next test.
	afterEach(() => {
		cy.document().then(doc => { doc.documentElement.style.removeProperty("font-size"); });
	});
	// Kept before the cy.clock tests: a fake-clock-captured render timer stalls later renderFinished() calls.
	it("leaves no window resize listener behind when closed before the open event lands", () => {
		// The inner popover fires `open` asynchronously; closing first must not attach a listener late.
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt">Hello world</Tooltip>
			</>
		);

		const active = new Set<EventListenerOrEventListenerObject>();
		cy.window().then(win => {
			const add = win.addEventListener.bind(win);
			const remove = win.removeEventListener.bind(win);
			cy.stub(win, "addEventListener").callsFake((type: string, fn: EventListenerOrEventListenerObject, opts?: AddEventListenerOptions | boolean) => {
				type === "resize" && active.add(fn);
				add(type, fn, opts);
			});
			cy.stub(win, "removeEventListener").callsFake((type: string, fn: EventListenerOrEventListenerObject, opts?: EventListenerOptions | boolean) => {
				type === "resize" && active.delete(fn);
				remove(type, fn, opts);
			});
		});

		// Close as soon as the inner popover starts opening, before its async `open` event.
		let lateOpenFired = false;
		cy.get("#tt").then($el => {
			const tt = $el[0] as Tooltip;
			const popover = tt.shadowRoot!.querySelector("[ui5-popover]")!;
			popover.addEventListener("before-open", () => {
				tt.open = false;
			}, { once: true });
			popover.addEventListener("open", () => {
				lateOpenFired = true;
			}, { once: true });
			tt.open = true;
		});

		cy.wrap(null).should(() => expect(lateOpenFired, "inner popover's late open event").to.equal(true));
		cy.get("#tt").should("have.prop", "open", false);
		cy.then(() => expect(active.size, "resize listeners still attached").to.equal(0));
	});

	it("tracks window resize while open and stops when the inner popover closes itself", () => {
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt">Hello world</Tooltip>
			</>
		);

		const active = new Set<EventListenerOrEventListenerObject>();
		cy.window().then(win => {
			const add = win.addEventListener.bind(win);
			const remove = win.removeEventListener.bind(win);
			cy.stub(win, "addEventListener").callsFake((type: string, fn: EventListenerOrEventListenerObject, opts?: AddEventListenerOptions | boolean) => {
				type === "resize" && active.add(fn);
				add(type, fn, opts);
			});
			cy.stub(win, "removeEventListener").callsFake((type: string, fn: EventListenerOrEventListenerObject, opts?: EventListenerOptions | boolean) => {
				type === "resize" && active.delete(fn);
				remove(type, fn, opts);
			});
		});

		cy.get("#tt").invoke("prop", "open", true);
		cy.get("#tt").should("have.prop", "open", true);
		cy.wrap(null).should(() => expect(active.size, "resize tracked while open").to.be.greaterThan(0));

		// Close from the inner popover (as Escape handled there would).
		cy.get("#tt").shadow().find("[ui5-popover]").invoke("prop", "open", false);
		cy.get("#tt").should("have.prop", "open", false);
		cy.then(() => expect(active.size, "resize listeners after close").to.equal(0));
	});

	it("stops observing the bubble size when it closes", () => {
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt">Hello world</Tooltip>
			</>
		);

		const observed = new Set<HTMLElement>();
		const register = ResizeHandler.register.bind(ResizeHandler);
		const deregister = ResizeHandler.deregister.bind(ResizeHandler);
		cy.stub(ResizeHandler, "register").callsFake((el: HTMLElement, cb: () => void) => {
			el.matches("[part='content']") && observed.add(el);
			register(el, cb);
		});
		cy.stub(ResizeHandler, "deregister").callsFake((el: HTMLElement, cb: () => void) => {
			observed.delete(el);
			deregister(el, cb);
		});

		cy.get("#tt").invoke("prop", "open", true);
		cy.wrap(null).should(() => expect(observed.size, "bubble observed while open").to.equal(1));
		cy.get("#tt").invoke("prop", "open", false);
		cy.wrap(null).should(() => expect(observed.size, "bubble observed after close").to.equal(0));
	});

	it("keeps the tooltip open when a spurious mouseout fires with the pointer still over the opener", () => {
		// Opening promotes the popover to the top layer, which fires a spurious mouseout
		// on the still-hovered opener; it must NOT close (else it flickers / sticks closed).
		cy.clock(undefined, ["setTimeout", "clearTimeout"]);
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt" style="margin:3rem">Hover me</button>
				<Tooltip id="tt">Hovered text</Tooltip>
			</>
		);

		cy.get("[data-ui5-has-tooltip='tt']").trigger("mouseover");
		cy.tick(500);
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).open, "open after hover").to.equal(true));

		// Mouseout whose coordinates land on the opener (the spurious top-layer one).
		cy.get("[data-ui5-has-tooltip='tt']").then($btn => {
			const rect = $btn[0].getBoundingClientRect();
			$btn[0].dispatchEvent(new MouseEvent("mouseout", {
				bubbles: true,
				composed: true,
				clientX: Math.round(rect.left + rect.width / 2),
				clientY: Math.round(rect.top + rect.height / 2),
			}));
		});
		cy.tick(500);
		// Assert synchronously — a retrying attribute check would be satisfied by the flicker's reopen.
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).open, "still open after spurious mouseout").to.equal(true));
	});

	it("closes when the pointer genuinely leaves the opener", () => {
		// A mouseout whose coordinates fall outside the opener is a real leave and
		// must close the tooltip after the delay.
		cy.clock(undefined, ["setTimeout", "clearTimeout"]);
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt" style="margin:3rem">Hover me</button>
				<Tooltip id="tt">Hovered text</Tooltip>
			</>
		);

		cy.get("[data-ui5-has-tooltip='tt']").trigger("mouseover");
		cy.tick(500);
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "open");

		cy.get("[data-ui5-has-tooltip='tt']").then($btn => {
			$btn[0].dispatchEvent(new MouseEvent("mouseout", {
				bubbles: true,
				composed: true,
				clientX: 0,
				clientY: 0,
			}));
		});
		cy.tick(500);
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).open, "closed after genuine leave").to.equal(false));
	});

	it("reopens on a second hover after the first hover closes", () => {
		// Full hover → leave → hover-again cycle on the same opener.
		cy.clock(undefined, ["setTimeout", "clearTimeout"]);
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt" style="margin:3rem">Hover me</button>
				<Tooltip id="tt">Hovered text</Tooltip>
			</>
		);

		cy.get("[data-ui5-has-tooltip='tt']").trigger("mouseover");
		cy.tick(500);
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "open");

		// Genuine leave (coordinates outside the opener).
		cy.get("[data-ui5-has-tooltip='tt']").then($btn => {
			$btn[0].dispatchEvent(new MouseEvent("mouseout", {
				bubbles: true, composed: true, clientX: 0, clientY: 0,
			}));
		});
		cy.tick(500);
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).open, "closed after leave").to.equal(false));

		// Second hover must open it again.
		cy.get("[data-ui5-has-tooltip='tt']").trigger("mouseover");
		cy.tick(500);
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).open, "reopened on second hover").to.equal(true));
	});

	it("propagates open end-to-end: host popover, inner popover, bubble and events", () => {
		// Setting `open` must drive the whole chain, not just the property:
		// host popover (top layer) -> template -> inner ui5-popover -> visible bubble -> events.
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt" style="margin:3rem">Open</button>
				<Tooltip id="tt">End to end</Tooltip>
			</>
		);

		cy.get("#tt").then($el => {
			$el[0].addEventListener("open", cy.stub().as("open"));
			$el[0].addEventListener("close", cy.stub().as("close"));
		});

		// --- open ---
		cy.get("#tt").then($el => (($el[0] as Tooltip).open = true));

		// property reflects
		cy.get("#tt").should($el => expect(($el[0] as Tooltip).open, "property").to.equal(true));
		// host popover promoted to the top layer (not display:none)
		cy.get("#tt").should($el => {
			expect($el[0].matches(":popover-open"), "host :popover-open").to.equal(true);
			expect(getComputedStyle($el[0]).display, "host display").to.not.equal("none");
		});
		// inner ui5-popover opened
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "open");
		// the visible bubble shows the text
		cy.get("#tt").shadow().find(".ui5-tooltip-text")
			.should("be.visible")
			.and("contain.text", "End to end");
		// open event fired exactly once
		cy.get("@open").should("have.been.calledOnce");

		// --- close ---
		cy.get("#tt").then($el => (($el[0] as Tooltip).open = false));

		cy.get("#tt").should($el => expect(($el[0] as Tooltip).open, "property after close").to.equal(false));
		cy.get("#tt").should($el => {
			expect($el[0].matches(":popover-open"), "host :popover-open after close").to.equal(false);
			expect(getComputedStyle($el[0]).display, "host display after close").to.equal("none");
		});
		cy.get("#tt").shadow().find("[ui5-popover]").should("not.have.attr", "open");
		cy.get("@close").should("have.been.calledOnce");
	});

	it("removes its top-layer footprint when closed", () => {
		// setting open=false must retract the host popover from the top layer, not just
		// flip the inner popover's open attribute; otherwise the closed tooltip
		// keeps a display:block footprint over the page.
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt">Hello world</Tooltip>
			</>
		);

		cy.get("#tt").then($el => {
			const tt = $el[0] as Tooltip;
			tt.open = true;
			expect(tt.matches(":popover-open"), "host open after open=true").to.equal(true);
			tt.open = false;
			expect(tt.matches(":popover-open"), "host open after open=false").to.equal(false);
			expect(getComputedStyle(tt).display, "host display after open=false").to.equal("none");
		});
	});

	it("does not open before the hover delay elapses", () => {
		// A partial tick below the delay must leave the tooltip closed; it may
		// only open once the full hover delay has passed.
		cy.clock(undefined, ["setTimeout", "clearTimeout"]);
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt" style="margin:3rem">Hover me</button>
				<Tooltip id="tt">Hovered text</Tooltip>
			</>
		);

		cy.get("[data-ui5-has-tooltip='tt']").trigger("mouseover");
		cy.tick(50);
		cy.get("#tt").then($el => {
			expect(($el[0] as Tooltip).open, "open after a 50ms partial tick").to.equal(false);
		});
		cy.tick(450);
		cy.get("#tt").then($el => {
			expect(($el[0] as Tooltip).open, "open after the full delay").to.equal(true);
		});
	});

	it("slots its text content into the popover when opened", () => {
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt">Hello world</Tooltip>
			</>
		);

		cy.get("#tt").then($el => {
			($el[0] as Tooltip).open = true;
		});

		cy.get("#tt").shadow().find(".ui5-tooltip-text").should("contain.text", "Hello world");
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "open");
	});

	it("reflects live edits to its text content in the open popover", () => {
		// The text is slotted light-DOM content; editing it must re-render the bubble.
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt">Initial</Tooltip>
			</>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).open = true);
		cy.get("#tt").shadow().find(".ui5-tooltip-text").should("have.text", "Initial");
		// Edit after the bubble has settled, so no pending render picks it up by chance.
		cy.wait(300);

		cy.get("#tt").then($el => { $el[0].textContent = "Edited live"; });
		cy.get("#tt").shadow().find(".ui5-tooltip-text").should("have.text", "Edited live");
	});

	it("reflects edits inside nested elements of its text", () => {
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt">Save <span id="inner">draft</span></Tooltip>
			</>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).open = true);
		cy.get("#tt").shadow().find(".ui5-tooltip-text").should("have.text", "Save draft");
		cy.wait(300);

		cy.get("#inner").then($inner => { $inner[0].firstChild!.nodeValue = "document"; });
		cy.get("#tt").shadow().find(".ui5-tooltip-text").should("have.text", "Save document");
	});

	it("renders HTML in its text as plain text", () => {
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt"><b>Bold</b> and <i>italic</i></Tooltip>
			</>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).open = true);
		cy.get("#tt").shadow().find(".ui5-tooltip-text").should($txt => {
			expect($txt.text()).to.equal("Bold and italic");
			expect($txt[0].children.length, "no markup rendered").to.equal(0);
		});
	});

	it("fires no extra open event when open is set to true again", () => {
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt">Hello world</Tooltip>
			</>
		);

		cy.get("#tt").then($el => {
			$el[0].addEventListener("open", cy.stub().as("open"));
			($el[0] as Tooltip).open = true;
			($el[0] as Tooltip).open = true;
		});
		cy.get("@open").should("have.been.calledOnce");
	});

	it("open=false hides the popover and open reflects state", () => {
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt">Hello world</Tooltip>
			</>
		);

		cy.get("#tt").then($el => {
			const tt = $el[0] as Tooltip;
			expect(tt.open).to.equal(false);
			tt.open = true;
			expect(tt.open).to.equal(true);
		});

		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "open");

		cy.get("#tt").then($el => {
			const tt = $el[0] as Tooltip;
			tt.open = false;
			expect(tt.open).to.equal(false);
		});

		cy.get("#tt").shadow().find("[ui5-popover]").should("not.have.attr", "open");
	});

	it("fires the open event after it opens", () => {
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt">Hello world</Tooltip>
			</>
		);

		cy.get("#tt").then($el => {
			$el[0].addEventListener("open", cy.stub().as("open"));
			($el[0] as Tooltip).open = true;
		});
		cy.get("@open").should("have.been.calledOnce");
	});

	it("fires the close event after it closes", () => {
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt">Hello world</Tooltip>
			</>
		);

		cy.get("#tt").then($el => {
			($el[0] as Tooltip).open = true;
		});
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "open");
		cy.get("#tt").then($el => {
			$el[0].addEventListener("close", cy.stub().as("close"));
			($el[0] as Tooltip).open = false;
		});
		cy.get("@close").should("have.been.calledOnce");
	});

	it("stays closed (and fires no open event) when there is no text content", () => {
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt"></Tooltip>
			</>
		);

		cy.get("#tt").then($el => {
			$el[0].addEventListener("open", cy.stub().as("open"));
			($el[0] as Tooltip).open = true;
			expect(($el[0] as Tooltip).open).to.equal(false);
		});

		cy.get("#tt").shadow().find("[ui5-popover]").should("not.have.attr", "open");
		cy.get("@open").should("not.have.been.called");
	});

	it("sets role=tooltip on its host so aria-describedby targets a valid node", () => {
		cy.mount(<Tooltip id="tt">Some text</Tooltip>);

		cy.get("#tt").should("have.attr", "role", "tooltip");
	});

	it("keeps its text as the aria-describedby description source", () => {
		cy.mount(<Tooltip id="tt">Described text</Tooltip>);
		cy.get("#tt").should("have.text", "Described text");
		cy.get("#tt").should("not.have.attr", "aria-label");
	});

	it("adds no layout footprint when closed", () => {
		cy.mount(
			<>
				<button id="f1">F1</button>
				<Tooltip id="tt">hidden</Tooltip>
				<button id="f2">F2</button>
			</>
		);
		// With the tooltip host hidden (no footprint), F1 and F2 sit adjacent.
		cy.get("#f1").then($f1 => {
			const f1 = $f1[0].getBoundingClientRect();
			cy.get("#f2").then($f2 => {
				const f2 = $f2[0].getBoundingClientRect();
				expect(f2.left - f1.right).to.be.lessThan(6);
			});
		});
		cy.get("#tt").then($el => {
			expect(getComputedStyle($el[0]).display).to.equal("none");
		});
	});

	it("stays open and does not throw when opened twice", () => {
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt">Twice</Tooltip>
			</>
		);
		cy.get("#tt").then($el => {
			const tt = $el[0] as Tooltip;
			tt.open = true;
			tt.open = true; // must not throw InvalidStateError
			expect(tt.open).to.equal(true);
		});
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "open");
	});

	it("opens on hover over the opener after the internal delay", () => {
		// Fake only timeout timers so the delay is clock-driven while rAF stays real.
		cy.clock(undefined, ["setTimeout", "clearTimeout"]);
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt" style="margin:3rem">Hover me</button>
				<Tooltip id="tt">Hovered text</Tooltip>
			</>
		);

		cy.get("[data-ui5-has-tooltip='tt']").trigger("mouseover");
		// Before the delay elapses it stays closed.
		cy.get("#tt").shadow().find("[ui5-popover]").should("not.have.attr", "open");
		cy.tick(500);
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "open");
	});

	it("closes on Escape", () => {
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Opener</button>
				<Tooltip id="tt">Escape text</Tooltip>
			</>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).open = true);
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "open");

		cy.get("body").trigger("keydown", { key: "Escape" });
		cy.get("#tt").shadow().find("[ui5-popover]").should("not.have.attr", "open");
	});

	it("opens only for the element that references it by data-ui5-has-tooltip", () => {
		cy.clock(undefined, ["setTimeout", "clearTimeout"]);
		cy.mount(
			<>
				<button id="btn" data-ui5-has-tooltip="tt" aria-describedby="tt">Opener</button>
				<button id="other">Not an opener</button>
				<Tooltip id="tt">Docked text</Tooltip>
			</>
		);

		// Hovering the referencing opener opens the tooltip.
		cy.get("#btn").trigger("mouseover");
		cy.tick(500);
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "open");

		// Pointer genuinely leaves the opener (coordinates outside it) → closes.
		cy.get("#btn").trigger("mouseout", { clientX: 0, clientY: 0 });
		cy.tick(500);
		cy.get("#tt").shadow().find("[ui5-popover]").should("not.have.attr", "open");

		// Hovering an unrelated element does not open it.
		cy.get("#other").trigger("mouseover");
		cy.tick(500);
		cy.get("#tt").shadow().find("[ui5-popover]").should("not.have.attr", "open");
	});

	it("closes a tooltip when the pointer moves to another opener", () => {
		cy.clock(undefined, ["setTimeout", "clearTimeout"]);
		cy.mount(
			<>
				<button id="a" data-ui5-has-tooltip="ta" aria-describedby="ta">A</button>
				<button id="b" data-ui5-has-tooltip="tb" aria-describedby="tb">B</button>
				<Tooltip id="ta">Tooltip A</Tooltip>
				<Tooltip id="tb">Tooltip B</Tooltip>
			</>
		);
		cy.get("#a").trigger("mouseover");
		cy.tick(500);
		cy.get("#ta").shadow().find("[ui5-popover]").should("have.attr", "open");
		cy.get("#a").trigger("mouseout");
		cy.get("#b").trigger("mouseover");
		cy.tick(500);
		cy.get("#tb").shadow().find("[ui5-popover]").should("have.attr", "open");
		cy.get("#ta").shadow().find("[ui5-popover]").should("not.have.attr", "open");
	});

	it("closes a tooltip when focus moves to another opener", () => {
		cy.clock(undefined, ["setTimeout", "clearTimeout"]);
		cy.mount(
			<>
				<button id="a" data-ui5-has-tooltip="ta" aria-describedby="ta">A</button>
				<button id="b" data-ui5-has-tooltip="tb" aria-describedby="tb">B</button>
				<Tooltip id="ta">Tooltip A</Tooltip>
				<Tooltip id="tb">Tooltip B</Tooltip>
			</>
		);

		// Open A on focus.
		cy.get("#a").focus();
		cy.tick(500);
		cy.get("#ta").shadow().find("[ui5-popover]").should("have.attr", "open");

		// Move focus to B: A must close.
		cy.get("#b").focus();
		cy.tick(500);
		cy.get("#ta").shadow().find("[ui5-popover]").should("not.have.attr", "open");
	});

	it("suppresses focus restore so closing does not pull focus back to the opener", () => {
		// Regression: a focus-opened tooltip must not restore focus to the opener on
		// close (that would override the user's Tab and look like a focus trap).
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Opener</button>
				<Tooltip id="tt">Hello world</Tooltip>
			</>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).open = true);
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "open");
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.prop", "preventFocusRestore", true);
	});

	it("renders no focus-trap sentinels in its open popover", () => {
		// The non-interactive tooltip opts its inner popover out of the shared
		// focus trap, so neither trap sentinel is present.
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Opener</button>
				<Tooltip id="tt">Hello world</Tooltip>
			</>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).open = true);
		cy.get("#tt").shadow().find("[ui5-popover]")
			.shadow()
			.find("[data-ui5-focus-trap]")
			.should("not.exist");
	});

	it("resets open state when removed from the DOM while open", () => {
		// A detach while open must not leave the inner popover rendered open; open
		// reflects the reset so a re-inserted instance starts closed.
		cy.mount(
			<div id="host">
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt">Hello world</Tooltip>
			</div>
		);

		cy.get("#tt").then($el => {
			($el[0] as Tooltip).open = true;
			expect(($el[0] as Tooltip).open).to.equal(true);
		});

		// Remove the tooltip from the DOM while it is open.
		cy.get("#tt").then($el => {
			const tt = $el[0] as Tooltip;
			tt.remove();
			expect(tt.open).to.equal(false);
		});
	});

	it("exposes selectable, pointer-interactive tooltip text", () => {
		// The bubble must be hoverable and its text selectable, so the popover is
		// pointer-interactive and the text opts into selection.
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt">Selectable text</Tooltip>
			</>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).open = true);

		cy.get("#tt").shadow().find("[ui5-popover]").then($pop => {
			expect(getComputedStyle($pop[0]).pointerEvents, "popover pointer-events").to.equal("auto");
		});
		cy.get("#tt").shadow().find(".ui5-tooltip-text").then($txt => {
			expect(getComputedStyle($txt[0]).userSelect, "text user-select").to.equal("text");
		});
	});

	it("keeps the tooltip open when the pointer moves from the opener onto the bubble", () => {
		// Hover-bridge: a mouseout off the opener toward its own bubble must not close it.
		cy.clock(undefined, ["setTimeout", "clearTimeout"]);
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt" style="margin:3rem">Hover me</button>
				<Tooltip id="tt">Bridged text</Tooltip>
			</>
		);

		cy.get("[data-ui5-has-tooltip='tt']").trigger("mouseover");
		cy.tick(500);
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).open, "open after hover").to.equal(true));

		// Mouseout off the opener toward the bubble (relatedTarget = the tooltip).
		cy.get("[data-ui5-has-tooltip='tt']").then($btn => {
			cy.get("#tt").then($tip => {
				$btn[0].dispatchEvent(new MouseEvent("mouseout", {
					bubbles: true,
					composed: true,
					clientX: 0,
					clientY: 0,
					relatedTarget: $tip[0],
				}));
			});
		});
		cy.tick(500);
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).open, "still open after moving onto bubble").to.equal(true));
	});

	it("closes after the pointer leaves the bubble", () => {
		// Leaving the bubble (relatedTarget outside opener and tooltip) closes it.
		cy.clock(undefined, ["setTimeout", "clearTimeout"]);
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt" style="margin:3rem">Hover me</button>
				<Tooltip id="tt">Bridged text</Tooltip>
			</>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).open = true);
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).open).to.equal(true));

		// A mouseout originating from the bubble, leaving to the body, closes it.
		cy.get("#tt").shadow().find(".ui5-tooltip-text").then($txt => {
			$txt[0].dispatchEvent(new MouseEvent("mouseout", {
				bubbles: true,
				composed: true,
				clientX: 0,
				clientY: 0,
				relatedTarget: document.body,
			}));
		});
		cy.tick(500);
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).open, "closed after leaving the bubble").to.equal(false));
	});

	it("does not open on touch long-press when preventOnTouch is set", () => {
		// Opt-out (e.g. links): a touchstart must not arm the long-press, so the
		// opener's native menu wins on touch devices.
		cy.clock(undefined, ["setTimeout", "clearTimeout"]);
		cy.mount(
			<>
				<a href="#x" data-ui5-has-tooltip="tt" aria-describedby="tt">Link</a>
				<Tooltip id="tt" preventOnTouch={true}>No touch tooltip</Tooltip>
			</>
		);

		cy.get("[data-ui5-has-tooltip='tt']").trigger("touchstart");
		cy.tick(500);
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).open, "stays closed on long-press").to.equal(false));
	});

	it("opens on touch long-press by default", () => {
		// Without the opt-out, a long-press opens the tooltip after the long-press delay.
		cy.clock(undefined, ["setTimeout", "clearTimeout"]);
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Press</button>
				<Tooltip id="tt">Long-press tooltip</Tooltip>
			</>
		);

		cy.get("[data-ui5-has-tooltip='tt']").trigger("touchstart");
		cy.tick(500);
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).open, "open after long-press").to.equal(true));
	});

	it("clamps the tooltip text width to the viewport", () => {
		// Long text must never make the bubble wider than the viewport.
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt">
					{"This is an intentionally very long tooltip text that would overflow a narrow viewport if its width were not clamped to the available space on screen."}
				</Tooltip>
			</>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).open = true);
		cy.get("#tt").shadow().find(".ui5-tooltip-text").then($txt => {
			const width = $txt[0].getBoundingClientRect().width;
			expect(width, "text width within viewport").to.be.lessThan(window.innerWidth);
		});
	});

	it("caps the bubble at the 17rem max-width on a wide viewport", () => {
		// Long text wraps at 17rem rather than growing the bubble indefinitely.
		cy.viewport(1200, 800);
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt" style="margin:3rem">Open</button>
				<Tooltip id="tt">
					{"This is an intentionally very long single tooltip sentence that must wrap at the seventeen rem cap instead of stretching the bubble across the whole wide viewport."}
				</Tooltip>
			</>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).open = true);
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "open");
		cy.get("#tt").shadow().find(".ui5-tooltip-popover").then($pop => {
			const remPx = parseFloat(getComputedStyle(document.documentElement).fontSize);
			const width = $pop[0].getBoundingClientRect().width;
			// Allow the border-box + sub-pixel slack over the 17rem content cap.
			expect(width, "bubble width capped near 17rem").to.be.at.most(17 * remPx + 4);
			// And it actually used the width (did not collapse to a sliver).
			expect(width, "bubble used the available width up to the cap").to.be.greaterThan(12 * remPx);
		});
	});

	// Truncated text ends on a whole line that is fully visible inside the bubble (where the
	// ellipsis is drawn), instead of being cut mid-line by the bubble's edge.
	const expectTruncatedToWholeVisibleLines = () => {
		cy.get("#tt").shadow().find(".ui5-tooltip-popover").should($pop => {
			const content = $pop[0].shadowRoot!.querySelector<HTMLElement>("[part='content']")!;
			const text = $pop[0].querySelector<HTMLElement>(".ui5-tooltip-text")!;
			const textStyle = getComputedStyle(text);
			const lineHeight = parseFloat(textStyle.lineHeight);
			const contentBottom = content.getBoundingClientRect().bottom - parseFloat(getComputedStyle(content).paddingBottom);

			expect(textStyle.overflow, "text clips, no scrollbar").to.equal("hidden");
			expect(getComputedStyle(content).overflow, "content part clips, no scrollbar").to.equal("hidden");
			expect(text.scrollHeight, "text is truncated").to.be.greaterThan(text.clientHeight + lineHeight / 2);
			expect(text.getBoundingClientRect().bottom, "last line fully inside the bubble").to.be.at.most(contentBottom + 0.5);
			expect(content.getBoundingClientRect().bottom, "bubble inside the viewport").to.be.at.most(window.innerHeight);
			expect(content.getBoundingClientRect().top, "bubble inside the viewport").to.be.at.least(0);
			const lines = text.clientHeight / lineHeight;
			expect(Math.abs(lines - Math.round(lines)), "clamped to whole lines").to.be.lessThan(0.05);
		});
	};

	it("truncates with an ellipsis (does not scroll) when text is too tall for the space", () => {
		// Overlong text is clamped to the lines that fit below the opener and ends with an ellipsis.
		cy.viewport(360, 200);
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt">{"word ".repeat(400)}</Tooltip>
			</>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).open = true);
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "open");
		expectTruncatedToWholeVisibleLines();
	});

	it("truncates to the space above the opener for Top placement", () => {
		cy.viewport(360, 200);
		cy.mount(
			<div style="position:fixed;bottom:0;left:0">
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt" placement="Top">{"word ".repeat(400)}</Tooltip>
			</div>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).open = true);
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "open");
		expectTruncatedToWholeVisibleLines();
	});

	it("truncates to the viewport height for End placement", () => {
		cy.viewport(500, 200);
		cy.mount(
			<div style="position:fixed;top:80px;left:0">
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt" placement="End">{"word ".repeat(400)}</Tooltip>
			</div>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).open = true);
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "open");
		expectTruncatedToWholeVisibleLines();
	});

	it("re-truncates when the viewport shrinks while open", () => {
		cy.viewport(360, 400);
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt">{"word ".repeat(400)}</Tooltip>
			</>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).open = true);
		expectTruncatedToWholeVisibleLines();
		cy.viewport(360, 200);
		expectTruncatedToWholeVisibleLines();
	});

	it("re-truncates when the text grows while open", () => {
		cy.viewport(360, 200);
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt">Short</Tooltip>
			</>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).open = true);
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "open");
		cy.wait(300);
		cy.get("#tt").then($el => { $el[0].textContent = "word ".repeat(400); });
		expectTruncatedToWholeVisibleLines();
	});

	it("shows the full text again when it shrinks to fit while open", () => {
		cy.viewport(360, 200);
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt">{"word ".repeat(400)}</Tooltip>
			</>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).open = true);
		expectTruncatedToWholeVisibleLines();
		cy.get("#tt").then($el => { $el[0].textContent = "Now a short text that wraps onto a few lines of the bubble."; });
		cy.get("#tt").shadow().find(".ui5-tooltip-text").should($txt => {
			expect($txt.text()).to.contain("Now a short text");
			expect($txt[0].scrollHeight, "full text shown").to.be.at.most($txt[0].clientHeight + 1);
		});
	});

	it("uses the larger space when reopened in a taller viewport", () => {
		cy.viewport(360, 200);
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt">{"word ".repeat(150)}</Tooltip>
			</>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).open = true);
		expectTruncatedToWholeVisibleLines();
		cy.get("#tt").then($el => ($el[0] as Tooltip).open = false);
		cy.get("#tt").shadow().find("[ui5-popover]").should("not.have.attr", "open");
		cy.viewport(360, 700);
		cy.get("#tt").then($el => ($el[0] as Tooltip).open = true);
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "open");
		// Let the fit settle; a stale clamp would only show after it.
		cy.wait(300);
		cy.get("#tt").shadow().find(".ui5-tooltip-text").should($txt => {
			expect($txt[0].scrollHeight, "full text shown").to.be.at.most($txt[0].clientHeight + 1);
		});
	});

	it("shows fitting text in full at a fractional line height", () => {
		// 15px root font: 0.875rem line-height = 13.125px, so layout sizes are fractional.
		cy.viewport(600, 600);
		cy.document().then(doc => { doc.documentElement.style.fontSize = "15px"; });
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt">{"word ".repeat(70)}</Tooltip>
			</>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).open = true);
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "open");
		cy.wait(300);
		cy.get("#tt").shadow().find(".ui5-tooltip-text").should($txt => {
			expect($txt[0].clientHeight, "wraps to several lines").to.be.greaterThan(50);
			expect($txt[0].scrollHeight, "full text shown").to.be.at.most($txt[0].clientHeight + 1);
		});
	});

	it("truncates to whole visible lines at a fractional line height", () => {
		cy.viewport(360, 200);
		cy.document().then(doc => { doc.documentElement.style.fontSize = "15px"; });
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt">{"word ".repeat(400)}</Tooltip>
			</>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).open = true);
		expectTruncatedToWholeVisibleLines();
	});

	it("shows the full text (no truncation) when it fits the available space", () => {
		// With room to spare the bubble grows to its content: nothing is clipped.
		const text = "A short tooltip that comfortably fits.";
		cy.viewport(1200, 800);
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt" style="margin:3rem">Open</button>
				<Tooltip id="tt">{text}</Tooltip>
			</>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).open = true);
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "open");
		cy.get("#tt").shadow().find(".ui5-tooltip-text").then($txt => {
			const el = $txt[0];
			// Not clipped: scrollHeight does not exceed the visible box (within rounding).
			expect(el.scrollHeight, "no vertical clipping").to.be.at.most(el.clientHeight + 1);
			expect(el.textContent, "full text present").to.contain("comfortably fits");
		});
	});

	it("does not open on hover while text is selected inside the opener", () => {
		// A live selection anchored in the opener means a drag-select; opening the
		// tooltip would clear it, so hover must not open.
		cy.clock(undefined, ["setTimeout", "clearTimeout"]);
		cy.mount(
			<>
				<span tabindex="0" data-ui5-has-tooltip="tt" aria-describedby="tt" style="margin:3rem">Selectable opener text</span>
				<Tooltip id="tt">Opener tooltip</Tooltip>
			</>
		);

		// Select the opener's text.
		cy.get("[data-ui5-has-tooltip='tt']").then($el => {
			const range = document.createRange();
			range.selectNodeContents($el[0]);
			const sel = window.getSelection()!;
			sel.removeAllRanges();
			sel.addRange(range);
		});

		cy.get("[data-ui5-has-tooltip='tt']").trigger("mouseover");
		cy.tick(500);
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).open, "stays closed while selecting").to.equal(false));
	});

	it("does not dismiss the tooltip on a mousedown inside its bubble (copy text)", () => {
		// Pressing down inside the bubble to start a selection / copy must not close
		// the tooltip (the desktop copy-from-tooltip case).
		cy.clock(undefined, ["setTimeout", "clearTimeout"]);
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt" style="margin:3rem">Open</button>
				<Tooltip id="tt">Copy me</Tooltip>
			</>
		);

		// Open via a real hover so the delegation marks this tooltip active (a bare
		// setting open=true directly would leave activeTooltip unset, so mousedown's dismiss is a no-op).
		cy.get("[data-ui5-has-tooltip='tt']").trigger("mouseover");
		cy.tick(500);
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).open).to.equal(true));

		// Mousedown originating inside the bubble must NOT dismiss.
		cy.get("#tt").shadow().find(".ui5-tooltip-text").then($txt => {
			$txt[0].dispatchEvent(new MouseEvent("mousedown", { bubbles: true, composed: true, button: 0 }));
		});
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).open, "still open after mousedown in bubble").to.equal(true));

		// Control: a plain mousedown elsewhere DOES dismiss, proving the guard is specific.
		cy.get("body").then($body => {
			$body[0].dispatchEvent(new MouseEvent("mousedown", { bubbles: true, composed: true, button: 0 }));
		});
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).open, "closed after mousedown elsewhere").to.equal(false));
	});

	it("allows the native context menu on a desktop right-click but blocks it during a touch long-press", () => {
		cy.clock(undefined, ["setTimeout", "clearTimeout"]);
		cy.mount(
			<>
				<span data-ui5-has-tooltip="t-text" aria-describedby="t-text">Text</span>
				<Tooltip id="t-text">Text tooltip</Tooltip>
				<a href="#x" data-ui5-has-tooltip="t-link" aria-describedby="t-link">Link</a>
				<Tooltip id="t-link" preventOnTouch={true}>Link tooltip</Tooltip>
			</>
		);

		// Desktop right-click (no preceding touch): the native menu must be kept.
		cy.get("[data-ui5-has-tooltip='t-text']").then($el => {
			const ev = new MouseEvent("contextmenu", { bubbles: true, composed: true, cancelable: true });
			$el[0].dispatchEvent(ev);
			expect(ev.defaultPrevented, "desktop right-click: native menu allowed").to.equal(false);
		});

		// During a touch long-press the tooltip replaces the native callout, so block it.
		cy.get("[data-ui5-has-tooltip='t-text']").trigger("touchstart");
		cy.get("[data-ui5-has-tooltip='t-text']").then($el => {
			const ev = new MouseEvent("contextmenu", { bubbles: true, composed: true, cancelable: true });
			$el[0].dispatchEvent(ev);
			expect(ev.defaultPrevented, "touch long-press: native callout blocked").to.equal(true);
		});
		cy.get("[data-ui5-has-tooltip='t-text']").trigger("touchend");

		// A touch-opt-out opener (link) keeps its native menu even during touch.
		cy.get("[data-ui5-has-tooltip='t-link']").trigger("touchstart");
		cy.get("[data-ui5-has-tooltip='t-link']").then($el => {
			const ev = new MouseEvent("contextmenu", { bubbles: true, composed: true, cancelable: true });
			$el[0].dispatchEvent(ev);
			expect(ev.defaultPrevented, "preventOnTouch opener: native menu allowed").to.equal(false);
		});
		cy.get("[data-ui5-has-tooltip='t-link']").trigger("touchend");
	});

	it("suppresses selection on touchstart for a text opener but not for a touch-opt-out opener", () => {
		// Suppression is applied as inline styles (not a class) so it works for an
		// opener in any root — light DOM or deep in a shadow root.
		cy.clock(undefined, ["setTimeout", "clearTimeout"]);
		cy.mount(
			<>
				<span data-ui5-has-tooltip="t-text" aria-describedby="t-text">Text</span>
				<Tooltip id="t-text">Text tooltip</Tooltip>
				<a href="#x" data-ui5-has-tooltip="t-link" aria-describedby="t-link">Link</a>
				<Tooltip id="t-link" preventOnTouch={true}>Link tooltip</Tooltip>
			</>
		);

		cy.get("[data-ui5-has-tooltip='t-text']").trigger("touchstart");
		cy.get("[data-ui5-has-tooltip='t-text']").then($el => {
			expect($el[0].style.getPropertyValue("user-select"), "user-select suppressed").to.equal("none");
		});
		// Touch end restores selection.
		cy.get("[data-ui5-has-tooltip='t-text']").trigger("touchend");
		cy.get("[data-ui5-has-tooltip='t-text']").then($el => {
			expect($el[0].style.getPropertyValue("user-select"), "user-select restored").to.equal("");
		});

		// Link (preventOnTouch) is never suppressed.
		cy.get("[data-ui5-has-tooltip='t-link']").trigger("touchstart");
		cy.get("[data-ui5-has-tooltip='t-link']").then($el => {
			expect($el[0].style.getPropertyValue("user-select"), "link not suppressed").to.equal("");
		});
	});

	it("suppresses selection on an opener nested in a shadow root", () => {
		// The opener and its tooltip can live inside a shadow root; inline-style
		// suppression must still take effect there (a global class would not).
		cy.mount(<div id="shadow-host"></div>);

		cy.get("#shadow-host").then($host => {
			const root = $host[0].attachShadow({ mode: "open" });
			root.innerHTML =
				'<span data-ui5-has-tooltip="t-sh" aria-describedby="t-sh">Deep</span>'
				+ '<ui5-tooltip id="t-sh">Nested tooltip</ui5-tooltip>';
		});
		// Wait until the tooltip is rendered (and so registered with the delegation).
		cy.get("#shadow-host").shadow().find("#t-sh").shadow().find(".ui5-tooltip-popover").should("exist");

		cy.get("#shadow-host").then($host => {
			const root = $host[0].shadowRoot!;
			const opener = root.querySelector<HTMLElement>("[data-ui5-has-tooltip='t-sh']")!;
			opener.dispatchEvent(new Event("touchstart", { bubbles: true, composed: true }));
			expect(opener.style.getPropertyValue("user-select"), "nested opener suppressed").to.equal("none");
			opener.dispatchEvent(new Event("touchend", { bubbles: true, composed: true }));
			expect(opener.style.getPropertyValue("user-select"), "nested opener restored").to.equal("");
		});
	});

	it("keeps a single line at the 1.5rem min-height", () => {
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt" style="margin:3rem">Open</button>
				<Tooltip id="tt">One line</Tooltip>
			</>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).open = true);
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "open");
		cy.get("#tt").shadow().find(".ui5-tooltip-popover").then($pop => {
			const content = $pop[0].shadowRoot!.querySelector<HTMLElement>("[part='content']")!;
			const height = content.getBoundingClientRect().height;
			// ~1.5rem (24px); font metrics add ~1px of sub-pixel slack over the min-height.
			expect(height, "single-line content height").to.be.within(23.5, 25.5);
			// The glyph is vertically centered: equal space above and below the text line.
			const text = $pop[0].querySelector<HTMLElement>(".ui5-tooltip-text")!;
			const cr = content.getBoundingClientRect();
			const tr = text.getBoundingClientRect();
			const gapTop = tr.top - cr.top;
			const gapBottom = cr.bottom - tr.bottom;
			expect(gapTop, "text vertically centered (top ≈ bottom gap)").to.be.closeTo(gapBottom, 1.5);
		});
	});

	it("gives multi-line text symmetric vertical padding (even breathing room)", () => {
		// Regression: multi-line text must be padded evenly top and bottom, not jammed
		// against the top edge.
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt" style="margin:3rem">Open</button>
				<Tooltip id="tt">
					This is a noticeably longer tooltip text used to verify wrapping behavior over several lines.
				</Tooltip>
			</>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).open = true);
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "open");
		cy.get("#tt").shadow().find(".ui5-tooltip-popover").then($pop => {
			const content = $pop[0].shadowRoot!.querySelector<HTMLElement>("[part='content']")!;
			const style = getComputedStyle(content);
			const top = parseFloat(style.paddingTop);
			const bottom = parseFloat(style.paddingBottom);
			expect(top, "top padding present").to.be.greaterThan(0);
			expect(top, "top and bottom padding equal").to.be.closeTo(bottom, 0.5);
		});
		// Text must wrap to more than one line for this to be a meaningful multi-line check.
		cy.get("#tt").shadow().find(".ui5-tooltip-text").then($txt => {
			const lineHeight = parseFloat(getComputedStyle($txt[0]).lineHeight);
			expect($txt[0].getBoundingClientRect().height, "more than one line").to.be.greaterThan(lineHeight * 1.5);
		});
	});

	it("defaults to Bottom placement", () => {
		// Horizon reading order: the tooltip sits below its opener by default.
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt" style="margin:5rem">Open</button>
				<Tooltip id="tt">Default placement</Tooltip>
			</>
		);

		cy.get("#tt").then($el => expect(($el[0] as Tooltip).placement).to.equal("Bottom"));
		cy.get("#tt").then($el => ($el[0] as Tooltip).open = true);
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "actual-placement", "Bottom");
	});

	it("forwards horizontalAlign to the bubble", () => {
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt" style="margin:5rem">Open</button>
				<Tooltip id="tt" placement="Bottom" horizontalAlign="Start">Start-aligned</Tooltip>
			</>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).open = true);
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "horizontal-align", "Start");
	});

	it("forwards verticalAlign to the bubble", () => {
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt" style="margin:5rem">Open</button>
				<Tooltip id="tt" placement="End" verticalAlign="Top">Top-aligned</Tooltip>
			</>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).open = true);
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "vertical-align", "Top");
	});

	it("closes on page scroll", () => {
		cy.clock(undefined, ["setTimeout", "clearTimeout"]);
		cy.mount(
			<div style="height:200vh">
				<button data-ui5-has-tooltip="tt" aria-describedby="tt" style="margin:3rem">Open</button>
				<Tooltip id="tt">Closes on scroll</Tooltip>
			</div>
		);

		// Open via real hover so the delegation marks the tooltip active.
		cy.get("[data-ui5-has-tooltip='tt']").trigger("mouseover");
		cy.tick(500);
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).open).to.equal(true));

		cy.document().then(doc => doc.dispatchEvent(new Event("scroll", { bubbles: false })));
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).open, "closed after scroll").to.equal(false));
	});

	it("does not close when the scroll originates inside the bubble", () => {
		cy.clock(undefined, ["setTimeout", "clearTimeout"]);
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt" style="margin:3rem">Open</button>
				<Tooltip id="tt">Bubble scroll must not close</Tooltip>
			</>
		);

		cy.get("[data-ui5-has-tooltip='tt']").trigger("mouseover");
		cy.tick(500);
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).open).to.equal(true));

		// A scroll event dispatched from inside the bubble must be ignored.
		cy.get("#tt").shadow().find(".ui5-tooltip-text").then($txt => {
			$txt[0].dispatchEvent(new Event("scroll", { bubbles: false, composed: true }));
		});
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).open, "still open after bubble scroll").to.equal(true));
	});

	it("keeps the tooltip open when a touch starts inside its bubble (mobile text selection)", () => {
		cy.clock(undefined, ["setTimeout", "clearTimeout"]);
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt" style="margin:3rem">Open</button>
				<Tooltip id="tt">Select me on mobile</Tooltip>
			</>
		);

		// Open via hover so the tooltip is active, then touch inside the bubble to select.
		cy.get("[data-ui5-has-tooltip='tt']").trigger("mouseover");
		cy.tick(500);
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).open).to.equal(true));

		cy.get("#tt").shadow().find(".ui5-tooltip-text").then($txt => {
			$txt[0].dispatchEvent(new Event("touchstart", { bubbles: true, composed: true }));
		});
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).open, "still open after touch in bubble").to.equal(true));
	});

	it("stays open after a synthetic mouseout when opened by touch (mobile selection)", () => {
		// Repro of the mobile bug: a long-press opens the tooltip, then the browser's synthetic
		// mouseout used to schedule a close that dismissed the bubble before the user could
		// select its text. Touch has no hover to leave, so a touch-opened tooltip must ignore it.
		cy.clock(undefined, ["setTimeout", "clearTimeout"]);
		cy.mount(
			<>
				<span data-ui5-has-tooltip="tt" aria-describedby="tt" style="margin:3rem">Opener</span>
				<Tooltip id="tt">Select me on mobile</Tooltip>
			</>
		);

		// Long-press opens the tooltip.
		cy.get("[data-ui5-has-tooltip='tt']").trigger("touchstart");
		cy.tick(500);
		cy.get("[data-ui5-has-tooltip='tt']").trigger("touchend");
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).open, "opened by long-press").to.equal(true));

		// A synthetic mouseout fires after touch; the tooltip must NOT close on it.
		cy.get("[data-ui5-has-tooltip='tt']").trigger("mouseout", { clientX: 0, clientY: 0 });
		cy.tick(600);
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).open, "stays open after synthetic mouseout").to.equal(true));
	});

	describe("touchend after a long-press", () => {
		// Releases the touch like iOS: unless the touchend is default-prevented, the platform
		// follows it with compatibility mouse events and a click. Yields whether it was prevented.
		const releaseTouch = (selector: string) => cy.get(selector).then($el => {
			const el = $el[0];
			const ev = new Event("touchend", { bubbles: true, composed: true, cancelable: true });
			el.dispatchEvent(ev);
			if (!ev.defaultPrevented) {
				const r = el.getBoundingClientRect();
				const init = {
					bubbles: true, composed: true, cancelable: true, button: 0, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2,
				};
				["mouseover", "mousemove", "mousedown", "mouseup", "click"].forEach(type => el.dispatchEvent(new MouseEvent(type, init)));
			}
			return ev.defaultPrevented;
		});

		it("cancels the release's compatibility mouse events so the tooltip stays open (iOS)", () => {
			// iOS fires no contextmenu on long-press, but synthesizes mousedown/click on release,
			// which dismissed the tooltip. Preventing the touchend cancels them, as on Android.
			cy.clock(undefined, ["setTimeout", "clearTimeout"]);
			const onClick = cy.spy().as("click");
			cy.mount(
				<>
					<button data-ui5-has-tooltip="tt" aria-describedby="tt" onClick={onClick}>Press</button>
					<Tooltip id="tt">Long-press tooltip</Tooltip>
				</>
			);

			cy.get("[data-ui5-has-tooltip='tt']").trigger("touchstart");
			cy.tick(500);
			releaseTouch("[data-ui5-has-tooltip='tt']").should("equal", true);
			cy.tick(600);
			cy.get("#tt").then($el => expect(($el[0] as Tooltip).open, "open after release").to.equal(true));
			cy.get("@click").should("not.have.been.called");
		});

		it("keeps the tooltip open after a repeated long-press on the same opener (iOS)", () => {
			// iOS reported: the first long-press stayed open, the second closed on release.
			cy.clock(undefined, ["setTimeout", "clearTimeout"]);
			cy.mount(
				<>
					<span data-ui5-has-tooltip="tt" aria-describedby="tt">Title</span>
					<Tooltip id="tt">Long-press tooltip</Tooltip>
				</>
			);

			cy.get("[data-ui5-has-tooltip='tt']").trigger("touchstart");
			cy.tick(500);
			releaseTouch("[data-ui5-has-tooltip='tt']").should("equal", true);
			cy.get("#tt").then($el => expect(($el[0] as Tooltip).open, "open after first release").to.equal(true));

			cy.get("[data-ui5-has-tooltip='tt']").trigger("touchstart");
			cy.tick(500);
			releaseTouch("[data-ui5-has-tooltip='tt']").should("equal", true);
			cy.tick(600);
			cy.get("#tt").then($el => expect(($el[0] as Tooltip).open, "open after second release").to.equal(true));
		});

		it("does not cancel a short tap, so the opener is still activated", () => {
			cy.clock(undefined, ["setTimeout", "clearTimeout"]);
			const onClick = cy.spy().as("click");
			cy.mount(
				<>
					<button data-ui5-has-tooltip="tt" aria-describedby="tt" onClick={onClick}>Press</button>
					<Tooltip id="tt">Long-press tooltip</Tooltip>
				</>
			);

			cy.get("[data-ui5-has-tooltip='tt']").trigger("touchstart");
			cy.tick(200);
			releaseTouch("[data-ui5-has-tooltip='tt']").should("equal", false);
			cy.tick(500);
			cy.get("#tt").then($el => expect(($el[0] as Tooltip).open, "short tap does not open").to.equal(false));
			cy.get("@click").should("have.been.calledOnce");
		});

		it("does not cancel a tap that follows a long-press, so it activates and dismisses", () => {
			// The cancel applies only to the gesture that opened the tooltip.
			cy.clock(undefined, ["setTimeout", "clearTimeout"]);
			const onClick = cy.spy().as("click");
			cy.mount(
				<>
					<button data-ui5-has-tooltip="tt" aria-describedby="tt" onClick={onClick}>Press</button>
					<Tooltip id="tt">Long-press tooltip</Tooltip>
				</>
			);

			cy.get("[data-ui5-has-tooltip='tt']").trigger("touchstart");
			cy.tick(500);
			releaseTouch("[data-ui5-has-tooltip='tt']").should("equal", true);

			cy.get("[data-ui5-has-tooltip='tt']").trigger("touchstart");
			cy.tick(100);
			releaseTouch("[data-ui5-has-tooltip='tt']").should("equal", false);
			cy.get("#tt").then($el => expect(($el[0] as Tooltip).open, "tap dismisses").to.equal(false));
			cy.get("@click").should("have.been.calledOnce");
		});

		it("does not cancel the release of a long-press cut short by a touchmove", () => {
			cy.clock(undefined, ["setTimeout", "clearTimeout"]);
			cy.mount(
				<>
					<button data-ui5-has-tooltip="tt" aria-describedby="tt">Press</button>
					<Tooltip id="tt">Long-press tooltip</Tooltip>
				</>
			);

			cy.get("[data-ui5-has-tooltip='tt']").trigger("touchstart");
			cy.get("[data-ui5-has-tooltip='tt']").trigger("touchmove");
			cy.tick(500);
			releaseTouch("[data-ui5-has-tooltip='tt']").should("equal", false);
			cy.get("#tt").then($el => expect(($el[0] as Tooltip).open, "moved touch does not open").to.equal(false));
		});

		it("does not cancel the release on a touch-opt-out opener", () => {
			cy.clock(undefined, ["setTimeout", "clearTimeout"]);
			cy.mount(
				<>
					<a href="#x" data-ui5-has-tooltip="tt" aria-describedby="tt">Link</a>
					<Tooltip id="tt" preventOnTouch={true}>No touch tooltip</Tooltip>
				</>
			);

			cy.get("[data-ui5-has-tooltip='tt']").trigger("touchstart");
			cy.tick(500);
			releaseTouch("[data-ui5-has-tooltip='tt']").should("equal", false);
		});
	});
});
