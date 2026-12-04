import "@ui5/webcomponents/dist/Button.js";
import "@ui5/webcomponents/dist/Tooltip.js";
import "@ui5/webcomponents-icons/dist/edit.js";

export default function App() {
	return (
		<main style={{ padding: "4rem", display: "flex", gap: "4rem" }}>
			{/* Raw three-part markup */}
			<button data-ui5-has-tooltip="t1" aria-describedby="t1">Save</button>
			<ui5-tooltip id="t1">Save the document</ui5-tooltip>

			{/* Consuming component */}
			<ui5-button icon="edit" tooltip="Edit item" />
		</main>
	);
}
