import "@ui5/webcomponents/dist/MultiInput.js";
import "@ui5/webcomponents/dist/Input.js";
import "@ui5/webcomponents/dist/Token.js";
import "@ui5/webcomponents/dist/Label.js";
import "@ui5/webcomponents/dist/SuggestionItem.js";
import "@ui5/webcomponents/dist/Dialog.js";
import "@ui5/webcomponents/dist/List.js";
import "@ui5/webcomponents/dist/ListItemStandard.js";
import "@ui5/webcomponents/dist/Button.js";
import "@ui5/webcomponents/dist/features/InputSuggestions.js";

const multiInput = document.getElementById("multiInputLazy");
const dialog = document.getElementById("valueHelpDialog");
const list = document.getElementById("valueHelpList");
const PRODUCTS = ["Notebook Basic 15", "Notebook Basic 17", "Notebook Basic 18", "Notebook Basic 21",
    "Notebook Professional 15", "Notebook Professional 17", "Notebook Professional 31",
    "Ergo Screen E-I", "Ergo Screen E-II", "Ergo Screen E-III", "Flat Basic", "Flat Future",
    "Laser Professional Eco", "Laser Basic", "Multi Print", "Multi Color", "Smartphone Alpha",
    "Smartphone Beta", "Smartphone Gamma", "Tablet Pro", "Tablet Mini", "Webcam Pro"];

// Simulates a server-side search: resolves after a delay with the products starting
// with "value" (an empty value returns all), and rejects with an "AbortError" when
// the request is cancelled.
const fetchProducts = (value, signal) => new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
        resolve(PRODUCTS.filter(p => p.toLowerCase().startsWith(value.toLowerCase())));
    }, 1000);

    signal?.addEventListener("abort", () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
    });
});

const addToken = text => {
    if (!text || multiInput.tokens.some(token => token.text === text)) {
        return;
    }

    const token = document.createElement("ui5-token");
    token.setAttribute("text", text);
    token.setAttribute("slot", "tokens");
    multiInput.appendChild(token);
};

// Suggestions are loaded lazily - while "loading" is true, the suggestions popover shows a busy
// indicator, Arrow Up / Arrow Down are ignored and the value help (F4, Alt + Arrow Down, icon) cannot be opened.
let abortController;
multiInput.addEventListener("load-items", async e => {
    const { value } = e.detail;

    // Cancel any in-flight request - only the latest query resolves into items.
    abortController?.abort();
    abortController = new AbortController();
    const { signal } = abortController;

    multiInput.loading = true;
    multiInput.querySelectorAll("ui5-suggestion-item").forEach(item => item.remove());

    try {
        const matches = await fetchProducts(value, signal);

        matches.forEach(product => {
            const item = document.createElement("ui5-suggestion-item");
            item.setAttribute("text", product);
            multiInput.appendChild(item);
        });
        multiInput.loading = false;
    } catch (err) {
        // A newer load-items event superseded this one - the fresh request owns loading now.
        if (err.name !== "AbortError") {
            throw err;
        }
    }
});

multiInput.addEventListener("change", e => {
    addToken(e.target.value);
    e.target.value = "";
});

multiInput.addEventListener("token-delete", e => {
    e.detail?.tokens?.forEach(token => token.remove());
});

// The value help dialog is owned by the application - it shows its own busy indicator
// while the full list of products is being loaded. The initial focus is set to the search field
// (initial-focus), so it is not affected by the loading and does not have to be moved afterwards.
multiInput.addEventListener("value-help-trigger", async () => {
    list.innerHTML = "";
    list.loading = true;
    dialog.open = true;

    const products = await fetchProducts("");

    products.forEach(product => {
        const item = document.createElement("ui5-li");
        item.textContent = product;
        list.appendChild(item);
    });
    list.loading = false;
});

document.getElementById("valueHelpSelect").addEventListener("click", () => {
    list.querySelectorAll("ui5-li").forEach(item => item.selected && addToken(item.textContent));
    dialog.open = false;
});

document.getElementById("valueHelpCancel").addEventListener("click", () => {
    dialog.open = false;
});
