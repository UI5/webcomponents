import UserMenu from "../../src/UserMenu.js";
import UserMenuAccount from "../../src/UserMenuAccount.js";
import UserMenuItem from "../../src/UserMenuItem.js";
import UserMenuItemGroup from "../../src/UserMenuItemGroup.js";

import actionSettings from "@ui5/webcomponents-icons/dist/action-settings.js";
import Button from "@ui5/webcomponents/dist/Button.js";
import MessageStrip from "@ui5/webcomponents/dist/MessageStrip.js";

import {
	USER_MENU_MANAGE_ACCOUNT_BUTTON_TXT,
	USER_MENU_OTHER_ACCOUNT_BUTTON_TXT,
	USER_MENU_CURRENT_INFORMATION_TXT,
	USER_MENU_POPOVER_ACCESSIBLE_ACCOUNT_SELECTED_TXT,
	USER_MENU_POPOVER_ACCOUNT_SELECTED_TOOLTIP_TXT,
} from "../../src/generated/i18n/i18n-defaults.js";

describe("Initial rendering", () => {
	it("tests no config provided", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn"></UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").should("exist");
		cy.get("@userMenu").shadow().find("[ui5-responsive-popover]").as("responsivePopover");
		cy.get("@responsivePopover").should("exist");
		cy.get("@responsivePopover").find("[ui5-button]").contains("Sign Out");
		cy.get("@responsivePopover").find("[ui5-button]").should("have.length", 1);
	});

    it("tests title", () => {
    	cy.mount(
    		<>
    			<Button id="openUserMenuBtn">Open User Menu</Button>
    			<UserMenu open={true} opener="openUserMenuBtn">
    				<UserMenuAccount
    					slot="accounts"
    					titleText="Alain Chevalier">
    				</UserMenuAccount>
    			</UserMenu>
    		</>
    	);
    	cy.get("[ui5-user-menu]").as("userMenu");
    	cy.get("@userMenu").should("exist");
    	cy.get("@userMenu").shadow().find("[ui5-responsive-popover]").as("responsivePopover");
    	cy.get("@responsivePopover").should("exist");
    	cy.get("@userMenu").then($menu => {
    		($menu[0] as UserMenu)._titleMovedToHeader = false;
    	});
    	cy.get("@responsivePopover").find("[ui5-title].ui5-user-menu-selected-account-title").as("name");
    	cy.get("@name").should("have.length", 1);
    	cy.get("@name").contains("Alain Chevalier");
    	cy.get("@name").should("have.attr", "level", "H1");

    });

    it("tests heading levels", () => {
    	cy.mount(
    		<>
    			<Button id="openUserMenuBtn">Open User Menu</Button>
    			<UserMenu open={true} opener="openUserMenuBtn" showOtherAccounts={true}>
    				<UserMenuAccount
    					slot="accounts"
    					titleText="Alain Chevalier">
    				</UserMenuAccount>
    				<UserMenuAccount
    					slot="accounts"
    					titleText="Jane Doe">
    				</UserMenuAccount>
    			</UserMenu>
    		</>
    	);
    	cy.get("[ui5-user-menu]").as("userMenu");
    	cy.get("@userMenu").shadow().find("[ui5-responsive-popover]").as("responsivePopover");
    	cy.get("@userMenu").then($menu => {
    		($menu[0] as UserMenu)._titleMovedToHeader = false;
    	});

    	// selected account titleText is the single H1
    	cy.get("@responsivePopover").find("[ui5-title].ui5-user-menu-selected-account-title").should("have.attr", "level", "H1");

    	// "Other accounts" panel title is H2
    	cy.get("@responsivePopover").find(".ui5-user-menu-other-accounts [ui5-title][slot=header]").should("have.attr", "level", "H2");
    });

    it("renders exactly one H1 and no headings below H2", () => {
    	cy.mount(
    		<>
    			<Button id="openUserMenuBtn">Open User Menu</Button>
    			<UserMenu open={true} opener="openUserMenuBtn" showOtherAccounts={true}>
    				<UserMenuAccount
    					slot="accounts"
    					titleText="Alain Chevalier">
    				</UserMenuAccount>
    				<UserMenuAccount
    					slot="accounts"
    					titleText="Jane Doe">
    				</UserMenuAccount>
    			</UserMenu>
    		</>
    	);
    	cy.get("[ui5-user-menu]").as("userMenu");
    	cy.get("@userMenu").shadow().find("[ui5-responsive-popover]").as("responsivePopover");

    	// ensure the resting state (inline title visible) - the IntersectionObserver
    	// can briefly flip this during the popover open animation
    	cy.get("@userMenu").then($menu => {
    		($menu[0] as UserMenu)._titleMovedToHeader = false;
    	});

    	// exactly one H1 (the selected account title), rendered inside the Title's shadow root
    	cy.get("@responsivePopover").find("[ui5-title].ui5-user-menu-selected-account-title").shadow().find("h1").should("have.length", 1);

    	// no other headings beyond H1 (name) and H2 (panel header)
    	cy.get("@responsivePopover").find("[ui5-title]").each($title => {
    		cy.wrap($title).invoke("attr", "level").should("match", /^(H1|H2)$/);
    	});
    });

    it("renders other-account names as non-heading text", () => {
    	cy.mount(
    		<>
    			<Button id="openUserMenuBtn">Open User Menu</Button>
    			<UserMenu open={true} opener="openUserMenuBtn" showOtherAccounts={true}>
    				<UserMenuAccount
    					slot="accounts"
    					titleText="Alain Chevalier">
    				</UserMenuAccount>
    				<UserMenuAccount
    					slot="accounts"
    					titleText="Jane Doe">
    				</UserMenuAccount>
    			</UserMenu>
    		</>
    	);
    	cy.get("[ui5-user-menu]").as("userMenu");
    	cy.get("@userMenu").shadow().find("[ui5-responsive-popover]").as("responsivePopover");

    	// the other account names are ui5-text, not ui5-title (no stray headings in the list)
    	cy.get("@responsivePopover").find("[ui5-text].ui5-user-menu-other-accounts-title").as("otherAccountName");
    	cy.get("@otherAccountName").should("have.length", 2);
    	cy.get("@otherAccountName").contains("Jane Doe");
    	cy.get("@responsivePopover").find("[ui5-title].ui5-user-menu-other-accounts-title").should("not.exist");
    });

    it("shows the title in the header bar when the title moves to the header on scroll", () => {
    	cy.mount(
    		<>
    			<Button id="openUserMenuBtn">Open User Menu</Button>
    			<UserMenu open={true} opener="openUserMenuBtn">
    				<UserMenuAccount
    					slot="accounts"
    					titleText="Alain Chevalier">
    				</UserMenuAccount>
    			</UserMenu>
    		</>
    	);
    	cy.get("[ui5-user-menu]").as("userMenu");
    	cy.get("@userMenu").shadow().find("[ui5-responsive-popover]").as("responsivePopover");

    	// simulate the inline title scrolling out of view -> title moves to the header bar
    	cy.get("@userMenu").then($menu => {
    		($menu[0] as UserMenu)._titleMovedToHeader = true;
    	});

    	// the header-bar title is shown
    	cy.get("@responsivePopover").find(".ui5-user-menu-fixed-header [ui5-title]").as("headerTitle");
    	cy.get("@headerTitle").should("have.attr", "level", "H1");
    	cy.get("@headerTitle").contains("Alain Chevalier");

    	// the inline title stays mounted so the IntersectionObserver keeps tracking it
    	// and can move the title back out of the header when scrolling up again
    	cy.get("@responsivePopover").find("[ui5-title].ui5-user-menu-selected-account-title").should("exist");
    });


    it("tests subtitle", () => {
        cy.mount(
            <>
                <Button id="openUserMenuBtn">Open User Menu</Button>
                <UserMenu open={true} opener="openUserMenuBtn">
                    <UserMenuAccount
                        slot="accounts"
                        subtitleText="Alain.Chevalier@sap.com">
                    </UserMenuAccount>
                </UserMenu>
            </>
        );
        cy.get("[ui5-user-menu]").as("userMenu");
        cy.get("@userMenu").should("exist");
        cy.get("@userMenu").shadow().find("[ui5-responsive-popover]").as("responsivePopover");
        cy.get("@responsivePopover").should("exist");
        cy.get("@responsivePopover").find("[ui5-text]").as("email");
        cy.get("@email").should("have.length", 1);
        cy.get("@email").contains("Alain.Chevalier@sap.com");
        cy.get("@email").should("have.class", "ui5-user-menu-selected-account-subtitleText");
    });

    it("tests description", () => {
        cy.mount(
            <>
                <Button id="openUserMenuBtn">Open User Menu</Button>
                <UserMenu open={true} opener="openUserMenuBtn">
                    <UserMenuAccount
                        slot="accounts"
                        description="Delivery Manager, SAP SE">
                    </UserMenuAccount>
                </UserMenu>
            </>
        );
        cy.get("[ui5-user-menu]").as("userMenu");
        cy.get("@userMenu").should("exist");
        cy.get("@userMenu").shadow().find("[ui5-responsive-popover]").as("responsivePopover");
        cy.get("@responsivePopover").should("exist");
        cy.get("@responsivePopover").find("[ui5-text]").as("role");
        cy.get("@role").should("have.length", 1);
        cy.get("@role").contains("Delivery Manager, SAP SE");
        cy.get("@role").should("have.class", "ui5-user-menu-selected-account-description");
    });

    it("tests additional info", () => {
        cy.mount(
            <>
                <Button id="openUserMenuBtn">Open User Menu</Button>
                <UserMenu open={true} opener="openUserMenuBtn">
                    <UserMenuAccount
                        slot="accounts"
                        additionalInfo="Primary Employment">
                    </UserMenuAccount>
                </UserMenu>
            </>
        );
        cy.get("[ui5-user-menu]").as("userMenu");
        cy.get("@userMenu").should("exist");
        cy.get("@userMenu").shadow().find("[ui5-responsive-popover]").as("responsivePopover");
        cy.get("@responsivePopover").should("exist");
        cy.get("@responsivePopover").find("[ui5-text]").as("info");
        cy.get("@info").should("have.length", 1);
        cy.get("@info").contains("Primary Employment");
        cy.get("@info").should("have.class", "ui5-user-menu-selected-account-additional-info");
    });

    it("tests config show-manage-account", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn" showManageAccount={true}>
					<UserMenuAccount
						slot="accounts"
						titleText="Alain Chevalier 1"
						subtitleText="alian.chevalier@sap.com"
						description="Delivery Manager, SAP SE">
					</UserMenuAccount>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").should("exist");
		cy.get("@userMenu").shadow().find("[ui5-responsive-popover]").as("responsivePopover");
		cy.get("@responsivePopover").should("exist");
		cy.get("@responsivePopover").find("[ui5-button]").contains(USER_MENU_MANAGE_ACCOUNT_BUTTON_TXT.defaultText);
		cy.get("@responsivePopover").find("[ui5-button]").should("have.length", 2);
	});

	it("tests config show-other-accounts", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn" showOtherAccounts={true}>
					<UserMenuAccount
						slot="accounts"
						titleText="Alain Chevalier 1"
						subtitleText="alian.chevalier@sap.com"
						description="Delivery Manager, SAP SE"
						selected={true}>
					</UserMenuAccount>
					<UserMenuAccount
						slot="accounts"
						avatarSrc="./../../test/pages/img/man_avatar_1.png"
						titleText="Alain Chevalier 2"
						subtitleText="test.alian.chevalier@sap.com"
						description="Delivery Manager, SAP SE">
					</UserMenuAccount>
				</UserMenu>
			</>
		);

		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").should("exist");
		cy.get("@userMenu").shadow().find("[ui5-responsive-popover]").as("responsivePopover");
		cy.get("@responsivePopover").should("exist");
		cy.get("@responsivePopover").find("[ui5-panel]").contains(`${USER_MENU_OTHER_ACCOUNT_BUTTON_TXT.defaultText} (2)`);
		cy.get("@responsivePopover").find("[ui5-panel]").should("have.attr", "accessible-name", `${USER_MENU_OTHER_ACCOUNT_BUTTON_TXT.defaultText} (2)`);

		cy.get("@responsivePopover").find("[ui5-button]").should("have.length", 1);
	});

	it("tests selected account accessible name", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn" showOtherAccounts={true}>
					<UserMenuAccount
						slot="accounts"
						titleText="Alain Chevalier 1"
						subtitleText="alian.chevalier@sap.com"
						description="Delivery Manager, SAP SE"
						selected={true}>
					</UserMenuAccount>
					<UserMenuAccount
						slot="accounts"
						titleText="Alain Chevalier 2"
						subtitleText="test.alian.chevalier@sap.com"
						description="Delivery Manager, SAP SE">
					</UserMenuAccount>
				</UserMenu>
			</>
		);

		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").shadow().find("[ui5-responsive-popover]").as("responsivePopover");
		cy.get("@responsivePopover").find(".ui5-user-menu-other-accounts [ui5-li-custom]").as("accountItems");
		cy.get("@accountItems").should("have.length", 2);

		// selected account accessible name includes the title and the "Selected" status text
		cy.get("@accountItems").eq(0).shadow().find(".ui5-hidden-text").first().invoke("text").then(text => {
			expect(text).to.contain("Alain Chevalier 1");
			expect(text).to.contain(USER_MENU_POPOVER_ACCESSIBLE_ACCOUNT_SELECTED_TXT.defaultText);
		});

		// non-selected account accessible name does NOT include the "Selected" status text
		cy.get("@accountItems").eq(1).shadow().find(".ui5-hidden-text").first().invoke("text").then(text => {
			expect(text).to.contain("Alain Chevalier 2");
			expect(text).not.to.contain(USER_MENU_POPOVER_ACCESSIBLE_ACCOUNT_SELECTED_TXT.defaultText);
		});
	});

	it("tests selected account tooltip on the list item", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn" showOtherAccounts={true}>
					<UserMenuAccount
						slot="accounts"
						titleText="Alain Chevalier 1"
						subtitleText="alian.chevalier@sap.com"
						description="Delivery Manager, SAP SE"
						selected={true}>
					</UserMenuAccount>
					<UserMenuAccount
						slot="accounts"
						titleText="Alain Chevalier 2"
						subtitleText="test.alian.chevalier@sap.com"
						description="Delivery Manager, SAP SE">
					</UserMenuAccount>
				</UserMenu>
			</>
		);

		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").shadow().find("[ui5-responsive-popover]").as("responsivePopover");
		cy.get("@responsivePopover").find(".ui5-user-menu-other-accounts [ui5-li-custom]").as("accountItems");

		// selected account list item exposes the "Account selected" tooltip (rendered as title on the li)
		cy.get("@accountItems").eq(0).should("have.attr", "tooltip", USER_MENU_POPOVER_ACCOUNT_SELECTED_TOOLTIP_TXT.defaultText);
		cy.get("@accountItems").eq(0).shadow().find("li").should("have.attr", "title", USER_MENU_POPOVER_ACCOUNT_SELECTED_TOOLTIP_TXT.defaultText);

		// non-selected account list item has no tooltip
		cy.get("@accountItems").eq(1).should("not.have.attr", "tooltip");
		cy.get("@accountItems").eq(1).shadow().find("li").should("not.have.attr", "title");
	});

	it("tests config show-edit-accounts", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn" showOtherAccounts={true} showEditAccounts={true}>
					<UserMenuAccount
						slot="accounts"
						titleText="Alain Chevalier 1"
						subtitleText="alian.chevalier@sap.com"
						description="Delivery Manager, SAP SE"
						selected={true}>
					</UserMenuAccount>
					<UserMenuAccount
						slot="accounts"
						avatarInitials="AC"
						titleText="Alain Chevalier 2"
						subtitleText="test.alian.chevalier@sap.com">
					</UserMenuAccount>
				</UserMenu>
			</>
		);

		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").should("exist");
		cy.get("@userMenu").shadow().find("[ui5-responsive-popover]").as("responsivePopover");
		cy.get("@responsivePopover").should("exist");
		cy.get("@responsivePopover").find(".ui5-user-menu-add-account-btn").should("exist");
		cy.get("@responsivePopover").find("[ui5-button]").should("have.length", 2);
	});

	it("tests scroll", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu
					id="userMenuShellBar"
					open={true} opener="openUserMenuBtn"
					showManageAccount={true}
					showEditAccounts={true}
				>
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier 1"></UserMenuAccount>
					<UserMenuItem text="Setting1" data-id="setting1"></UserMenuItem>
					<UserMenuItem text="Setting2" data-id="setting2"></UserMenuItem>
					<UserMenuItem text="Setting3" data-id="setting3"></UserMenuItem>
					<UserMenuItem text="Setting4" data-id="setting4"></UserMenuItem>
					<UserMenuItem text="Setting5" data-id="setting5"></UserMenuItem>
					<UserMenuItem text="Setting6" data-id="setting6"></UserMenuItem>
					<UserMenuItem text="Setting7" data-id="setting7"></UserMenuItem>
					<UserMenuItem text="Setting8" data-id="setting8"></UserMenuItem>
					<UserMenuItem text="Setting9" data-id="setting9"></UserMenuItem>
					<UserMenuItem text="Setting10" data-id="setting10"></UserMenuItem>
					<UserMenuItem text="Setting11" data-id="setting11"></UserMenuItem>
					<UserMenuItem text="Setting12" data-id="setting12"></UserMenuItem>
					<UserMenuItem text="Setting13" data-id="setting13"></UserMenuItem>
					<UserMenuItem text="Setting14" data-id="setting14"></UserMenuItem>
					<UserMenuItem text="Setting15" data-id="setting15"></UserMenuItem>
					<UserMenuItem text="Setting16" data-id="setting16"></UserMenuItem>
					<UserMenuItem text="Setting17" data-id="setting17"></UserMenuItem>
					<UserMenuItem text="Setting18" data-id="setting18"></UserMenuItem>
					<UserMenuItem text="Setting19" data-id="setting19"></UserMenuItem>
					<UserMenuItem text="Setting20" data-id="setting20"></UserMenuItem>
					<UserMenuItem text="Setting21" data-id="setting21"></UserMenuItem>
					<UserMenuItem text="Setting22" data-id="setting22"></UserMenuItem>
					<UserMenuItem text="Setting23" data-id="setting23"></UserMenuItem>
					<UserMenuItem text="Setting24" data-id="setting24"></UserMenuItem>
					<UserMenuItem text="Setting25" data-id="setting25"></UserMenuItem>
					<UserMenuItem text="Setting26" data-id="setting26"></UserMenuItem>
					<UserMenuItem text="Setting27" data-id="setting27"></UserMenuItem>
					<UserMenuItem text="Setting28" data-id="setting28"></UserMenuItem>
					<UserMenuItem text="Setting29" data-id="setting29"></UserMenuItem>
					<UserMenuItem text="Setting30" data-id="setting30"></UserMenuItem>
					<UserMenuItem text="Setting31" data-id="setting31"></UserMenuItem>
					<UserMenuItem text="Setting32" data-id="setting32"></UserMenuItem>
				</UserMenu>
			</>
		);

		cy.get("[ui5-user-menu]")
			.shadow()
			.find("[ui5-responsive-popover]")
			.shadow()
			.find(`div[part="content"]`)
			.scrollTo("bottom");
		cy.get("[ui5-user-menu]").shadow().find("[ui5-bar]").as("headerBar");
		cy.get("@headerBar").find("[ui5-title]").contains("Alain Chevalier 1");
		cy.get("@headerBar").should("have.attr", "accessible-name", USER_MENU_CURRENT_INFORMATION_TXT.defaultText);
		cy.get("[ui5-user-menu]").shadow().find(".ui5-user-menu-selected-account").should("not.have.attr", "aria-label");

	});
});

describe("Menu configuration", () => {
	it("tests config items", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuAccount
						slot="accounts"
						titleText="Alain Chevalier 1"
						subtitleText="alian.chevalier@sap.com"
						description="Delivery Manager, SAP SE"
					></UserMenuAccount>
					<UserMenuItem text="Setting" data-id="setting"></UserMenuItem>
					<UserMenuItem text="Product-specific account action" data-id="account-action2"></UserMenuItem>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").should("exist");
		cy.get("@userMenu").find("[ui5-user-menu-item]").as("userMenuItems");
		cy.get("@userMenuItems").should("exist");
		cy.get("@userMenuItems").should("have.length", 2);
	});

	it("tests config items with submenu items", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuAccount
						slot="accounts"
						titleText="Alain Chevalier 1"
						subtitleText="alian.chevalier@sap.com"
						description="Delivery Manager, SAP SE"
					></UserMenuAccount>

					<UserMenuItem text="Setting" data-id="setting"></UserMenuItem>
					<UserMenuItem text="Product-specific account action" data-id="account-action2"></UserMenuItem>
					<UserMenuItem text="Legal Information">
						<UserMenuItem text="Private Policy" data-id="privacy-policy"></UserMenuItem>
						<UserMenuItem text="Terms of Use" data-id="terms-of-use"></UserMenuItem>
					</UserMenuItem>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").should("exist");
		cy.get("@userMenu").find("[ui5-user-menu-item]").as("userMenuItems");
		cy.get("@userMenuItems").should("exist");
		cy.get("@userMenuItems").find("[ui5-user-menu-item]").as("userSubMenuItems");
		cy.get("@userSubMenuItems").should("exist");
		cy.get("@userSubMenuItems").should("have.length", 2);
	});

	it("tests config items with icon", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuAccount
						slot="accounts"
						titleText="Alain Chevalier 1"
						subtitleText="alian.chevalier@sap.com"
						description="Delivery Manager, SAP SE"
					></UserMenuAccount>
					<UserMenuItem icon={actionSettings} text="Setting" data-id="setting"></UserMenuItem>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").should("exist");
		cy.get("@userMenu").find("[ui5-user-menu-item]").as("userMenuItems");
		cy.get("@userMenuItems").should("exist");
		cy.get("@userMenuItems").should("have.length", 1);
		cy.get("@userMenuItems").should("have.attr", "icon", "action-settings");
	});
});

describe("Avatar configuration", () => {
	it("tests default", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuAccount
						slot="accounts"
						titleText="Alain Chevalier 1"
						subtitleText="alian.chevalier@sap.com"
						description="Delivery Manager, SAP SE"
					></UserMenuAccount>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").should("exist");
		cy.get("@userMenu").shadow().find("[ui5-avatar]").as("avatar");
		cy.get("@avatar").should("exist");
		cy.get("@avatar").should("have.length", 1);
		cy.get("@avatar").should("have.attr", "fallback-icon", "person-placeholder");
		cy.get("@avatar").find("[ui5-avatar-badge]").should("not.exist");
	});

	it("tests initials", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuAccount
						slot="accounts"
						avatarInitials="AC"
						titleText="Alain Chevalier 1"
						subtitleText="alian.chevalier@sap.com"
						description="Delivery Manager, SAP SE">
					</UserMenuAccount>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").should("exist");
		cy.get("@userMenu").shadow().find("[ui5-avatar]").as("avatar");
		cy.get("@avatar").should("exist");
		cy.get("@avatar").should("have.length", 1);
		cy.get("@avatar").should("have.attr", "initials", "AC");
	});

	it("tests image", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuAccount
						slot="accounts"
						avatarSrc="./../../test/pages/img/man_avatar_1.png"
						titleText="Alain Chevalier 1"
						subtitleText="alian.chevalier@sap.com"
						description="Delivery Manager, SAP SE"
					></UserMenuAccount>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").should("exist");
		cy.get("@userMenu").shadow().find("[ui5-avatar]").as("avatar");
		cy.get("@avatar").should("exist");
		cy.get("@avatar").should("have.length", 1);
		cy.get("@avatar").find("img").as("image");
		cy.get("@image").should("have.length", 1);
		cy.get("@image").should("have.attr", "src", "./../../test/pages/img/man_avatar_1.png");
	});

	it("tests showEditButton", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn" showEditButton={true}>
					<UserMenuAccount
						slot="accounts"
						titleText="Alain Chevalier 1"
						subtitleText="alian.chevalier@sap.com"
						description="Delivery Manager, SAP SE">
					</UserMenuAccount>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").should("exist");
		cy.get("@userMenu").shadow().find("[ui5-avatar]").as("avatar");
		cy.get("@avatar").should("exist");
		cy.get("@avatar").should("have.length", 1);
		cy.get("@avatar").should("have.attr", "fallback-icon", "person-placeholder");
		cy.get("@avatar").find("[ui5-avatar-badge]").should("exist");
		cy.get("@avatar").find("[ui5-avatar-badge]").should("have.length", 1);
	});

	it("renders ui5-avatar-badge (not ui5-tag) for the edit badge when showEditButton is set", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn" showEditButton={true}>
					<UserMenuAccount
						slot="accounts"
						titleText="Alain Chevalier"
						subtitleText="alian.chevalier@sap.com">
					</UserMenuAccount>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").shadow().find("[ui5-avatar]").as("avatar");
		cy.get("@avatar").find("[ui5-avatar-badge]").should("exist");
		cy.get("@avatar").find("[ui5-tag]").should("not.exist");
	});

	it("tests avatar is non-interactive by default", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuAccount
						slot="accounts"
						titleText="Alain Chevalier 1"
						subtitleText="alian.chevalier@sap.com"
						description="Delivery Manager, SAP SE">
					</UserMenuAccount>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").shadow().find("[ui5-avatar]").as("avatar");
		cy.get("@avatar").should("not.have.attr", "interactive");
		cy.get("@avatar").should("have.attr", "mode", "Image");
		cy.get("@avatar").shadow().find(".ui5-avatar-root").should("have.attr", "role", "img");
		cy.get("@avatar").shadow().find(".ui5-avatar-root").should("not.have.attr", "tabindex");
	});

	it("tests avatarInteractive=true exposes role='button' and fires avatar-click", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn" avatarInteractive={true}>
					<UserMenuAccount
						slot="accounts"
						titleText="Alain Chevalier 1">
					</UserMenuAccount>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").shadow().find("[ui5-avatar]").as("avatar");
		cy.get("@avatar").should("have.attr", "mode", "Interactive");
		cy.get("@avatar").shadow().find(".ui5-avatar-root").should("have.attr", "role", "button");
		cy.get("@avatar").shadow().find(".ui5-avatar-root").should("have.attr", "tabindex", "0");

		cy.get("@userMenu").then($userMenu => {
			$userMenu.get(0).addEventListener("avatar-click", cy.stub().as("clicked"));
		});
		cy.get("@avatar").click();
		cy.get("@clicked").should("have.been.calledOnce");
	});

	it("tests showEditButton implies interactive avatar regardless of avatarInteractive", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn" showEditButton={true}>
					<UserMenuAccount
						slot="accounts"
						titleText="Alain Chevalier 1">
					</UserMenuAccount>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").shadow().find("[ui5-avatar]").as("avatar");
		cy.get("@avatar").should("have.attr", "mode", "Interactive");
		cy.get("@avatar").shadow().find(".ui5-avatar-root").should("have.attr", "role", "button");
	});

	it("tests avatarColorScheme default value", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuAccount
						slot="accounts"
						avatarInitials="AC"
						titleText="Alain Chevalier 1">
					</UserMenuAccount>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").shadow().find("[ui5-avatar]").as("avatar");
		cy.get("@avatar").should("have.attr", "color-scheme", "Auto");
	});

	it("tests avatarColorScheme with custom value", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuAccount
						slot="accounts"
						avatarInitials="AC"
						avatarColorScheme="Accent3"
						titleText="Alain Chevalier 1">
					</UserMenuAccount>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").shadow().find("[ui5-avatar]").as("avatar");
		cy.get("@avatar").should("have.attr", "color-scheme", "Accent3");
	});

	it("tests avatarColorScheme on other accounts", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn" showOtherAccounts={true}>
					<UserMenuAccount
						slot="accounts"
						avatarInitials="AC"
						avatarColorScheme="Accent1"
						titleText="Alain Chevalier 1"
						selected={true}>
					</UserMenuAccount>
					<UserMenuAccount
						slot="accounts"
						avatarInitials="JD"
						avatarColorScheme="Accent5"
						titleText="John Doe">
					</UserMenuAccount>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").shadow().find(".ui5-user-menu-selected-account-avatar").as("selectedAvatar");
		cy.get("@selectedAvatar").should("have.attr", "color-scheme", "Accent1");
		cy.get("@userMenu").shadow().find("[ui5-panel]").shadow().find("[ui5-button]").click();
		cy.get("@userMenu").shadow().find("[ui5-panel]").find("[ui5-avatar]").as("otherAvatars");
		cy.get("@otherAvatars").eq(0).should("have.attr", "color-scheme", "Accent1");
		cy.get("@otherAvatars").eq(1).should("have.attr", "color-scheme", "Accent5");
	});
});

describe("Events", () => {
	it("tests avatar-click event", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn" avatarInteractive={true}>
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier 1"></UserMenuAccount>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu")
			.shadow()
			.find("[ui5-responsive-popover]")
			.find("[ui5-avatar]")
			.as("avatar");

		cy.get("@userMenu")
			.then($avatar => {
				$avatar.get(0).addEventListener("avatar-click", cy.stub().as("clicked"));
			});

		cy.get("@avatar").click();

		cy.get("@clicked").should("have.been.calledOnce");
	});

	it("tests manage-account-click event", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn" showManageAccount={true}>
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier 1"></UserMenuAccount>
				</UserMenu>
			</>
		);

		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu")
			.shadow()
			.find("[ui5-button]")
			.eq(0)
			.as("manageAccountBtn");

		cy.get("@userMenu").then($userMenu => {
			$userMenu.get(0).addEventListener("manage-account-click", cy.stub().as("clicked"));
		});

		cy.get("@manageAccountBtn").click();

		cy.get("@clicked").should("have.been.calledOnce");
	});

	it("tests edit-accounts-click event", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn" showEditAccounts={true} showOtherAccounts={true}>
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier 1"></UserMenuAccount>
				</UserMenu>
			</>
		);

		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu")
			.shadow()
			.find(".ui5-user-menu-add-account-btn")
			.as("addAccountBtn");

		cy.get("@userMenu")
			.then($userMenu => {
				$userMenu.get(0).addEventListener("edit-accounts-click", cy.stub().as("clicked"));
			});

		cy.get("@addAccountBtn").click();

		cy.get("@clicked").should("have.been.calledOnce");
	});

	it("tests change-account event", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn" showOtherAccounts={true}>
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier 2"></UserMenuAccount>
					<UserMenuAccount selected slot="accounts" titleText="Alain Chevalier 1"></UserMenuAccount>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu")
			.shadow()
			.find("[ui5-panel]")
			.as("otherAccounts");

		cy.get("@userMenu").then($userMenu => {
			$userMenu.get(0).addEventListener("change-account", cy.stub().as("changedAccount"));
		});

		cy.get("@otherAccounts")
			.shadow()
			.find("[ui5-button]")
			.click();

		cy.get("@otherAccounts")
			.find("[ui5-li-custom]").first()
			.click();

		cy.get("@changedAccount").should("have.been.calledOnce");
		cy.get("@changedAccount").its("args.0.0.detail.prevSelectedAccount").should("have.property", "titleText", "Alain Chevalier 1");
		cy.get("@changedAccount").its("args.0.0.detail.selectedAccount").should("have.property", "titleText", "Alain Chevalier 2");
	});

	it("tests change-account event prevented", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn" showOtherAccounts={true}>
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier 1" avatarSrc="./../../test/pages/img/man_avatar_1.png"></UserMenuAccount>
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier 2"></UserMenuAccount>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu")
			.shadow()
			.find("[ui5-panel]")
			.as("otherAccounts");

		cy.get("@userMenu").then($userMenu => {
			$userMenu.get(0).addEventListener("change-account", e => e.preventDefault());
			$userMenu.get(0).addEventListener("change-account", cy.stub().as("changedAccount"));
		});

		cy.get("@otherAccounts")
			.shadow()
			.find("[ui5-button]")
			.click();

		cy.get("@otherAccounts")
			.find("[ui5-li-custom]")
			.realClick();

		cy.get("@userMenu").shadow().find("[ui5-avatar]").first()
			.as("avatar");
		cy.get("@avatar").should("exist");
		cy.get("@avatar").find("img").as("image");
		cy.get("@image").should("have.length", 1);
		cy.get("@image").should("have.attr", "src", "./../../test/pages/img/man_avatar_1.png");
		cy.get("@avatar").should("have.class", "ui5-user-menu-selected-account-avatar");
	});

	it("tests item-click event", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuItem text="Setting" data-id="setting"></UserMenuItem>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu")
			.find("[ui5-user-menu-item]")
			.as("userMenuItem");

		cy.get("@userMenu")
			.then($userMenu => {
				$userMenu.get(0).addEventListener("item-click", cy.stub().as("clicked"));
			});

		cy.get("@userMenuItem").click();

		cy.get("@clicked").should("have.been.calledOnce");
		cy.get("@clicked").its("args.0.0.detail.item").should("have.property", "text", "Setting");
	});

	it("tests item-click sub menu event", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuItem text="Setting" data-id="setting">
						<UserMenuItem text="Sub-Setting" data-id="sub-setting"></UserMenuItem>
					</UserMenuItem>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu")
			.find("[ui5-user-menu-item]")
			.as("userMenuItem");

		cy.get("@userMenu")
			.then($userMenu => {
				$userMenu.get(0).addEventListener("item-click", cy.stub().as("clicked"));
			});

		cy.get("@userMenuItem").first().click();

		cy.get("@clicked").should("have.not.been.called");
	});

	it("tests item-click sub menu event", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuItem text="Setting" data-id="setting">
						<UserMenuItem text="Sub-Setting" data-id="sub-setting"></UserMenuItem>
					</UserMenuItem>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu")
			.find("[ui5-user-menu-item]")
			.as("userMenuItem");

		cy.get("@userMenu")
			.then($userMenu => {
				$userMenu.get(0).addEventListener("item-click", cy.stub().as("clicked"));
			});

		cy.get("@userMenuItem").first().click();
		cy.get("@userMenuItem").first().click();

		cy.get("@clicked").should("have.not.been.called");
	});

	it("tests sign-out-click event", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn"></UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").shadow().find("[ui5-button]").as("signOutBtn");

		cy.get("@userMenu")
			.then($userMenu => {
				$userMenu.get(0).addEventListener("sign-out-click", cy.stub().as("clicked"));
			});

		cy.get("@signOutBtn").click();

		cy.get("@clicked").should("have.been.calledOnce");
	});

	it("tests sign-out-click event prevented", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn"></UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").shadow().find("[ui5-button]").as("signOutBtn");

		cy.get("@userMenu")
			.then($userMenu => {
				$userMenu.get(0).addEventListener("sign-out-click", e => e.preventDefault());
				$userMenu.get(0).addEventListener("sign-out-click", cy.stub().as("clicked"));
			});

		cy.get("@signOutBtn").click();

		cy.get("@userMenu").should("have.attr", "open");
	});

	it("tests open event", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu opener="openUserMenuBtn">
					<UserMenuItem text="Setting" data-id="setting"></UserMenuItem>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu")
			.then($userMenu => {
				$userMenu.get(0).addEventListener("open", cy.stub().as("opened"));
			});

		cy.get("@userMenu")
			.ui5UserMenuOpen();

		cy.get("@opened").should("have.been.calledOnce");
	});

	it("focuses first menu item after open", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier"></UserMenuAccount>
					<UserMenuItem text="Setting" data-id="setting"></UserMenuItem>
					<UserMenuItem text="Privacy" data-id="privacy"></UserMenuItem>
				</UserMenu>
			</>
		);

		cy.get("[ui5-user-menu-item][text='Setting']")
			.should("be.focused");
	});

	it("tests close event", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu opener="openUserMenuBtn"></UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").should("exist");

		cy.get("@userMenu")
			.then($userMenu => {
				$userMenu.get(0).addEventListener("close", cy.stub().as("closed"));
			});

		cy.get("@userMenu")
			.ui5UserMenuOpen();

		cy.get("@userMenu")
			.ui5UserMenuOpened();
		cy.get("@userMenu").shadow().find("[ui5-button]").as("signOutBtn");
		cy.get("@signOutBtn")
			.click();

		cy.get("@closed").should("have.been.calledOnce");
	});
});

describe("Responsiveness", () => {
	it("test basic structure on phone", () => {
		cy.ui5SimulateDevice("phone");
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu id="userMenuShellBar" open={true}
					opener="openUserMenuBtn"
					showManageAccount={true}
					showEditAccounts={true}>
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier 1"></UserMenuAccount>
					<UserMenuItem text="Setting1" data-id="setting1"></UserMenuItem>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").should("exist");
		cy.get("@userMenu").shadow().find("[ui5-bar]").as("headerBar");
		cy.get("@headerBar").should("have.class", "ui5-user-menu-fixed-header");
	});

	it("tests scroll on phone", () => {
		cy.ui5SimulateDevice("phone");
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu
					id="userMenuShellBar"
					open={true} opener="openUserMenuBtn"
					showManageAccount={true}
					showEditAccounts={true}
				>
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier 1"></UserMenuAccount>
					<UserMenuItem text="Setting1" data-id="setting1"></UserMenuItem>
					<UserMenuItem text="Setting2" data-id="setting2"></UserMenuItem>
					<UserMenuItem text="Setting3" data-id="setting3"></UserMenuItem>
					<UserMenuItem text="Setting4" data-id="setting4"></UserMenuItem>
					<UserMenuItem text="Setting5" data-id="setting5"></UserMenuItem>
					<UserMenuItem text="Setting6" data-id="setting6"></UserMenuItem>
					<UserMenuItem text="Setting7" data-id="setting7"></UserMenuItem>
					<UserMenuItem text="Setting8" data-id="setting8"></UserMenuItem>
					<UserMenuItem text="Setting9" data-id="setting9"></UserMenuItem>
					<UserMenuItem text="Setting10" data-id="setting10"></UserMenuItem>
					<UserMenuItem text="Setting11" data-id="setting11"></UserMenuItem>
					<UserMenuItem text="Setting12" data-id="setting12"></UserMenuItem>
					<UserMenuItem text="Setting13" data-id="setting13"></UserMenuItem>
					<UserMenuItem text="Setting14" data-id="setting14"></UserMenuItem>
					<UserMenuItem text="Setting15" data-id="setting15"></UserMenuItem>
					<UserMenuItem text="Setting16" data-id="setting16"></UserMenuItem>
					<UserMenuItem text="Setting17" data-id="setting17"></UserMenuItem>
					<UserMenuItem text="Setting18" data-id="setting18"></UserMenuItem>
				</UserMenu>
			</>
		);

		cy.get("[ui5-user-menu]")
			.shadow()
			.find("[ui5-responsive-popover]")
			.shadow()
			.find("[ui5-dialog]")
			.shadow()
			.find(`div[part="content"]`)
			.scrollTo("bottom");
		cy.get("[ui5-user-menu]").shadow().find("[ui5-bar]").as("headerBar");
		cy.get("@headerBar").find("[ui5-title]").contains("Alain Chevalier 1");
		cy.get("@headerBar").find("[ui5-button][slot='endContent']").should("have.length", 1);
	});

	it("submenu header on phone has close button in UserMenuItem", () => {
		cy.ui5SimulateDevice("phone");
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier 1"></UserMenuAccount>
					<UserMenuItem text="Settings">
						<UserMenuItem text="Appearance"></UserMenuItem>
					</UserMenuItem>
				</UserMenu>
			</>
		);

		cy.get("[ui5-user-menu-item][text='Settings']")
			.ui5MenuItemClick();

		cy.get("[ui5-user-menu-item][text='Settings']")
			.shadow()
			.find("[ui5-responsive-popover]")
			.should("have.attr", "open");

		cy.get("[ui5-user-menu-item][text='Settings']")
			.shadow()
			.find(".ui5-menu-close-button")
			.should("exist");
	});

	it("submenu header on desktop has no close button in UserMenuItem", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier 1"></UserMenuAccount>
					<UserMenuItem text="Settings">
						<UserMenuItem text="Appearance"></UserMenuItem>
					</UserMenuItem>
				</UserMenu>
			</>
		);

		cy.get("[ui5-user-menu-item][text='Settings']")
			.shadow()
			.find(".ui5-menu-close-button")
			.should("not.exist");
	});

	it("popover header has no divider line (::before pseudo-element hidden)", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier 1"></UserMenuAccount>
				</UserMenu>
			</>
		);

		cy.get("[ui5-user-menu]").shadow()
			.find("[ui5-responsive-popover]")
			.shadow()
			.find(".ui5-popup-header-root")
			.then($el => {
				const before = window.getComputedStyle($el[0], "::before");
				expect(before.display).to.equal("none");
			});
	});

	it("Event firing - 'ui5-check' after 'click' on user menu item", () => {
			cy.mount(
				<>
					<Button id="btnOpen">Open UserMenu</Button>
					<UserMenu open={true} opener="btnOpen">
						<UserMenuItemGroup checkMode="Single">
							<UserMenuItem text="Item 1"></UserMenuItem>
						</UserMenuItemGroup>
					</UserMenu>
				</>
			);

			cy.get("[ui5-user-menu]").as("userMenu");
			cy.get("@userMenu")
				.find("[ui5-user-menu-item]")
				.as("userMenuItem");

			cy.get("@userMenu")
				.then($userMenu => {
					$userMenu.get(0).addEventListener("ui5-check", cy.stub().as("checked"));
				});

			cy.get("@userMenuItem").first().click();

			cy.get("@checked")
				.should("have.been.calledOnce");
		});
});

describe("Submenu hover behavior", () => {
	it("should open submenu on hover over item with subitems", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier 1"></UserMenuAccount>
					<UserMenuItem text="Setting" data-id="setting"></UserMenuItem>
					<UserMenuItem text="Legal Information">
						<UserMenuItem text="Privacy Policy" data-id="privacy-policy"></UserMenuItem>
						<UserMenuItem text="Terms of Use" data-id="terms-of-use"></UserMenuItem>
					</UserMenuItem>
				</UserMenu>
			</>
		);

		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu")
			.find("> [ui5-user-menu-item]")
			.as("items");

		cy.get("@items")
			.eq(1)
			.should("be.visible")
			.as("parentItem");

		cy.get("@parentItem").realHover();

		cy.get("@parentItem")
			.shadow()
			.find("[ui5-responsive-popover]")
			.should("have.attr", "open");
	});

	it("should close submenu when hover moves to another item", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier 1"></UserMenuAccount>
					<UserMenuItem text="Setting" data-id="setting"></UserMenuItem>
					<UserMenuItem text="Legal Information">
						<UserMenuItem text="Privacy Policy" data-id="privacy-policy"></UserMenuItem>
						<UserMenuItem text="Terms of Use" data-id="terms-of-use"></UserMenuItem>
					</UserMenuItem>
				</UserMenu>
			</>
		);

		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu")
			.find("> [ui5-user-menu-item]")
			.as("items");

		cy.get("@items")
			.eq(1)
			.should("be.visible")
			.as("parentItem");

		cy.get("@parentItem").realHover();

		cy.get("@parentItem")
			.shadow()
			.find("[ui5-responsive-popover]")
			.as("submenuPopover");

		cy.get("@submenuPopover")
			.should("have.attr", "open");

		cy.get("@items")
			.eq(0)
			.should("be.visible")
			.as("otherItem");

		cy.get("@otherItem").realHover();

		cy.get("@submenuPopover")
			.should("not.have.attr", "open");
	});

	it("should not move focus to submenu when opened via hover", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier 1"></UserMenuAccount>
					<UserMenuItem text="Legal Information">
						<UserMenuItem text="Privacy Policy" data-id="privacy-policy"></UserMenuItem>
						<UserMenuItem text="Terms of Use" data-id="terms-of-use"></UserMenuItem>
					</UserMenuItem>
				</UserMenu>
			</>
		);

		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu")
			.find("> [ui5-user-menu-item]")
			.first()
			.should("be.visible")
			.as("parentItem");

		cy.get("@parentItem").realHover();

		cy.get("@parentItem")
			.shadow()
			.find("[ui5-responsive-popover]")
			.should("have.attr", "open");

		cy.get("@parentItem")
			.should("be.focused");

		cy.get("[ui5-user-menu-item] > [ui5-user-menu-item]")
			.first()
			.should("not.be.focused");
	});
});

describe("Footer configuration", () => {
	it("tests default footer with Sign Out button", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier 1"></UserMenuAccount>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").shadow().find(".ui5-user-menu-footer").as("footer");
		cy.get("@footer").should("exist");
		cy.get("@footer").find("[ui5-button]").should("have.length", 1);
		cy.get("@footer").find("[ui5-button]").should("have.class", "ui5-user-menu-sign-out-btn");
		cy.get("@footer").find("[ui5-button]").contains("Sign Out");
	});

	it("tests custom footer slot", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier 1"></UserMenuAccount>
					<div slot="footer">
						<Button id="customBtn1">Custom Action</Button>
						<Button id="customBtn2">Sign Out</Button>
					</div>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").shadow().find(".ui5-user-menu-footer").as("footer");
		cy.get("@footer").should("exist");
		cy.get("@userMenu").find("[slot='footer']").should("exist");
		cy.get("@userMenu").find("#customBtn1").should("exist");
		cy.get("@userMenu").find("#customBtn2").should("exist");
		cy.get("@footer").find(".ui5-user-menu-sign-out-btn").should("not.exist");
	});

	it("tests empty footer slot hides footer", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier 1"></UserMenuAccount>
					<div slot="footer"></div>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").shadow().find(".ui5-user-menu-footer").should("not.exist");
	});

	it("tests sign-out-click event fires with default footer", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier 1"></UserMenuAccount>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").as("userMenu");
		cy.get("@userMenu").then($userMenu => {
			$userMenu.get(0).addEventListener("sign-out-click", cy.stub().as("signOutClicked"));
		});

		cy.get("@userMenu").shadow().find(".ui5-user-menu-sign-out-btn").click();
		cy.get("@signOutClicked").should("have.been.calledOnce");
	});
});

describe("InfoArea slot", () => {
	it("does not render the info-area wrapper when slot is empty", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier"></UserMenuAccount>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").shadow().find(".ui5-user-menu-info-area").should("not.exist");
	});

	it("renders the info-area wrapper when a child is slotted", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier"></UserMenuAccount>
					<MessageStrip slot="infoArea" design="Information" hideCloseButton={true}>
						Proxy session active for jane.doe@sap.com
					</MessageStrip>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").shadow().find(".ui5-user-menu-info-area").should("exist");
		cy.get("[ui5-user-menu]").find("[ui5-message-strip][slot='infoArea']").should("exist");
	});

	it("renders info-area between additional info and manage account button (DOM order)", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn" showManageAccount={true}>
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier" additionalInfo="Primary Employment"></UserMenuAccount>
					<MessageStrip slot="infoArea" design="Information" hideCloseButton={true}>Proxy</MessageStrip>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").shadow().then($host => {
			const all = Array.from($host[0].querySelectorAll(".ui5-user-menu-selected-account-additional-info, .ui5-user-menu-info-area, #selected-account-manage-btn"));
			expect(all.map(el => el.classList.contains("ui5-user-menu-selected-account-additional-info") ? "additional" : el.classList.contains("ui5-user-menu-info-area") ? "info" : "btn"))
				.to.deep.equal(["additional", "info", "btn"]);
		});
	});

	it("multi-line strip grows and pushes the manage-account button down", () => {
		const longText =
			"You are working on behalf of Jane Doe (jane.doe@sap.com). " +
			"All actions performed in this session are recorded under the proxy audit log. " +
			"Switch back to your own account from the Other Accounts section to leave this session.";

		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn" showManageAccount={true}>
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier"></UserMenuAccount>
					<MessageStrip slot="infoArea" design="Information" hideCloseButton={true}>
						{longText}
					</MessageStrip>
				</UserMenu>
			</>
		);

		cy.get("[ui5-user-menu]").shadow().find(".ui5-user-menu-info-area")
			.invoke("outerHeight")
			.should("be.greaterThan", 60);

		cy.get("[ui5-user-menu]").shadow().find(".ui5-user-menu-info-area").then($info => {
			const infoBottom = $info.get(0).getBoundingClientRect().bottom;
			cy.get("[ui5-user-menu]").shadow().find("#selected-account-manage-btn").then($btn => {
				const btnTop = $btn.get(0).getBoundingClientRect().top;
				expect(btnTop).to.be.gte(infoBottom - 1);
			});
		});
	});

	it("does not break the title-flickering observer on scroll when slot is populated", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn" showManageAccount={true}>
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier"></UserMenuAccount>
					<MessageStrip slot="infoArea" design="Information" hideCloseButton={true}>Proxy</MessageStrip>
					{Array.from({ length: 25 }, (_, i) =>
						<UserMenuItem key={i} text={`Setting ${i + 1}`} data-id={`setting${i + 1}`}></UserMenuItem>
					)}
				</UserMenu>
			</>
		);

		cy.get("[ui5-user-menu]")
			.shadow()
			.find("[ui5-responsive-popover]")
			.shadow()
			.find('div[part="content"]')
			.scrollTo("bottom");

		cy.get("[ui5-user-menu]").shadow().find("[ui5-bar]").as("headerBar");
		cy.get("@headerBar").find("[ui5-title]").contains("Alain Chevalier");
	});

	it("renders correctly without manage-account button", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier" additionalInfo="Primary Employment"></UserMenuAccount>
					<MessageStrip slot="infoArea" design="Information" hideCloseButton={true}>Proxy</MessageStrip>
				</UserMenu>
			</>
		);
		cy.get("[ui5-user-menu]").shadow().find(".ui5-user-menu-info-area").should("exist");
		cy.get("[ui5-user-menu]").shadow().find("#selected-account-manage-btn").should("not.exist");

		cy.get("[ui5-user-menu]").shadow().find(".ui5-user-menu-selected-account-additional-info").then($info => {
			const additionalBottom = $info.get(0).getBoundingClientRect().bottom;
			cy.get("[ui5-user-menu]").shadow().find(".ui5-user-menu-info-area").then($area => {
				const areaTop = $area.get(0).getBoundingClientRect().top;
				expect(areaTop).to.be.gte(additionalBottom);
			});
		});
	});

	it("info-area has 8px padding on all sides", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuAccount slot="accounts" titleText="Alain Chevalier"></UserMenuAccount>
					<MessageStrip slot="infoArea" design="Information" hideCloseButton={true}>
						All actions are recorded under the proxy audit log.
					</MessageStrip>
				</UserMenu>
			</>
		);

		cy.get("[ui5-user-menu]").shadow().find(".ui5-user-menu-info-area")
			.should("have.css", "padding-top", "8px")
			.and("have.css", "padding-bottom", "8px")
			.and("have.css", "padding-left", "8px")
			.and("have.css", "padding-right", "8px");
	});
});

describe("UserMenuItem", () => {
	describe("showSelection property", () => {
		it("renders two-line layout when showSelection is true and sub-item is checked", () => {
			cy.mount(
				<>
					<Button id="openUserMenuBtn">Open User Menu</Button>
					<UserMenu open={true} opener="openUserMenuBtn">
						<UserMenuItem text="Theme" showSelection={true}>
							<UserMenuItemGroup checkMode="Single">
								<UserMenuItem text="Light" checked={true}></UserMenuItem>
								<UserMenuItem text="Dark"></UserMenuItem>
							</UserMenuItemGroup>
						</UserMenuItem>
					</UserMenu>
				</>
			);

			cy.get("[ui5-user-menu]").find("[ui5-user-menu-item][text='Theme']").as("themeItem");
			cy.get("@themeItem")
				.shadow()
				.find(".ui5-user-menu-item-text-wrapper")
				.should("exist");
			cy.get("@themeItem")
				.shadow()
				.find(".ui5-user-menu-item-selection-text")
				.should("exist")
				.and("contain.text", "Light");
		});

		it("does not render selection text when showSelection is false", () => {
			cy.mount(
				<>
					<Button id="openUserMenuBtn">Open User Menu</Button>
					<UserMenu open={true} opener="openUserMenuBtn">
						<UserMenuItem text="Settings">
							<UserMenuItemGroup checkMode="Single">
								<UserMenuItem text="Option A" checked={true}></UserMenuItem>
							</UserMenuItemGroup>
						</UserMenuItem>
					</UserMenu>
				</>
			);

			cy.get("[ui5-user-menu]").find("[ui5-user-menu-item][text='Settings']").as("settingsItem");
			cy.get("@settingsItem")
				.shadow()
				.find(".ui5-user-menu-item-text-wrapper")
				.should("not.exist");
			cy.get("@settingsItem")
				.shadow()
				.find(".ui5-user-menu-item-selection-text")
				.should("not.exist");
		});

		it("does not render selection text when no sub-item is checked", () => {
			cy.mount(
				<>
					<Button id="openUserMenuBtn">Open User Menu</Button>
					<UserMenu open={true} opener="openUserMenuBtn">
						<UserMenuItem text="Theme" showSelection={true}>
							<UserMenuItemGroup checkMode="Single">
								<UserMenuItem text="Light"></UserMenuItem>
								<UserMenuItem text="Dark"></UserMenuItem>
							</UserMenuItemGroup>
						</UserMenuItem>
					</UserMenu>
				</>
			);

			cy.get("[ui5-user-menu]").find("[ui5-user-menu-item][text='Theme']").as("themeItem");
			cy.get("@themeItem")
				.shadow()
				.find(".ui5-user-menu-item-text-wrapper")
				.should("exist");
			cy.get("@themeItem")
				.shadow()
				.find(".ui5-user-menu-item-selection-text")
				.should("not.exist");
		});

		it("updates selection text when a different sub-item is checked", () => {
			cy.mount(
				<>
					<Button id="openUserMenuBtn">Open User Menu</Button>
					<UserMenu open={true} opener="openUserMenuBtn">
						<UserMenuItem text="Theme" showSelection={true}>
							<UserMenuItemGroup checkMode="Single">
								<UserMenuItem text="Light" checked={true}></UserMenuItem>
								<UserMenuItem text="Dark"></UserMenuItem>
								<UserMenuItem text="High Contrast"></UserMenuItem>
							</UserMenuItemGroup>
						</UserMenuItem>
					</UserMenu>
				</>
			);

			cy.get("[ui5-user-menu]").find("[ui5-user-menu-item][text='Theme']").as("themeItem");
			cy.get("@themeItem")
				.shadow()
				.find(".ui5-user-menu-item-selection-text")
				.should("contain.text", "Light");

			cy.get("@themeItem").click();

			cy.get("[ui5-user-menu-item][text='Dark']").click();

			cy.get("@themeItem")
				.shadow()
				.find(".ui5-user-menu-item-selection-text")
				.should("contain.text", "Dark");
		});
	});

	describe("Single-select behavior", () => {
		it("prevents unchecking the only checked item in single-select mode", () => {
			cy.mount(
				<>
					<Button id="openUserMenuBtn">Open User Menu</Button>
					<UserMenu open={true} opener="openUserMenuBtn">
						<UserMenuItem text="Theme" showSelection={true}>
							<UserMenuItemGroup checkMode="Single">
								<UserMenuItem text="Light" checked={true}></UserMenuItem>
								<UserMenuItem text="Dark"></UserMenuItem>
							</UserMenuItemGroup>
						</UserMenuItem>
					</UserMenu>
				</>
			);

			cy.get("[ui5-user-menu]").find("[ui5-user-menu-item][text='Theme']").as("themeItem");
			cy.get("@themeItem").click();

			cy.get("[ui5-user-menu-item][text='Light']").click();

			cy.get("[ui5-user-menu-item][text='Light']")
				.should("have.attr", "checked");
		});

		it("allows unchecking in single-select mode when showSelection is false", () => {
			cy.mount(
				<>
					<Button id="openUserMenuBtn">Open User Menu</Button>
					<UserMenu open={true} opener="openUserMenuBtn">
						<UserMenuItem text="Options">
							<UserMenuItemGroup checkMode="Single">
								<UserMenuItem text="Opt A" checked={true}></UserMenuItem>
								<UserMenuItem text="Opt B"></UserMenuItem>
							</UserMenuItemGroup>
						</UserMenuItem>
					</UserMenu>
				</>
			);

			cy.get("[ui5-user-menu]").find("[ui5-user-menu-item][text='Options']").as("parentItem");
			cy.get("@parentItem").click();

			cy.get("[ui5-user-menu-item][text='Opt A']").click();

			cy.get("[ui5-user-menu-item][text='Opt A']")
				.should("not.have.attr", "checked");
		});
	});

	describe("UserMenuItemGroup", () => {
		it("renders items within a group with Single check mode", () => {
			cy.mount(
				<>
					<Button id="openUserMenuBtn">Open User Menu</Button>
					<UserMenu open={true} opener="openUserMenuBtn">
						<UserMenuItemGroup checkMode="Single">
							<UserMenuItem text="Option 1" checked={true}></UserMenuItem>
							<UserMenuItem text="Option 2"></UserMenuItem>
						</UserMenuItemGroup>
					</UserMenu>
				</>
			);

			cy.get("[ui5-user-menu]").find("[ui5-user-menu-item-group]").should("exist");
			cy.get("[ui5-user-menu-item-group]").should("have.attr", "check-mode", "Single");
			cy.get("[ui5-user-menu-item]").should("have.length", 2);
		});

		it("renders items within a group with Multiple check mode", () => {
			cy.mount(
				<>
					<Button id="openUserMenuBtn">Open User Menu</Button>
					<UserMenu open={true} opener="openUserMenuBtn">
						<UserMenuItemGroup checkMode="Multiple">
							<UserMenuItem text="Feature A" checked={true}></UserMenuItem>
							<UserMenuItem text="Feature B" checked={true}></UserMenuItem>
							<UserMenuItem text="Feature C"></UserMenuItem>
						</UserMenuItemGroup>
					</UserMenu>
				</>
			);

			cy.get("[ui5-user-menu]").find("[ui5-user-menu-item-group]").should("exist");
			cy.get("[ui5-user-menu-item-group]").should("have.attr", "check-mode", "Multiple");
			cy.get("[ui5-user-menu-item]").should("have.length", 3);
			cy.get("[ui5-user-menu-item][text='Feature A']").should("have.attr", "checked");
			cy.get("[ui5-user-menu-item][text='Feature B']").should("have.attr", "checked");
			cy.get("[ui5-user-menu-item][text='Feature C']").should("not.have.attr", "checked");
		});

		it("fires ui5-check event when item is checked in a group", () => {
			cy.mount(
				<>
					<Button id="openUserMenuBtn">Open User Menu</Button>
					<UserMenu open={true} opener="openUserMenuBtn">
						<UserMenuItemGroup checkMode="Single">
							<UserMenuItem text="Item 1"></UserMenuItem>
							<UserMenuItem text="Item 2"></UserMenuItem>
						</UserMenuItemGroup>
					</UserMenu>
				</>
			);

			cy.get("[ui5-user-menu]").as("userMenu");
			cy.get("@userMenu")
				.then($userMenu => {
					$userMenu.get(0).addEventListener("ui5-check", cy.stub().as("checked"));
				});

			cy.get("[ui5-user-menu-item]").first().click();

			cy.get("@checked").should("have.been.calledOnce");
		});
	});

	describe("CSS styling", () => {
		it("has show-selection attribute when showSelection is true", () => {
			cy.mount(
				<>
					<Button id="openUserMenuBtn">Open User Menu</Button>
					<UserMenu open={true} opener="openUserMenuBtn">
						<UserMenuItem text="Theme" showSelection={true}>
							<UserMenuItemGroup checkMode="Single">
								<UserMenuItem text="Light" checked={true}></UserMenuItem>
								<UserMenuItem text="Dark"></UserMenuItem>
							</UserMenuItemGroup>
						</UserMenuItem>
					</UserMenu>
				</>
			);

			cy.get("[ui5-user-menu-item][text='Theme']")
				.should("have.attr", "show-selection");
		});

		it("does not have show-selection attribute when showSelection is false", () => {
			cy.mount(
				<>
					<Button id="openUserMenuBtn">Open User Menu</Button>
					<UserMenu open={true} opener="openUserMenuBtn">
						<UserMenuItem text="Settings"></UserMenuItem>
					</UserMenu>
				</>
			);

			cy.get("[ui5-user-menu-item][text='Settings']")
				.should("not.have.attr", "show-selection");
		});

		it("selection text wraps instead of truncating", () => {
			cy.mount(
				<>
					<Button id="openUserMenuBtn">Open User Menu</Button>
					<UserMenu open={true} opener="openUserMenuBtn">
						<UserMenuItem text="Theme" showSelection={true}>
							<UserMenuItemGroup checkMode="Single">
								<UserMenuItem text="Light" checked={true}></UserMenuItem>
							</UserMenuItemGroup>
						</UserMenuItem>
					</UserMenu>
				</>
			);

			cy.get("[ui5-user-menu-item][text='Theme']")
				.shadow()
				.find(".ui5-user-menu-item-selection-text")
				.should("have.css", "font-weight", "400")
				.and("not.have.css", "white-space", "nowrap")
				.and("not.have.css", "text-overflow", "ellipsis");
		});

		it("text wrapper has column layout with gap", () => {
			cy.mount(
				<>
					<Button id="openUserMenuBtn">Open User Menu</Button>
					<UserMenu open={true} opener="openUserMenuBtn">
						<UserMenuItem text="Theme" showSelection={true}>
							<UserMenuItemGroup checkMode="Single">
								<UserMenuItem text="Light" checked={true}></UserMenuItem>
							</UserMenuItemGroup>
						</UserMenuItem>
					</UserMenu>
				</>
			);

			cy.get("[ui5-user-menu-item][text='Theme']")
				.shadow()
				.find(".ui5-user-menu-item-text-wrapper")
				.should("have.css", "flex-direction", "column")
				.and("have.css", "gap", "4px");
		});
	});

	describe("Nested submenu items", () => {
		it("renders nested UserMenuItem hierarchy", () => {
			cy.mount(
				<>
					<Button id="openUserMenuBtn">Open User Menu</Button>
					<UserMenu open={true} opener="openUserMenuBtn">
						<UserMenuItem text="Legal Information">
							<UserMenuItem text="Privacy Policy"></UserMenuItem>
							<UserMenuItem text="Terms of Use"></UserMenuItem>
						</UserMenuItem>
					</UserMenu>
				</>
			);

			cy.get("[ui5-user-menu]").find("[ui5-user-menu-item][text='Legal Information']").as("parentItem");
			cy.get("@parentItem").find("[ui5-user-menu-item]").should("have.length", 2);
		});

		it("does not show selection text for non-single-select groups", () => {
			cy.mount(
				<>
					<Button id="openUserMenuBtn">Open User Menu</Button>
					<UserMenu open={true} opener="openUserMenuBtn">
						<UserMenuItem text="Features" showSelection={true}>
							<UserMenuItemGroup checkMode="Multiple">
								<UserMenuItem text="Feature A" checked={true}></UserMenuItem>
								<UserMenuItem text="Feature B" checked={true}></UserMenuItem>
							</UserMenuItemGroup>
						</UserMenuItem>
					</UserMenu>
				</>
			);

			cy.get("[ui5-user-menu-item][text='Features']")
				.shadow()
				.find(".ui5-user-menu-item-selection-text")
				.should("not.exist");
		});
	});
});

function UserMenuKeyboardSample() {
	return (
		<>
			<Button id="openUserMenuBtn">Open User Menu</Button>
			<UserMenu open={true} opener="openUserMenuBtn">
				<UserMenuItem text="Help" data-id="help">
					<UserMenuItem text="Documentation" data-id="documentation">
						<UserMenuItem text="Doc 1" data-id="doc-1"></UserMenuItem>
						<UserMenuItem text="Doc 2" data-id="doc-2"></UserMenuItem>
					</UserMenuItem>
					<UserMenuItem text="FAQ" data-id="faq"></UserMenuItem>
				</UserMenuItem>
			</UserMenu>
		</>
	);
}

describe("Keyboard navigation", () => {
	beforeEach(() => {
		cy.mount(<UserMenuKeyboardSample />);

		cy.get("[ui5-user-menu]")
			.find("[ui5-user-menu-item][text='Help']")
			.as("parentItem");
	});

	it("opens a top-level item's submenu with ArrowRight and moves focus into it", () => {
		cy.get("@parentItem")
			.should("be.focused")
			.realPress("ArrowRight");

		cy.get("@parentItem")
			.shadow()
			.find("[ui5-responsive-popover]")
			.should("have.attr", "open");

		cy.get("@parentItem")
			.find("[ui5-user-menu-item][text='Documentation']")
			.should("be.focused");
	});

	it("opens a nested submenu with ArrowRight", () => {
		cy.get("@parentItem")
			.should("be.focused")
			.realPress("ArrowRight");

		cy.get("[ui5-user-menu-item][text='Documentation']")
			.as("nestedItem")
			.should("be.focused")
			.realPress("ArrowRight");

		cy.get("@nestedItem")
			.shadow()
			.find("[ui5-responsive-popover]")
			.should("have.attr", "open");

		cy.get("[ui5-user-menu-item][text='Doc 1']")
			.should("be.focused");
	});

	it("closes a submenu with ArrowLeft and returns focus to the parent", () => {
		cy.get("@parentItem")
			.should("be.focused")
			.realPress("ArrowRight");

		cy.get("@parentItem")
			.shadow()
			.find("[ui5-responsive-popover]")
			.as("submenuPopover")
			.should("have.attr", "open");

		cy.get("[ui5-user-menu-item][text='Documentation']")
			.should("be.focused")
			.realPress("ArrowLeft");

		cy.get("@submenuPopover")
			.should("not.have.attr", "open");

		cy.get("@parentItem")
			.should("be.focused");
	});

	it("does not open the submenu of a disabled item with ArrowRight", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuItem text="Enabled" data-id="enabled"></UserMenuItem>
					<UserMenuItem text="Help" data-id="help" disabled>
						<UserMenuItem text="Documentation" data-id="documentation"></UserMenuItem>
					</UserMenuItem>
				</UserMenu>
			</>
		);

		cy.get("[ui5-user-menu]")
			.find("[ui5-user-menu-item][text='Enabled']")
			.should("be.focused")
			.realPress("ArrowRight");

		cy.get("[ui5-user-menu]")
			.find("[ui5-user-menu-item][text='Help']")
			.shadow()
			.find("[ui5-responsive-popover][open]")
			.should("not.exist");
	});

	it("opens a submenu with ArrowLeft in RTL", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn" dir="rtl">
					<UserMenuItem text="Help" data-id="help">
						<UserMenuItem text="Documentation" data-id="documentation"></UserMenuItem>
						<UserMenuItem text="FAQ" data-id="faq"></UserMenuItem>
					</UserMenuItem>
				</UserMenu>
			</>
		);

		cy.get("[ui5-user-menu]")
			.find("[ui5-user-menu-item][text='Help']")
			.as("rtlParentItem")
			.should("be.focused")
			.realPress("ArrowLeft");

		cy.get("@rtlParentItem")
			.shadow()
			.find("[ui5-responsive-popover]")
			.should("have.attr", "open");
	});

	it("moves focus to the item's endContent with ArrowRight", () => {
		cy.mount(
			<>
				<Button id="openUserMenuBtn">Open User Menu</Button>
				<UserMenu open={true} opener="openUserMenuBtn">
					<UserMenuItem text="Settings" data-id="settings">
						<Button id="endContentBtn" slot="endContent" design="Transparent">Edit</Button>
					</UserMenuItem>
				</UserMenu>
			</>
		);

		cy.get("[ui5-user-menu]")
			.find("[ui5-user-menu-item][text='Settings']")
			.should("be.focused")
			.realPress("ArrowRight");

		cy.get("#endContentBtn")
			.should("be.focused");
	});
});


