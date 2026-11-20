//#region src/components/organisms/ai/AIInput/paste-detection.ts
var LARGE_TEXT_CHAR_THRESHOLD = 500;
var LARGE_TEXT_LINE_THRESHOLD = 10;
var STRUCTURED_DETECTION_MAX = 1e6;
var CODE_PATTERN = /^(import |from |export |function |class |const |let |var |def |package )/m;
var TIMESTAMP_PATTERN = /^\d{4}-\d{2}-\d{2}[\sT]\d{2}:\d{2}:\d{2}/m;
var STACK_TRACE_PATTERN = /^\s+at\s+/m;
var KIND_TO_FILE = Object.freeze({
	json: {
		ext: "json",
		mime: "application/json"
	},
	xml: {
		ext: "xml",
		mime: "application/xml"
	},
	csv: {
		ext: "csv",
		mime: "text/csv"
	},
	log: {
		ext: "log",
		mime: "text/plain"
	},
	code: {
		ext: "txt",
		mime: "text/plain"
	},
	text: {
		ext: "txt",
		mime: "text/plain"
	}
});
function mapKindToFile(kind) {
	return KIND_TO_FILE[kind];
}
/**
* Single-pass paste analysis: splits lines once, runs each detector at most once.
* Used by the hook to avoid the duplicate work of calling shouldConvertPaste
* and detectPasteKind separately.
*/
function analyzePaste(text, opts = {}) {
	if (!text) return {
		shouldConvert: false,
		kind: "text"
	};
	const charThreshold = opts.charThreshold ?? LARGE_TEXT_CHAR_THRESHOLD;
	const lineThreshold = opts.lineThreshold ?? LARGE_TEXT_LINE_THRESHOLD;
	const detectStructured = opts.detectStructured ?? true;
	const sizeTriggered = text.length > charThreshold;
	const lines = text.split("\n");
	const lineTriggered = lines.length > lineThreshold;
	const canDetect = detectStructured && text.length <= STRUCTURED_DETECTION_MAX;
	let kind = "text";
	if (canDetect) {
		if (isJson(text)) kind = "json";
		else if (isXmlOrHtml(text)) kind = "xml";
		else if (isCode(text, lines)) kind = "code";
		else if (isCsv(lines)) kind = "csv";
		else if (isLogOutput(text, lines)) kind = "log";
	}
	return {
		shouldConvert: sizeTriggered || lineTriggered || kind !== "text",
		kind
	};
}
/**
* Decide whether the pasted text should convert to a file attachment.
* Thin wrapper over analyzePaste — kept for the public API and consumers
* who only need the boolean.
*/
function shouldConvertPaste(text, opts = {}) {
	return analyzePaste(text, opts).shouldConvert;
}
/**
* Classify the paste kind. Returns 'text' when detection is disabled or the
* text exceeds STRUCTURED_DETECTION_MAX (parse cost guard).
*/
function detectPasteKind(text, opts = {}) {
	return analyzePaste(text, opts).kind;
}
function isJson(text) {
	const trimmed = text.trimStart();
	if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) return false;
	try {
		JSON.parse(trimmed);
		return true;
	} catch {
		return false;
	}
}
function isXmlOrHtml(text) {
	const trimmed = text.trimStart();
	if (!trimmed.startsWith("<")) return false;
	return /<\/\w+>/.test(trimmed);
}
function isCode(text, lines) {
	if (lines.length < 2) return false;
	return CODE_PATTERN.test(text);
}
function isCsv(lines) {
	const nonEmpty = lines.filter((line) => line.trim().length > 0);
	if (nonEmpty.length < 3) return false;
	for (const delimiter of [",", "	"]) {
		const columnCounts = nonEmpty.map((line) => line.split(delimiter).length);
		const firstCount = columnCounts[0];
		if (firstCount < 2) continue;
		if (!columnCounts.every((c) => c === firstCount)) continue;
		if (delimiter === "," && firstCount < 3) continue;
		return true;
	}
	return false;
}
function isLogOutput(text, lines) {
	if (lines.length < 2) return false;
	if (lines.filter((l) => TIMESTAMP_PATTERN.test(l)).length >= 2) return true;
	return STACK_TRACE_PATTERN.test(text);
}
//#endregion
export { KIND_TO_FILE, analyzePaste, detectPasteKind, mapKindToFile, shouldConvertPaste };

//# sourceMappingURL=index139.js.map