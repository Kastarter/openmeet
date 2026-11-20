import { cn } from "./index2.js";
import { tryAsciiToSvg } from "./index130.js";
import { cva } from "class-variance-authority";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/components/organisms/ai/AIAsciiDiagram/AIAsciiDiagram.tsx
var asciiDiagramVariants = cva("relative overflow-hidden rounded-xl border border-border bg-muted", {
	variants: { scaleMode: {
		fit: "w-full [&_svg]:w-full [&_svg]:h-auto",
		scroll: "overflow-x-auto",
		responsive: "w-full [&_svg]:w-full [&_svg]:h-auto [&_svg]:max-h-[500px]"
	} },
	defaultVariants: { scaleMode: "responsive" }
});
var captionVariants = cva("text-xs text-muted-foreground text-center py-2 border-t border-border");
function svgToDataUri(svg) {
	return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
/**
* AIAsciiDiagram renders ASCII box-drawing art as scalable SVG graphics.
*
* Features:
* - Converts box-drawing characters to SVG paths
* - Preserves text labels within diagrams
* - Falls back to styled monospace if conversion fails
* - Supports light/dark themes via CSS custom properties
*
* Security note: SVG content is generated internally from parsed ASCII,
* with text properly escaped, then rendered as an isolated image instead
* of being inserted into the page DOM.
*/
var AIAsciiDiagram = React.forwardRef(({ content, mode = "svg", scaleMode, caption, className, ariaLabel }, ref) => {
	const [svgContent, setSvgContent] = React.useState(null);
	const [renderMode, setRenderMode] = React.useState(mode);
	React.useEffect(() => {
		if (mode === "monospace") {
			setRenderMode("monospace");
			return;
		}
		const svg = tryAsciiToSvg(content, {
			strokeColor: "var(--border)",
			textColor: "var(--foreground)",
			backgroundColor: "transparent"
		});
		if (svg) {
			setSvgContent(svg);
			setRenderMode("svg");
		} else setRenderMode("monospace");
	}, [content, mode]);
	const accessibleLabel = ariaLabel || `ASCII diagram with ${content.split("\n").length} lines`;
	const svgDataUri = svgContent ? svgToDataUri(svgContent) : null;
	return /* @__PURE__ */ jsxs("div", {
		ref,
		"data-slot": "ai-ascii-diagram",
		className: cn(asciiDiagramVariants({ scaleMode }), className),
		role: "img",
		"aria-label": accessibleLabel,
		children: [renderMode === "svg" && svgDataUri ? /* @__PURE__ */ jsx("div", {
			className: "p-4 text-foreground",
			children: /* @__PURE__ */ jsx("img", {
				src: svgDataUri,
				alt: "",
				className: "block max-w-full h-auto",
				draggable: false,
				"aria-hidden": "true"
			})
		}) : /* @__PURE__ */ jsx("section", {
			className: "overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
			"aria-label": "ASCII diagram content",
			tabIndex: 0,
			children: /* @__PURE__ */ jsx("pre", {
				className: "p-4 font-mono text-sm text-foreground whitespace-pre leading-relaxed m-0",
				children: content
			})
		}), caption && /* @__PURE__ */ jsx("div", {
			className: captionVariants(),
			children: caption
		})]
	});
});
AIAsciiDiagram.displayName = "AIAsciiDiagram";
//#endregion
export { asciiDiagramVariants, AIAsciiDiagram as default };

//# sourceMappingURL=index131.js.map