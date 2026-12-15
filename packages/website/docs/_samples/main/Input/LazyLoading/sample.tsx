import createReactComponent from "@ui5/webcomponents-base/dist/createReactComponent.js";
import type { UI5CustomEvent } from "@ui5/webcomponents-base";
import InputClass from "@ui5/webcomponents/dist/Input.js";
import LabelClass from "@ui5/webcomponents/dist/Label.js";
import SuggestionItemClass from "@ui5/webcomponents/dist/SuggestionItem.js";
import "@ui5/webcomponents/dist/features/InputSuggestions.js";
import { useState, useCallback, useRef } from "react";

const Input = createReactComponent(InputClass);
const Label = createReactComponent(LabelClass);
const SuggestionItem = createReactComponent(SuggestionItemClass);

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
const fetchProducts = (value: string, signal: AbortSignal) =>
  new Promise<string[]>((resolve, reject) => {
    const timer = setTimeout(() => {
      resolve(PRODUCTS.filter((p) => p.toLowerCase().startsWith(value.toLowerCase())));
    }, 1000);

    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });

function App() {
  const [items, setItems] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const abortControllerRef = useRef<AbortController>();

  // "load-items" is fired on each typed character (reason "input") and on Arrow Up / Arrow Down
  // when the input has no suggestions yet (reason "arrowNav").
  const handleLoadItems = useCallback(async (e: UI5CustomEvent<InputClass, "load-items">) => {
    const { value, reason } = e.detail;

    // Cancel any in-flight request - only the latest query resolves into items.
    abortControllerRef.current?.abort();
    abortControllerRef.current = new AbortController();
    const { signal } = abortControllerRef.current;

    setLoading(true);
    setItems([]);

    // Typing opens the popover automatically - for arrow navigation the application opens it.
    if (reason === "arrowNav") {
      setOpen(true);
    }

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

  return (
    <>
      <Label for="inputLazy" showColon={true}>Product</Label>
      <Input
        id="inputLazy"
        showSuggestions={true}
        placeholder="Type to search, or press Arrow Down"
        loading={loading}
        open={open}
        onOpen={() => setOpen(true)}
        onClose={() => setOpen(false)}
        onLoadItems={handleLoadItems}
      >
        {items.map((product) => (
          <SuggestionItem key={product} text={product} />
        ))}
      </Input>
    </>
  );
}

export default App;
