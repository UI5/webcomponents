import "@ui5/webcomponents-fiori/dist/DynamicPage.js";
import "@ui5/webcomponents-fiori/dist/DynamicPageTitle.js";
import "@ui5/webcomponents-fiori/dist/DynamicPageHeader.js";

import "@ui5/webcomponents/dist/Breadcrumbs.js";
import "@ui5/webcomponents/dist/BreadcrumbsItem.js";
import "@ui5/webcomponents/dist/Title.js";
import "@ui5/webcomponents/dist/Toolbar.js";
import "@ui5/webcomponents/dist/ToolbarButton.js";
import "@ui5/webcomponents/dist/Label.js";
import "@ui5/webcomponents/dist/TabContainer.js";
import "@ui5/webcomponents/dist/Tab.js";
import "@ui5/webcomponents/dist/List.js";
import "@ui5/webcomponents/dist/ListItemStandard.js";

import "@ui5/webcomponents-icons/dist/slim-arrow-right.js";

const page = document.getElementById("page");
const tabs = document.getElementById("tabs");

let targetTop = null;

const items = () => tabs.allItems;
const sectionOf = item => document.getElementById(item.dataset.section);

const sectionOffset = section => {
    const container = page.scrollContainer;
    return section.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop;
};

const scrollToSection = section => {
    const container = page.scrollContainer;
    // The last section may not be able to reach the band; clamp to the end of the scroll range
    // so the lock is released once the container can scroll no further.
    const maxTop = container.scrollHeight - container.clientHeight;
    targetTop = Math.min(sectionOffset(section) - page.scrollPaddingTop, maxTop);
    container.scrollTo({ top: targetTop, behavior: "smooth" });
};

tabs.addEventListener("tab-select", e => {
    const section = sectionOf(e.detail.tab);
    if (section) {
        scrollToSection(section);
    }
});

const onScroll = () => {
    // While a tab-triggered scroll is animating, ignore intermediate positions so the
    // selected tab does not flicker. Release the lock once the target is reached — or once
    // the container can scroll no further, since a header snap can move the real bottom
    // after `targetTop` was computed.
    if (targetTop !== null) {
        const container = page.scrollContainer;
        const atBottom = container.scrollTop >= container.scrollHeight - container.clientHeight - 1;
        if (Math.abs(container.scrollTop - targetTop) > 1 && !atBottom) {
            return;
        }
        targetTop = null;
    }

    const all = items();
    const line = page.scrollContainer.scrollTop + page.scrollPaddingTop + 1;
    let activeIndex = 0;
    all.forEach((item, index) => {
        const section = sectionOf(item);
        if (section && sectionOffset(section) <= line) {
            activeIndex = index;
        }
    });

    const activeItem = all[activeIndex];
    if (activeItem && !activeItem.selected) {
        all.forEach((item, index) => {
            item.selected = index === activeIndex;
        });
    }
};

customElements.whenDefined("ui5-dynamic-page").then(() => {
    const attach = () => {
        if (!page.scrollContainer) {
            requestAnimationFrame(attach);
            return;
        }
        page.scrollContainer.addEventListener("scroll", onScroll);
        // A user scroll can interrupt a tab jump before it reaches the target. Release the
        // lock when scrolling settles so the scroll-spy resumes from the real position.
        page.scrollContainer.addEventListener("scrollend", () => {
            targetTop = null;
            onScroll();
        });
    };
    attach();
});
