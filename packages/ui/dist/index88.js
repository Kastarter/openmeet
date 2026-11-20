import * as React from "react";
import { jsx } from "react/jsx-runtime";
import { generate, tokenize } from "sugar-high";
//#region src/lib/syntax-highlight-react.tsx
var SAFE_CLASS_NAME_PATTERN = /^[a-zA-Z0-9:_\-\s]+$/;
var SAFE_SUGAR_HIGH_COLOR_PATTERN = /^var\(--sh-[a-z-]+\)$/;
function hashString(value) {
	let hash = 0;
	for (let index = 0; index < value.length; index++) hash = hash * 31 + value.charCodeAt(index) | 0;
	return Math.abs(hash).toString(36);
}
function decodeHtmlEntities(value) {
	return value.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|#39);/gi, (entity, code) => {
		switch (code.toLowerCase()) {
			case "amp": return "&";
			case "lt": return "<";
			case "gt": return ">";
			case "quot": return "\"";
			case "apos":
			case "#39": return "'";
			default:
				if (code.startsWith("#x")) return String.fromCodePoint(Number.parseInt(code.slice(2), 16));
				if (code.startsWith("#")) return String.fromCodePoint(Number.parseInt(code.slice(1), 10));
				return entity;
		}
	});
}
function normalizeClassName(value) {
	const className = Array.isArray(value) ? value.join(" ") : value;
	if (typeof className !== "string" || className.length === 0) return;
	return SAFE_CLASS_NAME_PATTERN.test(className) ? className : void 0;
}
function normalizeStyle(value) {
	if (!value || typeof value !== "object" || Array.isArray(value)) return;
	const color = value.color;
	if (typeof color !== "string" || !SAFE_SUGAR_HIGH_COLOR_PATTERN.test(color)) return;
	return { color };
}
function textContent(node) {
	if (node.type === "text") return node.value;
	return node.children.map(textContent).join("");
}
function getNodeKey(node, seen) {
	const base = node.type === "text" ? `text-${hashString(node.value)}` : `span-${node.className ?? "plain"}-${hashString(textContent(node))}`;
	const occurrence = seen.get(base) ?? 0;
	seen.set(base, occurrence + 1);
	return `${base}-${occurrence}`;
}
function HighlightNodes({ nodes }) {
	const seen = /* @__PURE__ */ new Map();
	return nodes.map((node) => {
		const key = getNodeKey(node, seen);
		if (node.type === "text") return /* @__PURE__ */ jsx(React.Fragment, { children: node.value }, key);
		return /* @__PURE__ */ jsx("span", {
			className: node.className,
			style: node.style,
			children: /* @__PURE__ */ jsx(HighlightNodes, { nodes: node.children })
		}, key);
	});
}
function renderNodes(nodes) {
	return /* @__PURE__ */ jsx(HighlightNodes, { nodes });
}
function toSafeHighlightNode(node) {
	if (node.type === "text") return {
		type: "text",
		value: node.value
	};
	if (node.tagName !== "span") return null;
	return {
		type: "span",
		className: normalizeClassName(node.properties?.className),
		style: normalizeStyle(node.properties?.style),
		children: node.children.map((child) => toSafeHighlightNode(child)).filter((child) => child !== null)
	};
}
function parseStyleAttribute(value) {
	const declarations = [];
	for (const declaration of value.split(";")) {
		const trimmedDeclaration = declaration.trim();
		if (trimmedDeclaration) declarations.push(trimmedDeclaration);
	}
	if (declarations.length !== 1) return;
	const [property, rawColor] = declarations[0].split(":").map((part) => part.trim());
	if (property !== "color" || !rawColor || !SAFE_SUGAR_HIGH_COLOR_PATTERN.test(rawColor)) return;
	return { color: rawColor };
}
function parseSpanAttributes(tag) {
	const classNameMatch = tag.match(/\sclass=(["'])(.*?)\1/i);
	const styleMatch = tag.match(/\sstyle=(["'])(.*?)\1/i);
	if (tag.match(/\s(?!class=|style=)[a-zA-Z][a-zA-Z0-9:-]*=/)) return null;
	const className = classNameMatch ? normalizeClassName(decodeHtmlEntities(classNameMatch[2])) : void 0;
	const style = styleMatch ? parseStyleAttribute(decodeHtmlEntities(styleMatch[2])) : void 0;
	if (classNameMatch && !className || styleMatch && !style) return null;
	return {
		className,
		style
	};
}
function parseHighlightedSpanMarkup(markup) {
	const root = {
		type: "span",
		children: []
	};
	const stack = [root];
	const tagPattern = /<\/?span(?:\s+[^>]*)?>/gi;
	let cursor = 0;
	let match;
	match = tagPattern.exec(markup);
	while (match !== null) {
		const textBeforeTag = markup.slice(cursor, match.index);
		if (textBeforeTag) stack.at(-1)?.children.push({
			type: "text",
			value: decodeHtmlEntities(textBeforeTag)
		});
		const tag = match[0];
		if (tag.startsWith("</")) {
			if (stack.length === 1) return null;
			stack.pop();
		} else {
			const attributes = parseSpanAttributes(tag);
			if (!attributes) return null;
			const node = {
				type: "span",
				...attributes,
				children: []
			};
			stack.at(-1)?.children.push(node);
			stack.push(node);
		}
		cursor = match.index + tag.length;
		match = tagPattern.exec(markup);
	}
	const remainingText = markup.slice(cursor);
	if (remainingText) stack.at(-1)?.children.push({
		type: "text",
		value: decodeHtmlEntities(remainingText)
	});
	return stack.length === 1 ? root.children : null;
}
function renderHighlightedCode(code) {
	return renderNodes(generate(tokenize(code)).map((line) => toSafeHighlightNode(line)).filter((line) => line !== null));
}
function renderHighlightedMarkup(markup) {
	const parsedNodes = parseHighlightedSpanMarkup(markup);
	return parsedNodes ? renderNodes(parsedNodes) : markup;
}
//#endregion
export { renderHighlightedCode, renderHighlightedMarkup };

//# sourceMappingURL=index88.js.map