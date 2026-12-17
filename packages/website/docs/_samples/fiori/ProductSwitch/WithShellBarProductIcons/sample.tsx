import createReactComponent from "@ui5/webcomponents-base/dist/createReactComponent.js";
import { type UI5CustomEvent } from "@ui5/webcomponents-base";
import { useRef, useState } from "react";
import ProductSwitchClass from "@ui5/webcomponents-fiori/dist/ProductSwitch.js";
import ProductSwitchItemClass from "@ui5/webcomponents-fiori/dist/ProductSwitchItem.js";
import ShellBarClass from "@ui5/webcomponents-fiori/dist/ShellBar.js";
import ShellBarBrandingClass from "@ui5/webcomponents-fiori/dist/ShellBarBranding.js";
import PopoverClass from "@ui5/webcomponents/dist/Popover.js";
import ToggleButtonClass from "@ui5/webcomponents/dist/ToggleButton.js";
import "@ui5/webcomponents-icons/dist/da.js";
import "@ui5/webcomponents-icons/dist/da-2.js";

const ProductSwitch = createReactComponent(ProductSwitchClass);
const ProductSwitchItem = createReactComponent(ProductSwitchItemClass);
const ShellBar = createReactComponent(ShellBarClass);
const ShellBarBranding = createReactComponent(ShellBarBrandingClass);
const Popover = createReactComponent(PopoverClass);
const ToggleButton = createReactComponent(ToggleButtonClass);

const products = [
  { title: "SAP Start", image: "SAP-Start_Horizon.svg" },
  { title: "SAP Ariba", subtitle: "Procurement", image: "SAP-Ariba_Horizon.svg" },
  { title: "Business Data Cloud", image: "SAP-BusinessDataCloud_Horizon.svg" },
  { title: "Integration Suite", image: "SAP-IntegrationSuite_Horizon.svg" },
  { title: "S/4HANA Cloud", image: "SAP-S4HANACloud_Horizon.svg" },
  { title: "SuccessFactors", image: "SAP-SuccessFactors_Horizon.svg" },
  { title: "Concur", subtitle: "Travel & Expense", image: "SAP-Concur_Horizon.svg" },
  { title: "Sales Cloud", image: "SAP-SalesCloud_Horizon.svg" },
  { title: "SAP Build", image: "SAP-Build_Horizon.svg" },
  { title: "Analytics Cloud", image: "SAP-AnalyticsCloud_Horizon.svg" },
  { title: "HANA Cloud", image: "SAP-HANACloud_Horizon.svg" },
  { title: "Fieldglass", image: "SAP-Fieldglass_Horizon.svg" },
  { title: "Commerce Cloud", image: "SAP-CommerceCloud_Horizon.svg" },
  { title: "Service Cloud", image: "SAP-ServiceCloud_Horizon.svg" },
  { title: "Datasphere", image: "SAP-Datasphere_Horizon.svg" },
  { title: "Signavio", image: "SAP-Signavio_Horizon.svg" },
  { title: "SAP Finance", image: "SAP-Finance_Horizon.svg" },
  { title: "Supply Chain", image: "SAP-SupplyChain_Horizon.svg" },
];

function App() {
  const popoverRef = useRef(null);
  const [assistantIcon, setAssistantIcon] = useState("da");

  const handleShellbarProductSwitchClick = (
    event: UI5CustomEvent<ShellBarClass, "product-switch-click">,
  ) => {
    if (popoverRef.current!.open) {
      popoverRef.current!.open = false;
    } else {
      event.preventDefault();
      popoverRef.current!.opener = event.detail.targetRef;
      popoverRef.current!.open = true;
    }
  };

  const handleProductSelect = () => {
    // Selecting a product opens its homepage in a new tab, so close the popover in the original tab.
    popoverRef.current!.open = false;
  };

  const handleToggleButtonClick = (
    e: UI5CustomEvent<ToggleButtonClass, "click">,
  ) => {
    const toggleButton = e.currentTarget;
    setAssistantIcon(toggleButton.pressed ? "da-2" : "da");
  };

  return (
    <>
      {/*
        Cap the popover at 4 product-switch rows. The cap lives on the popover's
        content part, which is the single scroll container, so no nested scrollbar
        can appear. 32.5rem is the height of 4 standard rows; raise it if the product
        items wrap to multiple lines. The branded product logos are slotted as images
        and sized to the item's icon box.
      */}
      <style>{`
        #productswitch-popover::part(content) {
          padding: 0;
          max-height: 32.5rem;
        }
        #productswitch-popover ui5-product-switch-item img {
          width: 3rem;
          height: 3rem;
          box-sizing: border-box;
        }
      `}</style>
      <ShellBar
        id="shellbar"
        secondaryTitle="home"
        showProductSwitch={true}
        onProductSwitchClick={handleShellbarProductSwitchClick}
      >
        <ShellBarBranding slot="branding">
          Corporate Portal
          <img src="/images/sap-logo-svg.svg" alt="SAP Logo" slot="logo" />
        </ShellBarBranding>
        <ToggleButton
          icon={assistantIcon}
          design="Transparent"
          slot="assistant"
          onClick={handleToggleButtonClick}
        />
      </ShellBar>
      <Popover ref={popoverRef} id="productswitch-popover" placement="Bottom">
        <ProductSwitch>
          {products.map((product) => (
            <ProductSwitchItem
              key={product.title}
              titleText={product.title}
              subtitleText={product.subtitle}
              targetSrc="about:blank"
              target="_blank"
              onClick={handleProductSelect}
            >
              <img slot="image" alt={product.title} src={`/images/${product.image}`} />
            </ProductSwitchItem>
          ))}
        </ProductSwitch>
      </Popover>
    </>
  );
}

export default App;
