import generateHighlightedMarkupFirstMatch from "../../../src/util/generateHighlightedMarkupFirstMatch.js";

// The output is encoded via encodeXML, so whitespace is returned as XML numeric entities.
const SP = "&#x20;";
const NBSP = "&#xa0;";
const TAB = "&#x9;";

describe("generateHighlightedMarkupFirstMatch", () => {
	it("highlights a match at the start of the text", () => {
		expect(generateHighlightedMarkupFirstMatch("Argentina", "arg")).to.equal("<b>Arg</b>entina");
	});

	it("highlights the first word that starts with the text after a space", () => {
		expect(generateHighlightedMarkupFirstMatch("South Africa", "af")).to.equal(`South${SP}<b>Af</b>rica`);
	});

	it("does not highlight a match in the middle of a word", () => {
		expect(generateHighlightedMarkupFirstMatch("Bulgaria", "ar")).to.equal("Bulgaria");
	});

	it("highlights the word, not the whitespace, after a no-break space", () => {
		expect(generateHighlightedMarkupFirstMatch("New\u00a0York", "york")).to.equal(`New${NBSP}<b>York</b>`);
	});

	it("highlights the word, not the whitespace, after a tab", () => {
		expect(generateHighlightedMarkupFirstMatch("Salt Lake\tCity", "city")).to.equal(`Salt${SP}Lake${TAB}<b>City</b>`);
	});
});
