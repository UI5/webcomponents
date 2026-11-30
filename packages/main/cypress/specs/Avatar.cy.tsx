import Avatar from "../../src/Avatar.js";
import AvatarBadge from "../../src/AvatarBadge.js";
import "@ui5/webcomponents-icons/dist/supplier.js";
import "@ui5/webcomponents-icons/dist/alert.js";
import "@ui5/webcomponents-icons/dist/person-placeholder.js";
import "@ui5/webcomponents-icons/dist/accelerated.js";
import "@ui5/webcomponents-icons/dist/accept.js";
import "@ui5/webcomponents-icons/dist/edit.js";
import "@ui5/webcomponents-icons/dist/message-error.js";
import "@ui5/webcomponents-icons/dist/information.js";
import "@ui5/webcomponents-icons/dist/ai.js";
import { registerIconLoader } from "@ui5/webcomponents-base/dist/asset-registries/Icons.js";

describe("Accessibility", () => {
	it("checks if initials of avatar are correctly announced", () => {
		const INITIALS = "XS";

		cy.mount(<Avatar id="interactive-avatar" initials={INITIALS} interactive></Avatar>);

		// Store the expected label to compare against
		const expectedLabel = `Avatar ${INITIALS}`;

		// Check if the aria-label is correctly set
		cy.get("#interactive-avatar")
			.shadow()
			.find(".ui5-avatar-root")
			.should("have.attr", "aria-label", expectedLabel);
	});

	it("includes badge tooltip in aria-label", () => {
		const INITIALS = "JD";
		const TOOLTIP = "Approved";

		cy.mount(
			<Avatar id="avatar-badge-tooltip" initials={INITIALS}>
				<AvatarBadge slot="badge" icon="accept" tooltip={TOOLTIP}></AvatarBadge>
			</Avatar>
		);

		cy.get("#avatar-badge-tooltip")
			.shadow()
			.find(".ui5-avatar-root")
			.should("have.attr", "aria-label", `Avatar ${INITIALS} ${TOOLTIP}`);
	});

	it("appends badge tooltip to accessibleName", () => {
		const ACCESSIBLE_NAME = "John Doe";
		const TOOLTIP = "Approved";

		cy.mount(
			<Avatar id="avatar-accessiblename-badge" accessibleName={ACCESSIBLE_NAME}>
				<AvatarBadge slot="badge" icon="accept" tooltip={TOOLTIP}></AvatarBadge>
			</Avatar>
		);

		cy.get("#avatar-accessiblename-badge")
			.shadow()
			.find(".ui5-avatar-root")
			.should("have.attr", "aria-label", `${ACCESSIBLE_NAME} ${TOOLTIP}`);
	});

	it("updates aria-label when badge tooltip changes after render", () => {
		const INITIALS = "JD";
		const INITIAL_TOOLTIP = "Approved";
		const UPDATED_TOOLTIP = "Rejected";

		cy.mount(
			<Avatar id="avatar-badge-tooltip-update" initials={INITIALS}>
				<AvatarBadge slot="badge" icon="accept" tooltip={INITIAL_TOOLTIP}></AvatarBadge>
			</Avatar>
		);

		cy.get("#avatar-badge-tooltip-update")
			.shadow()
			.find(".ui5-avatar-root")
			.should("have.attr", "aria-label", `Avatar ${INITIALS} ${INITIAL_TOOLTIP}`);

		cy.get("#avatar-badge-tooltip-update [slot='badge']")
			.then($badge => {
				$badge.attr("tooltip", UPDATED_TOOLTIP);
			});

		cy.get("#avatar-badge-tooltip-update")
			.shadow()
			.find(".ui5-avatar-root")
			.should("have.attr", "aria-label", `Avatar ${INITIALS} ${UPDATED_TOOLTIP}`);
	});

	it("should return correct accessibilityInfo object when avatar is interactive", () => {
		const INITIALS = "JD";
		const hasPopup = "menu";
		const customLabel = "John Doe Avatar";

		cy.mount(
			<Avatar
				id="interactive-info"
				initials={INITIALS}
				interactive
				accessibleName={customLabel}
				accessibilityAttributes={{hasPopup}}
			></Avatar>
		);

		cy.get("#interactive-info").then($avatar => {
			const avatar = $avatar[0] as any;

			// Check accessibilityInfo properties
			expect(avatar.accessibilityInfo).to.exist;
			expect(avatar.accessibilityInfo.role).to.equal("button");
			expect(avatar.accessibilityInfo.type).to.equal("Button");
			expect(avatar.accessibilityInfo.description).to.equal(customLabel);
		});
	});

	it("should return correct accessibilityInfo object when avatar is not interactive", () => {
		cy.mount(
			<Avatar
				id="non-interactive-info"
				initials="JD"
			></Avatar>
		);

		cy.get("#non-interactive-info").then($avatar => {
			const avatar = $avatar[0] as any;

			// Check that accessibilityInfo is undefined
			expect(avatar.accessibilityInfo).to.exist;
			expect(avatar.accessibilityInfo.role).to.equal("img");
			expect(avatar.accessibilityInfo.type).to.equal("Image");
			expect(avatar.accessibilityInfo.description).to.equal("Avatar JD");
		});
	});

	it("should use default label for accessibilityInfo description when no custom label is provided", () => {
		const INITIALS = "AB";

		cy.mount(
			<Avatar
				id="default-label-info"
				initials={INITIALS}
				interactive
			></Avatar>
		);

		cy.get("#default-label-info").then($avatar => {
			const avatar = $avatar[0] as any;

			// Check that accessibilityInfo uses the default label format that includes initials
			expect(avatar.accessibilityInfo).to.exist;
			expect(avatar.accessibilityInfo.description).to.equal(`Avatar ${INITIALS}`);
		});
	});

	it("checks if accessible-name is correctly passed to the icon", () => {
		const ACCESSIBLE_NAME = "Supplier Icon";
		const ICON_NAME = "supplier";

		cy.mount(<Avatar id="avatar-with-icon" icon={ICON_NAME} accessibleName={ACCESSIBLE_NAME}></Avatar>);

		cy.get("#avatar-with-icon")
			.shadow()
			.find("ui5-icon")
			.shadow()
			.find("svg")
			.should("have.attr", "aria-label", ACCESSIBLE_NAME);
	});

	it("doesn't fire ui5-click event, when disabled property is set", () => {
		cy.mount(
			<div>
				<Avatar interactive disabled initials="JD" id="disabled-avatar" onClick={increment}>
					<AvatarBadge slot="badge" icon="accelerated"></AvatarBadge>
				</Avatar>
				<input value="0" id="click-event" />
			</div>
		);

		function increment() {
			const input = document.getElementById("click-event") as HTMLInputElement;
			input.value = "1";
		}
		cy.get("#disabled-avatar").realClick();
		cy.get("#click-event").should("have.value", "0");
	});

	// New tests for mode property
	it("mode='Decorative' returns empty accessibilityInfo", () => {
		cy.mount(
			<Avatar mode="Decorative" initials="JD" id="decorative-avatar"></Avatar>
		);
		cy.get("#decorative-avatar").then(($el) => {
			const avatar = $el[0] as any;
			expect(avatar.accessibilityInfo).to.deep.equal({});
		});
	});

	it("mode='Decorative' renders with role='presentation' and aria-hidden", () => {
		cy.mount(
			<Avatar
				id="decorative-avatar"
				initials="AB"
				mode="Decorative"
			></Avatar>
		);

		cy.get("#decorative-avatar")
			.shadow()
			.find(".ui5-avatar-root")
			.should("have.attr", "role", "presentation")
			.should("have.attr", "aria-hidden", "true");
	});

	it("mode='Interactive' renders with role='button' and is focusable", () => {
		cy.mount(
			<Avatar
				id="interactive-mode-avatar"
				initials="IJ"
				mode="Interactive"
			></Avatar>
		);

		cy.get("#interactive-mode-avatar")
			.shadow()
			.find(".ui5-avatar-root")
			.should("have.attr", "role", "button")
			.should("have.attr", "tabindex", "0");
	});

	it("interactive property takes precedence over mode property", () => {
		cy.mount(
			<Avatar
				interactive
				mode="Decorative"
				initials="PR"
				id="precedence-avatar"
			></Avatar>
		);

		// Even though mode="Decorative", interactive=true takes precedence
		cy.get("#precedence-avatar")
			.shadow()
			.find(".ui5-avatar-root")
			.should("have.attr", "role", "button")
			.should("have.attr", "tabindex", "0")
			.should("not.have.attr", "aria-hidden");
	});

	it("interactive=true with disabled=true renders with role='img' and is not focusable", () => {
		cy.mount(
			<Avatar
				interactive
				disabled
				initials="DI"
				id="disabled-interactive-avatar"
			></Avatar>
		);

		cy.get("#disabled-interactive-avatar")
			.shadow()
			.find(".ui5-avatar-root")
			.should("have.attr", "role", "img")
			.should("not.have.attr", "tabindex");
	});

	it("mode='Interactive' with disabled=true renders with role='img' and is not focusable", () => {
		cy.mount(
			<Avatar
				mode="Interactive"
				disabled
				initials="DM"
				id="disabled-mode-interactive-avatar"
			></Avatar>
		);

		cy.get("#disabled-mode-interactive-avatar")
			.shadow()
			.find(".ui5-avatar-root")
			.should("have.attr", "role", "img")
			.should("not.have.attr", "tabindex");
	});

	it("disabled interactive avatar doesn't fire click event with mode='Interactive'", () => {
		cy.mount(
			<div>
				<Avatar mode="Interactive" disabled initials="DM" id="disabled-mode-click" onClick={increment}>
				</Avatar>
				<input value="0" id="mode-click-event" />
			</div>
		);

		function increment() {
			const input = document.getElementById("mode-click-event") as HTMLInputElement;
			input.value = "1";
		}

		cy.get("#disabled-mode-click").realClick();
		cy.get("#mode-click-event").should("have.value", "0");
	});
});

describe("Fallback Logic", () => {
	it("shows image when valid image is provided", () => {
		cy.mount(
			<Avatar id="avatar-with-image">
				<img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==" alt="Test" />
			</Avatar>
		);

		cy.get("#avatar-with-image")
			.shadow()
			.find(".ui5-avatar-root slot:not([name])")
			.should("exist");

		cy.get("#avatar-with-image")
			.shadow()
			.find(".ui5-avatar-icon-fallback")
			.should("not.exist");
	});

	it("shows fallback icon when image fails to load", () => {
		cy.mount(
			<Avatar id="avatar-broken-image">
				<img src="./invalid-image.png" alt="Broken" />
			</Avatar>
		);

		// Wait for image error to trigger
		cy.wait(100);

		cy.get("#avatar-broken-image")
			.shadow()
			.find(".ui5-avatar-icon-fallback")
			.should("exist")
			.and("be.visible");
	});

	it("shows custom icon when icon property is set (no image)", () => {
		cy.mount(<Avatar id="avatar-with-icon" icon="supplier"></Avatar>);

		cy.get("#avatar-with-icon")
			.shadow()
			.find(".ui5-avatar-icon")
			.should("exist")
			.and("be.visible")
			.and("have.attr", "name", "supplier");

		cy.get("#avatar-with-icon")
			.shadow()
			.find(".ui5-avatar-icon-fallback")
			.should("not.be.visible");
	});

	it("shows valid initials when provided (no image, no icon)", () => {
		cy.mount(<Avatar id="avatar-with-initials" initials="JD"></Avatar>);

		cy.get("#avatar-with-initials")
			.shadow()
			.find(".ui5-avatar-initials")
			.should("exist")
			.and("contain.text", "JD");

		cy.get("#avatar-with-initials")
			.shadow()
			.find(".ui5-avatar-fallback-icon-hidden")
			.should("exist");
	});

	it("shows fallback icon for invalid initials (too many characters)", () => {
		cy.mount(<Avatar id="avatar-invalid-initials" initials="ABCD"></Avatar>);

		cy.get("#avatar-invalid-initials")
			.shadow()
			.find(".ui5-avatar-icon-fallback")
			.should("exist")
			.and("be.visible");

		cy.get("#avatar-invalid-initials")
			.shadow()
			.find(".ui5-avatar-initials")
			.should("have.class", "ui5-avatar-initials-hidden");
	});

	it("shows initials for non-Latin scripts", () => {
		// Cyrillic "GK" and Polish "LP"; escaped to keep this source ASCII
		["\u0413\u041a", "\u0141P"].forEach((initials, index) => {
			const id = `avatar-non-latin-${index}`;
			cy.mount(<Avatar id={id} initials={initials}></Avatar>);

			cy.get(`#${id}`)
				.shadow()
				.find(".ui5-avatar-initials")
				.should("exist")
				.and("contain.text", initials);

			cy.get(`#${id}`)
				.shadow()
				.find(".ui5-avatar-fallback-icon-hidden")
				.should("exist");
		});
	});

	it("shows fallback icon for Asian scripts without initials", () => {
		// Han (CJK), Hiragana, Katakana do not use initials; escaped to keep this source ASCII
		["\u4e2d\u6587\u5b57", "\u3042\u3044\u3046", "\u30a2\u30a4\u30a6"].forEach((initials, index) => {
			const id = `avatar-asian-${index}`;
			cy.mount(<Avatar id={id} initials={initials}></Avatar>);

			cy.get(`#${id}`)
				.shadow()
				.find(".ui5-avatar-icon-fallback")
				.should("exist")
				.and("be.visible");

			cy.get(`#${id}`)
				.shadow()
				.find(".ui5-avatar-initials")
				.should("have.class", "ui5-avatar-initials-hidden");
		});
	});

	it("shows initials for Korean (Hangul)", () => {
		// Korean names can be abbreviated to Hangul syllables; escaped to keep this source ASCII
		const id = "avatar-korean";
		cy.mount(<Avatar id={id} initials={"\uac00\ub098"}></Avatar>);

		cy.get(`#${id}`)
			.shadow()
			.find(".ui5-avatar-initials")
			.should("exist")
			.and("contain.text", "\uac00\ub098");

		cy.get(`#${id}`)
			.shadow()
			.find(".ui5-avatar-fallback-icon-hidden")
			.should("exist");
	});

	it("shows custom fallback icon when specified", () => {
		cy.mount(<Avatar id="avatar-custom-fallback" fallbackIcon="alert"></Avatar>);

		cy.get("#avatar-custom-fallback")
			.shadow()
			.find(".ui5-avatar-icon-fallback")
			.should("exist")
			.and("have.attr", "name", "alert");
	});

	it("prioritizes image over icon", () => {
		cy.mount(
			<Avatar id="avatar-image-over-icon" icon="supplier">
				<img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==" alt="Test" />
			</Avatar>
		);

		// Should show image, not icon
		cy.get("#avatar-image-over-icon")
			.shadow()
			.find("slot:not([name])")
			.should("exist");

		cy.get("#avatar-image-over-icon")
			.shadow()
			.find(".ui5-avatar-icon")
			.should("not.exist");
	});

	it("prioritizes icon over initials", () => {
		cy.mount(<Avatar id="avatar-icon-over-initials" icon="supplier" initials="JD"></Avatar>);

		cy.get("#avatar-icon-over-initials")
			.shadow()
			.find(".ui5-avatar-icon")
			.should("exist")
			.and("have.attr", "name", "supplier");

		cy.get("#avatar-icon-over-initials")
			.shadow()
			.find(".ui5-avatar-initials")
			.should("have.class", "ui5-avatar-initials-hidden");
	});

	it("switches from image to fallback when image fails dynamically", () => {
		cy.mount(
			<Avatar id="avatar-dynamic-fail">
				<img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==" alt="Test" />
			</Avatar>
		);

		// Initially should show image
		cy.get("#avatar-dynamic-fail")
			.shadow()
			.find("slot:not([name])")
			.should("exist");

		// Change image source to broken URL
		cy.get("#avatar-dynamic-fail img").then(($img) => {
			($img[0] as HTMLImageElement).src = "./broken-image.png";
		});

		// Wait for error handling
		cy.wait(100);

		// Should now show fallback icon
		cy.get("#avatar-dynamic-fail")
			.shadow()
			.find(".ui5-avatar-icon-fallback")
			.should("exist")
			.and("be.visible");
	});

	it("switches from fallback back to image when image is fixed", () => {
		cy.mount(
			<Avatar id="avatar-dynamic-fix">
				<img src="./broken-image.png" alt="Initially broken" />
			</Avatar>
		);

		// Wait for initial error
		cy.wait(100);

		// Should show fallback initially
		cy.get("#avatar-dynamic-fix")
			.shadow()
			.find(".ui5-avatar-icon-fallback")
			.should("exist");

		// Fix the image source
		cy.get("#avatar-dynamic-fix img").then(($img) => {
			($img[0] as HTMLImageElement).src = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
		});

		// Wait for load handling
		cy.wait(100);

		// Should now show image
		cy.get("#avatar-dynamic-fix")
			.shadow()
			.find(".ui5-avatar-icon-fallback")
			.should("not.exist");
	});

	it("shows fallback icon when no content is provided", () => {
		cy.mount(<Avatar id="avatar-empty"></Avatar>);

		cy.get("#avatar-empty")
			.shadow()
			.find(".ui5-avatar-icon-fallback")
			.should("exist")
			.and("be.visible")
			.and("have.attr", "name", "employee"); // Default fallback icon
	});

	it("correctly handles initials that don't fit in small sizes", () => {
		cy.mount(<Avatar id="avatar-tight-initials" initials="WWW" size="XS"></Avatar>);

		// For XS size, "WWW" likely won't fit, so should show fallback
		cy.get("#avatar-tight-initials")
			.shadow()
			.find(".ui5-avatar-initials")
			.should("have.class", "ui5-avatar-initials-hidden");

		cy.get("#avatar-tight-initials")
			.shadow()
			.find(".ui5-avatar-icon-fallback")
			.should("not.have.class", "ui5-avatar-fallback-icon-hidden");
	});

	it("maintains fallback hierarchy: Image > Icon > Initials > Fallback Icon", () => {
		// Test with broken image, should show icon
		cy.mount(
			<Avatar id="hierarchy-test" icon="supplier" initials="JD">
				<img src="./broken-image.png" alt="Broken" />
			</Avatar>
		);

		cy.wait(100);

		// Should show icon (not initials or fallback) when image fails
		cy.get("#hierarchy-test")
			.shadow()
			.find(".ui5-avatar-icon")
			.should("exist")
			.and("have.attr", "name", "supplier");

		cy.get("#hierarchy-test")
			.shadow()
			.find(".ui5-avatar-initials")
			.should("have.class", "ui5-avatar-initials-hidden");

		cy.get("#hierarchy-test")
			.shadow()
			.find(".ui5-avatar-icon-fallback")
			.should("have.class", "ui5-avatar-fallback-icon-hidden");
	});
});

describe("Avatar Rendering and Interaction", () => {
	it("tests rendering of image", () => {
		cy.mount(
			<Avatar>
				<img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==" alt="Woman image" />
			</Avatar>
		);

		cy.get("[ui5-avatar]")
			.shadow()
			.find(".ui5-avatar-root slot:not([name])")
			.should("exist");

		cy.get("[ui5-avatar]")
			.shadow()
			.find("ui5-avatar-icon")
			.should("not.exist");
	});

	it("tests rendering of icon", () => {
		cy.mount(
			<Avatar icon="filter"></Avatar>
		);

		cy.get("[ui5-avatar]")
			.shadow()
			.find(".ui5-avatar-icon")
			.should("exist");

		cy.get("[ui5-avatar]")
			.shadow()
			.find("slot:not([name])")
			.should("not.exist");
	});

	it("tests rendering of image, when all set", () => {
		cy.mount(
			<Avatar icon="filter" initials="SF">
				<img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==" alt="Woman image" />
			</Avatar>
		);

		cy.get("[ui5-avatar]")
			.shadow()
			.find(".ui5-avatar-root slot:not([name])")
			.should("exist");

		cy.get("[ui5-avatar]")
			.shadow()
			.find(".ui5-avatar-icon")
			.should("not.exist");

		cy.get("[ui5-avatar]")
			.shadow()
			.find(".ui5-avatar-initials")
			.should("not.exist");
	});

	it("tests rendering of initials", () => {
		cy.mount(
			<Avatar initials="SF" shape="Square" size="M"></Avatar>
		);

		cy.get("[ui5-avatar]")
			.shadow()
			.find(".ui5-avatar-initials")
			.should("exist");
	});

	it("tests rendering of accented characters", () => {
		cy.mount(
			<Avatar initials="IOU" colorScheme="Accent1"></Avatar>
		);

		cy.get("[ui5-avatar]")
			.shadow()
			.find(".ui5-avatar-initials")
			.should("exist");
	});

	it("tests rendering of default fallback icon when initials are overflowing", () => {
		cy.mount(
			<Avatar initials="WWW" shape="Square" size="M"></Avatar>
		);

		cy.get("[ui5-avatar]")
			.shadow()
			.find(".ui5-avatar-icon")
			.should("exist")
			.should("have.attr", "name", "employee");
	});

	it("tests rendering of custom fallback icon when initials are overflowing", () => {
		cy.mount(
			<Avatar fallbackIcon="alert" initials="WWW" shape="Circle" size="L"></Avatar>
		);

		cy.get("[ui5-avatar]")
			.shadow()
			.find(".ui5-avatar-icon-fallback")
			.should("exist")
			.should("have.attr", "name", "alert");
	});

	it("Tests noConflict 'ui5-click' event for interactive avatars", () => {
		cy.mount(
			<Avatar mode="Interactive" initials="XS" size="XS"></Avatar>
		);

		cy.get("[ui5-avatar]")
			.as("avatar")
			.then(($avatar) => {
				$avatar[0].addEventListener("ui5-click", cy.stub().as("clickStub"));
			});

		cy.get("@avatar")
			.shadow()
			.find(".ui5-avatar-root")
			.realClick();

		cy.get("@clickStub")
			.should("have.been.calledOnce");

		cy.get("@avatar")
			.shadow()
			.find(".ui5-avatar-root")
			.realPress("Enter");

		cy.get("@clickStub")
			.should("have.been.calledTwice");

		cy.get("@avatar")
			.shadow()
			.find(".ui5-avatar-root")
			.realPress("Space");

		cy.get("@clickStub")
			.should("have.been.calledThrice");
	});

	it("Tests noConflict 'ui5-click' event for non interactive avatars", () => {
		cy.mount(
			<Avatar initials="S" size="S"></Avatar>
		);

		cy.get("[ui5-avatar]")
			.as("avatar")
			.then(($avatar) => {
				$avatar[0].addEventListener("ui5-click", cy.stub().as("clickStub"));
			});

		cy.get("@avatar")
			.shadow()
			.find(".ui5-avatar-root")
			.realClick();

		cy.get("@clickStub")
			.should("have.been.calledOnce");

		cy.get("@avatar")
			.shadow()
			.find(".ui5-avatar-root")
			.realPress("Enter");

		cy.get("@clickStub")
			.should("have.been.calledOnce");

		cy.get("@avatar")
			.shadow()
			.find(".ui5-avatar-root")
			.realPress("Space");

		cy.get("@clickStub")
			.should("have.been.calledOnce");
	});

	it("Tests native 'click' event thrown", () => {
		cy.mount(
			<Avatar interactive initials="L" size="L"></Avatar>
		);

		cy.get("[ui5-avatar]")
			.as("avatar")
			.then(($avatar) => {
				$avatar[0].addEventListener("ui5-click", cy.stub().as("clickStub"));
			});

		cy.get("@avatar")
			.realClick();

		cy.get("@clickStub")
			.should("have.been.calledOnce");
	});
});

describe("Avatar with Badge", () => {
	it("renders badge with icon", () => {
		cy.mount(
			<Avatar id="avatar-with-badge-icon" initials="AB" size="M">
				<AvatarBadge slot="badge" icon="accept" state="Positive"></AvatarBadge>
			</Avatar>
		);

		// Verify badge is rendered
		cy.get("#avatar-with-badge-icon")
			.find("[ui5-avatar-badge]")
			.should("exist");

		// Verify icon inside badge is rendered
		cy.get("#avatar-with-badge-icon [ui5-avatar-badge]")
			.shadow()
			.find(".ui5-avatar-badge-icon")
			.should("exist")
			.and("have.attr", "name", "accept");
	});

	it("renders badge with different states", () => {
		cy.mount(
			<>
				<Avatar id="badge-none" initials="AB" size="M">
					<AvatarBadge slot="badge" icon="ai" state="None"></AvatarBadge>
				</Avatar>
				<Avatar id="badge-positive" initials="CD" size="M">
					<AvatarBadge slot="badge" icon="accept" state="Positive"></AvatarBadge>
				</Avatar>
				<Avatar id="badge-critical" initials="EF" size="M">
					<AvatarBadge slot="badge" icon="alert" state="Critical"></AvatarBadge>
				</Avatar>
				<Avatar id="badge-negative" initials="GH" size="M">
					<AvatarBadge slot="badge" icon="message-error" state="Negative"></AvatarBadge>
				</Avatar>
				<Avatar id="badge-information" initials="IJ" size="M">
					<AvatarBadge slot="badge" icon="information" state="Information"></AvatarBadge>
				</Avatar>
			</>
		);

		// Check that all badges are rendered in badge slot
		cy.get("#badge-none").find("[ui5-avatar-badge]").should("exist");
		cy.get("#badge-positive").find("[ui5-avatar-badge]").should("exist");
		cy.get("#badge-critical").find("[ui5-avatar-badge]").should("exist");
		cy.get("#badge-negative").find("[ui5-avatar-badge]").should("exist");
		cy.get("#badge-information").find("[ui5-avatar-badge]").should("exist");

		// Verify states are applied
		cy.get("#badge-none [ui5-avatar-badge]").should("have.attr", "state", "None");
		cy.get("#badge-positive [ui5-avatar-badge]").should("have.attr", "state", "Positive");
		cy.get("#badge-critical [ui5-avatar-badge]").should("have.attr", "state", "Critical");
		cy.get("#badge-negative [ui5-avatar-badge]").should("have.attr", "state", "Negative");
		cy.get("#badge-information [ui5-avatar-badge]").should("have.attr", "state", "Information");
	});

	it("badge has correct size for each avatar size", () => {
		cy.mount(
			<>
				<Avatar id="avatar-xs" initials="XS" size="XS">
					<AvatarBadge slot="badge" icon="accept"></AvatarBadge>
				</Avatar>
				<Avatar id="avatar-s" initials="S" size="S">
					<AvatarBadge slot="badge" icon="accept"></AvatarBadge>
				</Avatar>
				<Avatar id="avatar-m" initials="M" size="M">
					<AvatarBadge slot="badge" icon="accept"></AvatarBadge>
				</Avatar>
				<Avatar id="avatar-l" initials="L" size="L">
					<AvatarBadge slot="badge" icon="accept"></AvatarBadge>
				</Avatar>
				<Avatar id="avatar-xl" initials="XL" size="XL">
					<AvatarBadge slot="badge" icon="accept"></AvatarBadge>
				</Avatar>
			</>
		);

		// Check that badges are rendered for all avatar sizes
		cy.get("#avatar-xs [ui5-avatar-badge]").should("exist");
		cy.get("#avatar-s [ui5-avatar-badge]").should("exist");
		cy.get("#avatar-m [ui5-avatar-badge]").should("exist");
		cy.get("#avatar-l [ui5-avatar-badge]").should("exist");
		cy.get("#avatar-xl [ui5-avatar-badge]").should("exist");

		// Verify XS/S/M size (default badge size: 1.125rem = 18px)
		cy.get("#avatar-xs [ui5-avatar-badge]").should("have.css", "width", "18px");
		cy.get("#avatar-s [ui5-avatar-badge]").should("have.css", "width", "18px");
		cy.get("#avatar-m [ui5-avatar-badge]").should("have.css", "width", "18px");

		// Verify L size (1.25rem = 20px)
		cy.get("#avatar-l [ui5-avatar-badge]").should("have.css", "width", "20px");

		// Verify XL size (1.75rem = 28px)
		cy.get("#avatar-xl [ui5-avatar-badge]").should("have.css", "width", "28px");
	});

	it("badge icon has correct size for each avatar size", () => {
		cy.mount(
			<>
				<Avatar id="avatar-xs-icon" initials="XS" size="XS">
					<AvatarBadge slot="badge" icon="accept"></AvatarBadge>
				</Avatar>
				<Avatar id="avatar-s-icon" initials="S" size="S">
					<AvatarBadge slot="badge" icon="accept"></AvatarBadge>
				</Avatar>
				<Avatar id="avatar-m-icon" initials="M" size="M">
					<AvatarBadge slot="badge" icon="accept"></AvatarBadge>
				</Avatar>
				<Avatar id="avatar-l-icon" initials="L" size="L">
					<AvatarBadge slot="badge" icon="accept"></AvatarBadge>
				</Avatar>
				<Avatar id="avatar-xl-icon" initials="XL" size="XL">
					<AvatarBadge slot="badge" icon="accept"></AvatarBadge>
				</Avatar>
			</>
		);

		// Verify XS/S/M icon size (default: 0.75rem = 12px)
		cy.get("#avatar-xs-icon [ui5-avatar-badge]")
			.shadow()
			.find(".ui5-avatar-badge-icon")
			.should("have.css", "width", "12px");
		cy.get("#avatar-s-icon [ui5-avatar-badge]")
			.shadow()
			.find(".ui5-avatar-badge-icon")
			.should("have.css", "width", "12px");
		cy.get("#avatar-m-icon [ui5-avatar-badge]")
			.shadow()
			.find(".ui5-avatar-badge-icon")
			.should("have.css", "width", "12px");

		// Verify L icon size (0.875rem = 14px)
		cy.get("#avatar-l-icon [ui5-avatar-badge]")
			.shadow()
			.find(".ui5-avatar-badge-icon")
			.should("have.css", "width", "14px");

		// Verify XL icon size (1rem = 16px)
		cy.get("#avatar-xl-icon [ui5-avatar-badge]")
			.shadow()
			.find(".ui5-avatar-badge-icon")
			.should("have.css", "width", "16px");
	});

	it("shows default tooltip from icon accessible name", () => {
		cy.mount(
			<Avatar id="avatar-with-default-badge-tooltip" initials="AB" size="M">
				<AvatarBadge slot="badge" icon="edit"></AvatarBadge>
			</Avatar>
		);

		cy.get("#avatar-with-default-badge-tooltip [ui5-avatar-badge]")
			.shadow()
			.find(".ui5-avatar-badge-icon")
			.shadow()
			.find(".ui5-icon-root")
			.should("have.attr", "aria-label", "Edit")
			.and("have.attr", "data-ui5-has-tooltip");
	});

	it("uses tooltip as tooltip text when provided", () => {
		const customTooltip = "Open profile editor";

		cy.mount(
			<Avatar id="avatar-with-custom-badge-tooltip" initials="AB" size="M">
				<AvatarBadge slot="badge" icon="edit" tooltip={customTooltip}></AvatarBadge>
			</Avatar>
		);

		cy.get("#avatar-with-custom-badge-tooltip [ui5-avatar-badge]")
			.shadow()
			.find(".ui5-avatar-badge-icon")
			.shadow()
			.find(".ui5-icon-root")
			.should("have.attr", "aria-label", customTooltip)
			.and("have.attr", "data-ui5-has-tooltip");
	});

	it("does not set badge-level accessible text when icon is invalid", () => {
		cy.document().then(doc => {
			const badge = doc.createElement("ui5-avatar-badge") as AvatarBadge & { effectiveTooltip?: string };
			badge.id = "badge-fallback-tooltip";
			badge.icon = "non-existent-icon-xyz";
			doc.body.appendChild(badge);

			cy.wait(100).then(() => {
				expect(badge.effectiveTooltip).to.be.undefined;
				expect(badge.hasAttribute("invalid")).to.be.true;
				badge.remove();
			});
		});
	});

	it("hides badge when icon is invalid and shows when valid", () => {
		// Test all invalid cases and valid case in one test using direct DOM manipulation
		cy.document().then(doc => {
			// Create and test empty icon badge
			const badgeEmpty = doc.createElement("ui5-avatar-badge") as AvatarBadge;
			badgeEmpty.icon = "";
			doc.body.appendChild(badgeEmpty);

			// Create and test invalid icon badge
			const badgeInvalid = doc.createElement("ui5-avatar-badge") as AvatarBadge;
			badgeInvalid.icon = "non-existent-icon-xyz";
			doc.body.appendChild(badgeInvalid);

			// Create and test no icon badge
			const badgeNoIcon = doc.createElement("ui5-avatar-badge") as AvatarBadge;
			doc.body.appendChild(badgeNoIcon);

			// Create and test valid icon badge
			const badgeValid = doc.createElement("ui5-avatar-badge") as AvatarBadge;
			badgeValid.icon = "accept";
			doc.body.appendChild(badgeValid);

			// Wait for components to render
			cy.wait(200).then(() => {
				// Test empty icon
				expect(badgeEmpty.hasAttribute("invalid"), "empty icon should have invalid attr").to.be.true;
				expect(getComputedStyle(badgeEmpty).display, "empty icon should be hidden").to.equal("none");

				// Test invalid icon
				expect(badgeInvalid.hasAttribute("invalid"), "invalid icon should have invalid attr").to.be.true;
				expect(getComputedStyle(badgeInvalid).display, "invalid icon should be hidden").to.equal("none");

				// Test no icon
				expect(badgeNoIcon.hasAttribute("invalid"), "no icon should have invalid attr").to.be.true;
				expect(getComputedStyle(badgeNoIcon).display, "no icon should be hidden").to.equal("none");

				// Test valid icon
				expect(badgeValid.hasAttribute("invalid"), "valid icon should NOT have invalid attr").to.be.false;
				expect(getComputedStyle(badgeValid).display, "valid icon should be visible").to.not.equal("none");
				const icon = badgeValid.shadowRoot?.querySelector(".ui5-avatar-badge-icon");
				expect(icon, "valid icon should have icon in shadow DOM").to.exist;
				expect(icon?.getAttribute("name")).to.equal("accept");

				// Cleanup: remove elements from DOM
				badgeEmpty.remove();
				badgeInvalid.remove();
				badgeNoIcon.remove();
				badgeValid.remove();
			});
		});
	});

	it("does not permanently hide badge when icon collection loads after initial render", () => {
		// Controlled deferred: loader resolves only when resolveLoader() is called.
		let resolveLoader!: () => void;
		const loaderDeferred = new Promise<void>(resolve => {
			resolveLoader = resolve;
		});

		// Register a custom collection loader that stays pending until resolveLoader() fires.
		// The collection name "lazy-test-icons" is not a standard SAP collection so it passes
		// through getEffectiveIconCollection() unchanged, avoiding any side-effects on other tests.
		registerIconLoader("lazy-test-icons", () =>
			loaderDeferred.then(() => ({
				collection: "lazy-test-icons",
				packageName: "test",
				data: {
					"my-test-icon": {
						paths: ["M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1z"],
					},
				},
			}))
		);

		cy.mount(
			<Avatar initials="AB" size="M">
				<AvatarBadge slot="badge" icon="lazy-test-icons/my-test-icon"></AvatarBadge>
			</Avatar>
		);

		// Wait for the first render to complete AND verify the badge is not hidden.
		// .ui5-avatar-badge-icon is only rendered in shadow DOM when !invalid.
		// Its presence proves both: (a) _render() has executed, and (b) invalid was never set to true.
		// With the broken sync onBeforeRendering: getIconDataSync() → undefined → invalid=true
		// → <Icon> is NOT rendered → this assertion FAILS.
		// With the async fix: the await suspends before invalid can be touched → render with
		// invalid=false → <Icon> IS in shadow DOM → this assertion PASSES.
		cy.get("[ui5-avatar-badge]")
			.shadow()
			.find(".ui5-avatar-badge-icon")
			.should("exist");

		// Now resolve the loader — icon data becomes available.
		cy.then(() => {
			resolveLoader();
		});

		// After resolution the badge remains visible and its inner Icon retains the name attribute.
		cy.get("[ui5-avatar-badge]").should("not.have.attr", "invalid");
		cy.get("[ui5-avatar-badge]")
			.shadow()
			.find(".ui5-avatar-badge-icon")
			.should("exist")
			.and("have.attr", "name", "lazy-test-icons/my-test-icon");

		// Cleanup: iconCollectionPromises and registry live on the shared meta DOM element and
		// persist across tests in the same Cypress session. Without cleanup, a second run of this
		// test would find the resolved promise and icon data already in cache — getIconDataSync()
		// would return immediately, bypassing the deferred mechanism and masking a regression.
		cy.document().then(doc => {
			const meta = doc.querySelector("meta[name=\"ui5-shared-resources\"]") as unknown as Record<string, Record<string, Map<string, unknown>>>;
			meta?.["SVGIcons"]?.["promises"]?.delete("lazy-test-icons");
			meta?.["SVGIcons"]?.["registry"]?.delete("lazy-test-icons/my-test-icon");
		});
	});
});
