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

	it("exposes selectable, pointer-interactive tooltip text", () => {
		// The bubble must be hoverable and its text selectable, so the popover is
		// pointer-interactive and the text opts into selection.
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt">Selectable text</Tooltip>
			</>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).openTooltip());

		cy.get("#tt").shadow().find("[ui5-popover]").then($pop => {
			expect(getComputedStyle($pop[0]).pointerEvents, "popover pointer-events").to.equal("auto");
		});
		cy.get("#tt").shadow().find(".ui5-tooltip-text").then($txt => {
			expect(getComputedStyle($txt[0]).userSelect, "text user-select").to.equal("text");
		});
	});

	it("keeps the tooltip open when the pointer moves from the opener onto the bubble", () => {
		// Hover-bridge: a mouseout off the opener whose relatedTarget is the tooltip
		// bubble must NOT close it; the pointer has moved onto the bubble to read or
		// select the text.
		cy.clock(undefined, ["setTimeout", "clearTimeout"]);
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt" style="margin:3rem">Hover me</button>
				<Tooltip id="tt">Bridged text</Tooltip>
			</>
		);

		cy.get("[data-ui5-has-tooltip='tt']").trigger("mouseover");
		cy.tick(500);
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).isOpen(), "open after hover").to.equal(true));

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
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).isOpen(), "still open after moving onto bubble").to.equal(true));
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

		cy.get("#tt").then($el => ($el[0] as Tooltip).openTooltip());
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).isOpen()).to.equal(true));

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
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).isOpen(), "closed after leaving the bubble").to.equal(false));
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
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).isOpen(), "stays closed on long-press").to.equal(false));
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
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).isOpen(), "open after long-press").to.equal(true));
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

		cy.get("#tt").then($el => ($el[0] as Tooltip).openTooltip());
		cy.get("#tt").shadow().find(".ui5-tooltip-text").then($txt => {
			const width = $txt[0].getBoundingClientRect().width;
			expect(width, "text width within viewport").to.be.lessThan(window.innerWidth);
		});
	});

	it("truncates (does not scroll) tooltip text that is too tall for the space", () => {
		// Very long text must be clipped to the available space with an ellipsis,
		// not made scrollable. overflow:hidden (never auto/scroll) is the signal,
		// and the rendered text height stays within the viewport cap.
		const longText = "Sentence number one. ".repeat(80);
		cy.viewport(360, 640);
		cy.mount(
			<>
				<button data-ui5-has-tooltip="tt" aria-describedby="tt">Open</button>
				<Tooltip id="tt">{longText}</Tooltip>
			</>
		);

		cy.get("#tt").then($el => ($el[0] as Tooltip).openTooltip());
		cy.get("#tt").shadow().find(".ui5-tooltip-text").then($txt => {
			const style = getComputedStyle($txt[0]);
			expect(style.overflow, "overflow is hidden, not scrollable").to.equal("hidden");
			const height = $txt[0].getBoundingClientRect().height;
			expect(height, "text height clipped within viewport").to.be.lessThan(window.innerHeight);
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
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).isOpen(), "stays closed while selecting").to.equal(false));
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

		// Open via a real hover so the delegation marks this tooltip active (a plain
		// openTooltip() call would leave activeTooltip unset, and mousedown's dismiss
		// is a no-op then — which would not exercise the guard).
		cy.get("[data-ui5-has-tooltip='tt']").trigger("mouseover");
		cy.tick(500);
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).isOpen()).to.equal(true));

		// Mousedown originating inside the bubble must NOT dismiss.
		cy.get("#tt").shadow().find(".ui5-tooltip-text").then($txt => {
			$txt[0].dispatchEvent(new MouseEvent("mousedown", { bubbles: true, composed: true, button: 0 }));
		});
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).isOpen(), "still open after mousedown in bubble").to.equal(true));

		// Control: a plain mousedown elsewhere DOES dismiss, proving the guard is specific.
		cy.get("body").then($body => {
			$body[0].dispatchEvent(new MouseEvent("mousedown", { bubbles: true, composed: true, button: 0 }));
		});
		cy.get("#tt").then($el => expect(($el[0] as Tooltip).isOpen(), "closed after mousedown elsewhere").to.equal(false));
	});

	it("blocks the native context menu for a text opener but allows it for a touch-opt-out opener", () => {
		cy.mount(
			<>
				<span data-ui5-has-tooltip="t-text" aria-describedby="t-text">Text</span>
				<Tooltip id="t-text">Text tooltip</Tooltip>
				<a href="#x" data-ui5-has-tooltip="t-link" aria-describedby="t-link">Link</a>
				<Tooltip id="t-link" preventOnTouch={true}>Link tooltip</Tooltip>
			</>
		);

		// Text opener: context menu prevented (tooltip wins).
		cy.get("[data-ui5-has-tooltip='t-text']").then($el => {
			const ev = new MouseEvent("contextmenu", { bubbles: true, composed: true, cancelable: true });
			$el[0].dispatchEvent(ev);
			expect(ev.defaultPrevented, "text opener: context menu prevented").to.equal(true);
		});

		// Link opener (preventOnTouch): native context menu allowed.
		cy.get("[data-ui5-has-tooltip='t-link']").then($el => {
			const ev = new MouseEvent("contextmenu", { bubbles: true, composed: true, cancelable: true });
			$el[0].dispatchEvent(ev);
			expect(ev.defaultPrevented, "link opener: context menu allowed").to.equal(false);
		});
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

		cy.get("#shadow-host").then($host => {
			const root = $host[0].shadowRoot!;
			const opener = root.querySelector<HTMLElement>("[data-ui5-has-tooltip='t-sh']")!;
			opener.dispatchEvent(new Event("touchstart", { bubbles: true, composed: true }));
			expect(opener.style.getPropertyValue("user-select"), "nested opener suppressed").to.equal("none");
			opener.dispatchEvent(new Event("touchend", { bubbles: true, composed: true }));
			expect(opener.style.getPropertyValue("user-select"), "nested opener restored").to.equal("");
		});
	});
});
