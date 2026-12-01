import Tooltip from "../../src/Tooltip.js";

describe("Tooltip", () => {
	it("keeps the tooltip open when a spurious mouseout fires with the pointer still over the opener", () => {
		// Opening the tooltip promotes its popover to the top layer, which makes the
		// browser re-hit-test and fire a mouseout on the still-hovered opener. That
		// stray mouseout must NOT close the tooltip (otherwise it flickers and can
		// get stuck closed). The mouseout coordinates still resolving to the opener
		// are the signal that the pointer never left.
		cy.clock(undefined, ["setTimeout", "clearTimeout"]);
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt" style="margin:3rem">Hover me</button>
				<Tooltip id="tt">Hovered text</Tooltip>
			</>
		);

		cy.get("[data-ui5-has-tooltip='tt']").trigger("mouseover");
		cy.tick(500);
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).isOpen(), "open after hover").to.equal(true));

		// Mouseout whose coordinates land on the opener itself (the spurious
		// top-layer mouseout) — the tooltip must remain open after the delay.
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
		// Assert synchronously (not via a retrying attribute check, which the
		// flicker's momentary reopen would satisfy) that it never closed.
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).isOpen(), "still open after spurious mouseout").to.equal(true));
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
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).isOpen(), "closed after genuine leave").to.equal(false));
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
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).isOpen(), "closed after leave").to.equal(false));

		// Second hover must open it again.
		cy.get("[data-ui5-has-tooltip='tt']").trigger("mouseover");
		cy.tick(500);
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).isOpen(), "reopened on second hover").to.equal(true));
	});

	it("removes its top-layer footprint when closed", () => {
		// closeTooltip must retract the host popover from the top layer, not just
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
			tt.openTooltip();
			expect(tt.matches(":popover-open"), "host open after openTooltip").to.equal(true);
			tt.closeTooltip();
			expect(tt.matches(":popover-open"), "host open after closeTooltip").to.equal(false);
			expect(getComputedStyle(tt).display, "host display after closeTooltip").to.equal("none");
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
			expect(($el[0] as Tooltip).isOpen(), "open after a 50ms partial tick").to.equal(false);
		});
		cy.tick(450);
		cy.get("#tt").then($el => {
			expect(($el[0] as Tooltip).isOpen(), "open after the full delay").to.equal(true);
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
			($el[0] as Tooltip).openTooltip();
		});

		cy.get("#tt").shadow().find(".ui5-tooltip-text").should("contain.text", "Hello world");
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "open");
	});

	it("closeTooltip hides the popover and isOpen reflects state", () => {
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt">Hello world</Tooltip>
			</>
		);

		cy.get("#tt").then($el => {
			const tt = $el[0] as Tooltip;
			expect(tt.isOpen()).to.equal(false);
			tt.openTooltip();
			expect(tt.isOpen()).to.equal(true);
		});

		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "open");

		cy.get("#tt").then($el => {
			const tt = $el[0] as Tooltip;
			tt.closeTooltip();
			expect(tt.isOpen()).to.equal(false);
		});

		cy.get("#tt").shadow().find("[ui5-popover]").should("not.have.attr", "open");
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
			tt.openTooltip();
			tt.openTooltip(); // must not throw InvalidStateError
			expect(tt.isOpen()).to.equal(true);
		});
		cy.get("#tt").shadow().find("[ui5-popover]").should("have.attr", "open");
	});

	it("stays closed when there is no text content", () => {
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt"></Tooltip>
			</>
		);

		cy.get("#tt").then($el => {
			($el[0] as Tooltip).openTooltip();
			expect(($el[0] as Tooltip).isOpen()).to.equal(false);
		});

		cy.get("#tt").shadow().find("[ui5-popover]").should("not.have.attr", "open");
	});

	it("opens on hover over the opener after the internal delay", () => {
		// Fake only timeout timers so the internal delay is driven by the clock,
		// while requestAnimationFrame stays real and the component still renders.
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

		cy.get("#tt").then($el => ($el[0] as Tooltip).openTooltip());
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
		// Regression: a tooltip opened on keyboard focus must not yank focus back to
		// its opener when it closes on tab-out. The inner popover would otherwise
		// restore focus to the element focused before it opened (the opener), which
		// overrides the user's Tab and appears as a focus trap. The non-interactive
		// tooltip opts its popover out of focus restore.
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Opener</button>
				<Tooltip id="tt">Hello world</Tooltip>
			</>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).openTooltip());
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

		cy.get("#tt").then($el => ($el[0] as Tooltip).openTooltip());
		cy.get("#tt").shadow().find("[ui5-popover]")
			.shadow()
			.find("[data-ui5-focus-trap]")
			.should("not.exist");
	});

	it("resets open state when removed from the DOM while open", () => {
		// A detach while open must not leave the inner popover rendered open; isOpen
		// reflects the reset so a re-inserted instance starts closed.
		cy.mount(
			<div id="host">
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt">Hello world</Tooltip>
			</div>
		);

		cy.get("#tt").then($el => {
			($el[0] as Tooltip).openTooltip();
			expect(($el[0] as Tooltip).isOpen()).to.equal(true);
		});

		// Remove the tooltip from the DOM while it is open.
		cy.get("#tt").then($el => {
			const tt = $el[0] as Tooltip;
			tt.remove();
			expect(tt.isOpen()).to.equal(false);
		});
	});
});
