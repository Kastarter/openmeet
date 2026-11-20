import { assertNever } from "./index2.js";
//#region src/lib/ai-interaction-format.ts
var UNEXPECTED_COMPONENT_TYPE_MESSAGE = "Unexpected AI interaction component type";
/**
* Normalize value to array
*/
function normalizeToArray(value) {
	if (Array.isArray(value)) return value.map(String);
	if (value === null || value === void 0) return [];
	return [String(value)];
}
/**
* Apply label mappings to values
*/
function applyLabels(values, labels) {
	if (!labels) return values;
	return values.map((v) => labels[v] || v);
}
/**
* Format timestamp for display
*/
function formatTimestamp(timestamp) {
	return new Date(timestamp).toISOString();
}
function formatSelectNatural(event, options) {
	const values = normalizeToArray(event.value);
	if (values.length === 0) return "I cleared my selection";
	return `I selected: ${applyLabels(values, options?.labels).join(", ")}`;
}
function formatFormNatural(event) {
	const data = event.value;
	if (!data || Object.keys(data).length === 0) return `I submitted the ${event.componentId} form with no data`;
	const fields = Object.entries(data).map(([key, value]) => `\u2022 ${key}: ${value}`).join("\n");
	return `I submitted the ${event.componentId} form:\n${fields}`;
}
function formatTableNatural(event) {
	const rows = event.value?.selectedRows || [];
	if (rows.length === 0) return `I cleared row selection from ${event.componentId}`;
	return `I selected rows ${rows.join(", ")} from ${event.componentId}`;
}
function formatChartNatural(event) {
	const data = event.value;
	if (!data?.label) return `I clicked on ${event.componentId}`;
	return `I clicked on ${data.label} (value: ${data.value}) in ${event.componentId}`;
}
function formatComponentNatural(event) {
	if (event.action === "submit" || event.action === "start") return `I answered ${event.componentId}: ${JSON.stringify(event.value)}`;
	return `I ${event.action} ${event.componentId}: ${JSON.stringify(event.value)}`;
}
function formatNatural(event, options) {
	let result;
	switch (event.componentType) {
		case "select":
			result = formatSelectNatural(event, options);
			break;
		case "form":
			result = formatFormNatural(event);
			break;
		case "table":
			result = formatTableNatural(event);
			break;
		case "chart":
			result = formatChartNatural(event);
			break;
		case "component":
			result = formatComponentNatural(event);
			break;
		default: return assertNever(event.componentType, UNEXPECTED_COMPONENT_TYPE_MESSAGE);
	}
	if (options?.includeTimestamp) result = `[${formatTimestamp(event.timestamp)}] ${result}`;
	return result;
}
function formatSelectStructured(event, options) {
	const result = {
		type: "user_interaction",
		component: "select",
		id: event.componentId,
		action: event.action,
		selection: normalizeToArray(event.value)
	};
	if (options?.includeTimestamp) result.timestamp = event.timestamp;
	return result;
}
function formatFormStructured(event, options) {
	const result = {
		type: "user_interaction",
		component: "form",
		id: event.componentId,
		action: event.action,
		data: event.value || {}
	};
	if (options?.includeTimestamp) result.timestamp = event.timestamp;
	return result;
}
function formatTableStructured(event, options) {
	const data = event.value;
	const result = {
		type: "user_interaction",
		component: "table",
		id: event.componentId,
		action: event.action,
		selectedRows: data?.selectedRows || []
	};
	if (options?.includeTimestamp) result.timestamp = event.timestamp;
	return result;
}
function formatChartStructured(event, options) {
	const data = event.value;
	const result = {
		type: "user_interaction",
		component: "chart",
		id: event.componentId,
		action: event.action,
		dataPoint: data
	};
	if (options?.includeTimestamp) result.timestamp = event.timestamp;
	return result;
}
function formatComponentStructured(event, options) {
	const result = {
		type: "user_interaction",
		component: "component",
		id: event.componentId,
		action: event.action,
		value: event.value
	};
	if (options?.includeTimestamp) result.timestamp = event.timestamp;
	return result;
}
function formatStructured(event, options) {
	switch (event.componentType) {
		case "select": return formatSelectStructured(event, options);
		case "form": return formatFormStructured(event, options);
		case "table": return formatTableStructured(event, options);
		case "chart": return formatChartStructured(event, options);
		case "component": return formatComponentStructured(event, options);
		default: return assertNever(event.componentType, UNEXPECTED_COMPONENT_TYPE_MESSAGE);
	}
}
function formatSelectMarkdown(event, options) {
	const values = normalizeToArray(event.value);
	if (values.length === 0) return `**Selection (${event.componentId}):** _cleared_`;
	const formatted = applyLabels(values, options?.labels).map((v) => `\`${v}\``).join(", ");
	return `**Selection (${event.componentId}):** ${formatted}`;
}
function formatFormMarkdown(event) {
	const data = event.value;
	if (!data || Object.keys(data).length === 0) return `**Form Submission (${event.componentId}):** _empty_`;
	const fields = Object.entries(data).map(([key, value]) => `- **${key}:** ${value}`).join("\n");
	return `**Form Submission (${event.componentId}):**\n${fields}`;
}
function formatTableMarkdown(event) {
	const rows = event.value?.selectedRows || [];
	if (rows.length === 0) return `**Table Selection (${event.componentId}):** _none_`;
	const formatted = rows.map((r) => `\`${r}\``).join(", ");
	return `**Table Selection (${event.componentId}):** rows ${formatted}`;
}
function formatChartMarkdown(event) {
	const data = event.value;
	if (!data?.label) return `**Chart Click (${event.componentId}):** _no data_`;
	return `**Chart Click (${event.componentId}):** ${data.label} (value: \`${data.value}\`)`;
}
function formatComponentMarkdown(event) {
	return `**Component Interaction (${event.componentId}):** ${event.action} \`${JSON.stringify(event.value)}\``;
}
function formatMarkdown(event, options) {
	let result;
	switch (event.componentType) {
		case "select":
			result = formatSelectMarkdown(event, options);
			break;
		case "form":
			result = formatFormMarkdown(event);
			break;
		case "table":
			result = formatTableMarkdown(event);
			break;
		case "chart":
			result = formatChartMarkdown(event);
			break;
		case "component":
			result = formatComponentMarkdown(event);
			break;
		default: return assertNever(event.componentType, UNEXPECTED_COMPONENT_TYPE_MESSAGE);
	}
	if (options?.includeTimestamp) result = `${result} _at ${formatTimestamp(event.timestamp)}_`;
	return result;
}
/**
* Format an AI interaction event for sending to an LLM.
*
* Supports three format modes:
* - 'natural': Human-readable text (default)
* - 'structured': JSON object structure
* - 'markdown': Markdown formatted text
*
* @param event - The interaction event to format
* @param options - Formatting options
* @returns Formatted string or object depending on format mode
*
* @example
* ```ts
* // Natural format (default)
* formatInteractionForLLM(event)
* // => "I selected: Fast delivery, Premium quality"
*
* // Structured format
* formatInteractionForLLM(event, { format: 'structured' })
* // => { type: 'user_interaction', component: 'select', ... }
*
* // Markdown format
* formatInteractionForLLM(event, { format: 'markdown' })
* // => "**Selection (preferences):** `fast`, `quality`"
* ```
*/
function formatInteractionForLLM(event, options) {
	const format = options?.format || "natural";
	switch (format) {
		case "structured": return formatStructured(event, options);
		case "markdown": return formatMarkdown(event, options);
		case "natural": return formatNatural(event, options);
		default: return assertNever(format, "Unexpected AI interaction format");
	}
}
//#endregion
export { formatInteractionForLLM };

//# sourceMappingURL=index219.js.map