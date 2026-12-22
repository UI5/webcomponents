import createReactComponent from "@ui5/webcomponents-base/dist/createReactComponent.js";
import type { UI5CustomEvent } from "@ui5/webcomponents-base";
import MultiInputClass from "@ui5/webcomponents/dist/MultiInput.js";
import InputClass from "@ui5/webcomponents/dist/Input.js";
import TokenClass from "@ui5/webcomponents/dist/Token.js";
import LabelClass from "@ui5/webcomponents/dist/Label.js";
import SuggestionItemClass from "@ui5/webcomponents/dist/SuggestionItem.js";
import DialogClass from "@ui5/webcomponents/dist/Dialog.js";
import ListClass from "@ui5/webcomponents/dist/List.js";
import ListItemStandardClass from "@ui5/webcomponents/dist/ListItemStandard.js";
import ButtonClass from "@ui5/webcomponents/dist/Button.js";
import "@ui5/webcomponents/dist/features/InputSuggestions.js";
import { useState, useCallback, useRef } from "react";

const MultiInput = createReactComponent(MultiInputClass);
const Input = createReactComponent(InputClass);
const Token = createReactComponent(TokenClass);
const Label = createReactComponent(LabelClass);
const SuggestionItem = createReactComponent(SuggestionItemClass);
const Dialog = createReactComponent(DialogClass);
const List = createReactComponent(ListClass);
const ListItemStandard = createReactComponent(ListItemStandardClass);
const Button = createReactComponent(ButtonClass);

const PRODUCTS = [
  "Notebook Basic 15", "Notebook Basic 17", "Notebook Basic 18", "Notebook Basic 21",
  "Notebook Professional 15", "Notebook Professional 17", "Notebook Professional 31",
  "Ergo Screen E-I", "Ergo Screen E-II", "Ergo Screen E-III", "Flat Basic", "Flat Future",
  "Laser Professional Eco", "Laser Basic", "Multi Print", "Multi Color", "Smartphone Alpha",
  "Smartphone Beta", "Smartphone Gamma", "Tablet Pro", "Tablet Mini", "Webcam Pro",
];

// Simulates a server-side search: resolves after a delay with the products starting
// with "value" (an empty value returns all), and rejects with an "AbortError" when
// the request is cancelled.
const fetchProducts = (value: string, signal?: AbortSignal) =>
  new Promise<string[]>((resolve, reject) => {
    const timer = setTimeout(() => {
      resolve(PRODUCTS.filter((p) => p.toLowerCase().startsWith(value.toLowerCase())));
    }, 1000);

    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });

function App() {
  const [tokens, setTokens] = useState<string[]>([]);
  const [items, setItems] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogItems, setDialogItems] = useState<string[]>([]);
  const [dialogLoading, setDialogLoading] = useState(false);
  const abortControllerRef = useRef<AbortController>();
  const listRef = useRef<ListClass>(null);

  const addTokens = (texts: string[]) => {
    setTokens((prev) => [...prev, ...texts.filter((t) => t && !prev.includes(t))]);
  };

  // Suggestions are loaded lazily - while "loading" is true, the suggestions popover shows a busy
  // indicator, Arrow Up / Arrow Down are ignored and the value help (F4, Alt + Arrow Down, icon) cannot be opened.
  const handleLoadItems = useCallback(async (e: UI5CustomEvent<MultiInputClass, "load-items">) => {
    const { value } = e.detail;

    // Cancel any in-flight request - only the latest query resolves into items.
    abortControllerRef.current?.abort();
    abortControllerRef.current = new AbortController();
    const { signal } = abortControllerRef.current;

    setLoading(true);
    setItems([]);

    try {
      const matches = await fetchProducts(value, signal);
      setItems(matches);
      setLoading(false);
    } catch (err) {
      // A newer load-items event superseded this one - the fresh request owns loading now.
      if ((err as Error).name !== "AbortError") {
        throw err;
      }
    }
  }, []);

  const handleChange = (e: UI5CustomEvent<MultiInputClass, "change">) => {
    const multiInput = e.currentTarget as MultiInputClass;
    addTokens([multiInput.value]);
    multiInput.value = "";
  };

  const handleTokenDelete = (e: UI5CustomEvent<MultiInputClass, "token-delete">) => {
    const deletedTexts = e.detail.tokens.map((t) => t.text);
    setTokens((prev) => prev.filter((t) => !deletedTexts.includes(t)));
  };

  // The value help dialog is owned by the application - it shows its own busy indicator
  // while the full list of products is being loaded. The initial focus is set to the search field
  // (initialFocus), so it is not affected by the loading and does not have to be moved afterwards.
  const handleValueHelpTrigger = async () => {
    setDialogItems([]);
    setDialogLoading(true);
    setDialogOpen(true);

    setDialogItems(await fetchProducts(""));
    setDialogLoading(false);
  };

  const handleSelect = () => {
    const selected = Array.from(listRef.current?.querySelectorAll<ListItemStandardClass>("[ui5-li]") || [])
      .filter((item) => item.selected)
      .map((item) => item.textContent || "");
    addTokens(selected);
    setDialogOpen(false);
  };

  return (
    <>
      <Label for="multiInputLazy" showColon={true}>Products</Label>
      <MultiInput
        id="multiInputLazy"
        showSuggestions={true}
        showValueHelpIcon={true}
        placeholder="Type to search, or press F4"
        loading={loading}
        onLoadItems={handleLoadItems}
        onChange={handleChange}
        onTokenDelete={handleTokenDelete}
        onValueHelpTrigger={handleValueHelpTrigger}
      >
        {tokens.map((token) => (
          <Token key={token} slot="tokens" text={token} />
        ))}
        {items.map((product) => (
          <SuggestionItem key={product} text={product} />
        ))}
      </MultiInput>

      <Dialog headerText="Products" initialFocus="valueHelpSearch" open={dialogOpen} onClose={() => setDialogOpen(false)}>
        <Input id="valueHelpSearch" placeholder="Search" style={{ width: "100%", marginBottom: "0.5rem" }} />
        <List ref={listRef} selectionMode="Multiple" loading={dialogLoading} loadingDelay={0} style={{ minHeight: "10rem" }}>
          {dialogItems.map((product) => (
            <ListItemStandard key={product}>{product}</ListItemStandard>
          ))}
        </List>
        <div slot="footer" style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem", width: "100%", padding: "0.5rem 0" }}>
          <Button design="Emphasized" onClick={handleSelect}>Select</Button>
          <Button design="Transparent" onClick={() => setDialogOpen(false)}>Cancel</Button>
        </div>
      </Dialog>
    </>
  );
}

export default App;
