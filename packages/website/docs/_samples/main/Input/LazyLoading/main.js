import "@ui5/webcomponents/dist/Input.js";
import "@ui5/webcomponents/dist/Label.js";
import "@ui5/webcomponents/dist/SuggestionItem.js";
import "@ui5/webcomponents/dist/features/InputSuggestions.js";

const input = document.getElementById("inputLazy");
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

    signal.addEventListener("abort", () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
    });
});

// "load-items" is fired on each typed character (reason "input") and on Arrow Up / Arrow Down
// when the input has no suggestions yet (reason "arrowNav").
// While "loading" is true, the suggestions popover shows a busy indicator and Arrow Up / Arrow Down are ignored.
// Once loading ends, the first matching item is autocompleted (typing) or the first / last item is focused (arrows).
let abortController;
input.addEventListener("load-items", async (e) => {
    const { value, reason } = e.detail;

    // Cancel any in-flight request - only the latest query resolves into items.
    abortController?.abort();
    abortController = new AbortController();
    const { signal } = abortController;

    input.loading = true;
    input.innerHTML = "";

    // Typing opens the popover automatically - for arrow navigation the application opens it.
    if (reason === "arrowNav") {
        input.open = true;
    }

    try {
        const matches = await fetchProducts(value, signal);

        matches.forEach(product => {
            const item = document.createElement("ui5-suggestion-item");
            item.setAttribute("text", product);
            input.appendChild(item);
        });
        input.loading = false;
    } catch (err) {
        // A newer load-items event superseded this one - the fresh request owns loading now.
        if (err.name !== "AbortError") {
            throw err;
        }
    }
});
