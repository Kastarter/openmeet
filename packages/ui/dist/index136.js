import { cn } from "./index2.js";
import { Button } from "./index6.js";
import { SUGAR_HIGH_STYLE } from "./index87.js";
import { renderHighlightedCode, renderHighlightedMarkup } from "./index88.js";
import { cva } from "class-variance-authority";
import { Check, Copy } from "lucide-react";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/components/organisms/ai/AICodeBlock/AICodeBlock.tsx
var codeBlockVariants = cva("relative overflow-hidden rounded-xl border border-border bg-muted", {
	variants: { size: {
		sm: "text-xs",
		md: "text-sm",
		lg: "text-base"
	} },
	defaultVariants: { size: "md" }
});
function copyFeedbackReducer(state, copied) {
	return copied ? {
		copied: true,
		resetKey: state.resetKey + 1
	} : {
		...state,
		copied: false
	};
}
function AICodeBlockHeader({ language, fileName, showCopyButton = true, onCopy, copied = false, className, actions }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "ai-code-block-header",
		className: cn("flex items-center justify-between px-4 py-2 border-b border-border bg-accent", className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-2",
			children: [fileName && /* @__PURE__ */ jsx("span", {
				className: "text-sm font-medium text-secondary-foreground",
				children: fileName
			}), language && !fileName && /* @__PURE__ */ jsx("span", {
				className: "text-xs font-medium text-text-quaternary uppercase",
				children: language
			})]
		}), /* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-2",
			children: [actions, showCopyButton && /* @__PURE__ */ jsxs(Button, {
				appearance: "ghost",
				variant: "secondary",
				size: "sm",
				onClick: onCopy,
				"aria-label": copied ? "Copied to clipboard" : "Copy code to clipboard",
				className: "h-7 px-2 text-text-quaternary hover:text-secondary-foreground transition-colors duration-150 ease-out",
				children: [copied ? /* @__PURE__ */ jsx(Check, { className: "size-4 text-success delight-bounce-in motion-reduce:animate-none" }) : /* @__PURE__ */ jsx(Copy, { className: "size-4" }), /* @__PURE__ */ jsx("span", {
					className: "ms-1.5 text-xs",
					children: copied ? "Copied!" : "Copy"
				})]
			})]
		})]
	});
}
AICodeBlockHeader.displayName = "AICodeBlockHeader";
function AICodeBlockContentBody({ children, showLineNumbers, startLineNumber }) {
	if (showLineNumbers && typeof children === "string") return /* @__PURE__ */ jsxs("div", {
		className: "flex",
		children: [/* @__PURE__ */ jsx("div", {
			className: "flex flex-col items-end pe-4 select-none border-e border-border me-4",
			children: children.split("\n").map((_, index) => /* @__PURE__ */ jsx("span", {
				className: "text-muted-foreground leading-relaxed",
				children: startLineNumber + index
			}, index))
		}), /* @__PURE__ */ jsx("section", {
			className: "flex-1 overflow-x-auto [overflow-wrap:normal] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
			"aria-label": "Code content",
			tabIndex: 0,
			children: /* @__PURE__ */ jsx("pre", {
				className: "m-0 [overflow-wrap:normal]",
				children: /* @__PURE__ */ jsx("code", { children })
			})
		})]
	});
	return /* @__PURE__ */ jsx("section", {
		className: "overflow-x-auto [overflow-wrap:normal] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
		"aria-label": "Code content",
		tabIndex: 0,
		children: /* @__PURE__ */ jsx("pre", {
			className: "m-0 [overflow-wrap:normal]",
			children: /* @__PURE__ */ jsx("code", { children })
		})
	});
}
function AICodeBlockContent({ children, showLineNumbers = false, startLineNumber = 1, className }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "ai-code-block-content",
		className: cn("p-4 text-sm font-mono leading-relaxed", className),
		children: /* @__PURE__ */ jsx(AICodeBlockContentBody, {
			showLineNumbers,
			startLineNumber,
			children
		})
	});
}
AICodeBlockContent.displayName = "AICodeBlockContent";
function AICodeBlock({ code, language = "plaintext", fileName, showHeader = true, showCopyButton = true, showLineNumbers = false, startLineNumber = 1, highlightedCode, size, className, headerActions }) {
	const highlightedContent = React.useMemo(() => highlightedCode ? renderHighlightedMarkup(highlightedCode) : renderHighlightedCode(code), [code, highlightedCode]);
	const [copyFeedback, setCopyFeedback] = React.useReducer(copyFeedbackReducer, {
		copied: false,
		resetKey: 0
	});
	const { copied } = copyFeedback;
	const rootRef = React.useRef(null);
	React.useEffect(() => {
		if (!copyFeedback.copied) return;
		const copyResetTimer = setTimeout(() => {
			setCopyFeedback(false);
		}, 2e3);
		return () => {
			clearTimeout(copyResetTimer);
		};
	}, [copyFeedback]);
	const handleCopy = React.useCallback(async () => {
		try {
			const win = rootRef.current?.ownerDocument.defaultView;
			if (!win) return;
			await win.navigator.clipboard.writeText(code);
			setCopyFeedback(true);
		} catch (err) {
			console.error("Failed to copy code:", err);
		}
	}, [code]);
	return /* @__PURE__ */ jsxs("div", {
		ref: rootRef,
		"data-slot": "ai-code-block",
		className: cn(codeBlockVariants({ size }), className),
		style: SUGAR_HIGH_STYLE,
		children: [showHeader && /* @__PURE__ */ jsx(AICodeBlockHeader, {
			language,
			fileName,
			showCopyButton,
			onCopy: handleCopy,
			copied,
			actions: headerActions
		}), /* @__PURE__ */ jsx("section", {
			className: cn("p-4 overflow-x-auto font-mono leading-relaxed [overflow-wrap:normal] !bg-transparent !m-0 !border-0 !rounded-none", "[&_.sh__line]:block [&_.sh__line]:leading-relaxed", showLineNumbers && ["[&_.sh__line]:[counter-increment:sh-line]", "[&_.sh__line]:before:[content:counter(sh-line)] [&_.sh__line]:before:inline-block [&_.sh__line]:before:w-8 [&_.sh__line]:before:me-4 [&_.sh__line]:before:text-end [&_.sh__line]:before:text-muted-foreground [&_.sh__line]:before:select-none"]),
			style: showLineNumbers ? { counterReset: `sh-line ${startLineNumber - 1}` } : void 0,
			"aria-label": "Code content",
			tabIndex: 0,
			children: /* @__PURE__ */ jsx("pre", {
				className: "!m-0 !bg-transparent [overflow-wrap:normal]",
				children: highlightedContent
			})
		})]
	});
}
AICodeBlock.displayName = "AICodeBlock";
//#endregion
export { AICodeBlock, AICodeBlockContent, AICodeBlockHeader, codeBlockVariants };

//# sourceMappingURL=index136.js.map