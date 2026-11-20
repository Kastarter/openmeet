import { cn } from "./index2.js";
import { createSafeContext } from "./index19.js";
import { AIInput } from "./index140.js";
import { AIMessage } from "./index144.js";
import { AIScrollAnchor, AIScrollButton, useScrollToBottom } from "./index145.js";
import { Minimize2 } from "lucide-react";
import * as React from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/components/organisms/ai/AIContainer/AIContainer.tsx
var topFadeMaskStyle = {
	maskImage: "linear-gradient(to bottom, transparent 0%, black 10%, black 100%)",
	WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 10%, black 100%)"
};
var [AIContainerContext, useAIContainerContext] = createSafeContext("AIContainer");
function useAutoScrollKey(autoScrollKey, triggerAutoScroll) {
	const previousAutoScrollKey = React.useRef(autoScrollKey);
	React.useEffect(() => {
		if (autoScrollKey !== void 0 && autoScrollKey !== previousAutoScrollKey.current) triggerAutoScroll();
		previousAutoScrollKey.current = autoScrollKey;
	}, [autoScrollKey, triggerAutoScroll]);
}
function hasRenderableChildren(children) {
	return React.Children.toArray(children).length > 0;
}
function AIContainerHeader({ children, className }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "ai-container-header",
		className: cn("w-full max-w-[850px] px-4 pt-4", className),
		children
	});
}
AIContainerHeader.displayName = "AIContainer.Header";
function AIContainerMessages({ children, renderMessage, messages: messagesProp, emptyContent, showScrollButton = true, autoScrollKey, showTopFade = true, className }) {
	const { containerRef, anchorRef, isAtBottom, scrollToBottom, handleUserScroll, triggerAutoScroll, messages: contextMessages } = useAIContainerContext();
	const messages = messagesProp ?? contextMessages;
	const hasMessages = messages.length > 0;
	const hasChildren = hasRenderableChildren(children);
	const shouldRenderTranscript = hasChildren || hasMessages;
	useAutoScrollKey(autoScrollKey, triggerAutoScroll);
	React.useEffect(() => {
		if (shouldRenderTranscript) scrollToBottom("instant");
	}, [scrollToBottom, shouldRenderTranscript]);
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex-1 flex flex-col gap-2 items-center w-full max-w-[850px] py-2 overflow-hidden", className),
		children: /* @__PURE__ */ jsxs("div", {
			className: "relative flex-1 w-full overflow-hidden",
			style: showTopFade ? topFadeMaskStyle : void 0,
			children: [/* @__PURE__ */ jsx("div", {
				ref: containerRef,
				className: "absolute inset-0 overflow-y-auto px-4 pb-20 pt-4 scroll-smooth focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
				role: "log",
				"aria-label": "Chat messages",
				onScroll: handleUserScroll,
				tabIndex: 0,
				children: shouldRenderTranscript ? /* @__PURE__ */ jsxs("div", {
					className: "flex flex-col gap-8 justify-end min-h-full",
					children: [hasChildren ? children : messages.map((message, index) => renderMessage ? renderMessage(message, index) : /* @__PURE__ */ jsx(AIMessage, { ...message }, message.id)), /* @__PURE__ */ jsx(AIScrollAnchor, { ref: anchorRef })]
				}) : emptyContent
			}), showScrollButton && shouldRenderTranscript && /* @__PURE__ */ jsx(AIScrollButton, {
				visible: !isAtBottom,
				onClick: () => scrollToBottom("smooth"),
				position: "bottom-center",
				variant: "ghost",
				size: "sm",
				className: "absolute z-10"
			})]
		})
	});
}
AIContainerMessages.displayName = "AIContainer.Messages";
function AIContainerFooter({ children, className }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "ai-container-footer",
		className: cn("w-full max-w-[850px] px-4", className),
		children
	});
}
AIContainerFooter.displayName = "AIContainer.Footer";
function AIContainerInput({ before, after, children, inputProps, className }) {
	const ctx = React.useContext(AIContainerContext);
	const wrappedInputProps = React.useMemo(() => {
		if (!inputProps || !ctx) return inputProps;
		const originalOnChange = inputProps.onChange;
		return {
			...inputProps,
			onChange: (value) => {
				ctx.setInputHasText(value.trim().length > 0);
				originalOnChange?.(value);
			}
		};
	}, [inputProps, ctx]);
	const handleFocusCapture = () => ctx?.setInputIsFocused(true);
	const handleBlurCapture = () => ctx?.setInputIsFocused(false);
	return /* @__PURE__ */ jsxs("div", {
		className: cn("w-full max-w-[850px] px-4 pb-4", className),
		onFocusCapture: handleFocusCapture,
		onBlurCapture: handleBlurCapture,
		children: [
			before,
			children ?? /* @__PURE__ */ jsx(AIInput, { ...wrappedInputProps }),
			after
		]
	});
}
AIContainerInput.displayName = "AIContainer.Input";
function AIContainer({ children, messages = [], inputProps, showMinimize = false, onMinimize, emptyContent, showScrollButton = true, scrollThreshold = 100, autoScrollOnNewMessage = true, autoScrollKey, showTopFade = true, className, messageAreaClassName }) {
	const hasMessages = messages.length > 0;
	const prevMessagesLength = React.useRef(messages.length);
	const isCompoundMode = hasRenderableChildren(children);
	const [inputHasText, setInputHasText] = React.useState(false);
	const [inputIsFocused, setInputIsFocused] = React.useState(false);
	const { containerRef, anchorRef, isAtBottom, scrollToBottom, handleUserScroll, triggerAutoScroll } = useScrollToBottom({
		threshold: scrollThreshold,
		autoScroll: autoScrollOnNewMessage
	});
	React.useEffect(() => {
		if (messages.length > prevMessagesLength.current) triggerAutoScroll();
		prevMessagesLength.current = messages.length;
	}, [messages.length, triggerAutoScroll]);
	useAutoScrollKey(autoScrollKey, triggerAutoScroll);
	React.useEffect(() => {
		if (!isCompoundMode && hasMessages) scrollToBottom("instant");
	}, [
		hasMessages,
		isCompoundMode,
		scrollToBottom
	]);
	const contextValue = React.useMemo(() => ({
		containerRef,
		anchorRef,
		isAtBottom,
		scrollToBottom,
		handleUserScroll,
		triggerAutoScroll,
		messages,
		hasMessages,
		inputHasText,
		inputIsFocused,
		setInputHasText,
		setInputIsFocused
	}), [
		containerRef,
		anchorRef,
		isAtBottom,
		scrollToBottom,
		handleUserScroll,
		triggerAutoScroll,
		messages,
		hasMessages,
		inputHasText,
		inputIsFocused
	]);
	const extractChildren = () => {
		let header = null;
		let messagesComponent = null;
		let footer = null;
		let input = null;
		React.Children.forEach(children, (child) => {
			if (!React.isValidElement(child)) return;
			switch (child.type?.displayName) {
				case "AIContainer.Header":
					header = child;
					break;
				case "AIContainer.Messages":
					messagesComponent = child;
					break;
				case "AIContainer.Footer":
					footer = child;
					break;
				case "AIContainer.Input":
					input = child;
					break;
			}
		});
		return {
			header,
			messagesComponent,
			footer,
			input
		};
	};
	const renderLegacyMode = () => /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("div", {
		className: cn("flex-1 flex flex-col gap-2 items-center w-full max-w-[850px] py-2 overflow-hidden", messageAreaClassName),
		children: /* @__PURE__ */ jsxs("div", {
			className: "relative flex-1 w-full overflow-hidden",
			style: showTopFade ? topFadeMaskStyle : void 0,
			children: [/* @__PURE__ */ jsx("div", {
				ref: containerRef,
				className: "absolute inset-0 overflow-y-auto px-4 pb-20 pt-4 scroll-smooth focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
				role: "log",
				"aria-label": "Chat messages",
				onScroll: handleUserScroll,
				tabIndex: 0,
				children: hasMessages ? /* @__PURE__ */ jsxs("div", {
					className: "flex flex-col gap-8 justify-end min-h-full",
					children: [messages.map((message) => /* @__PURE__ */ jsx(AIMessage, { ...message }, message.id)), /* @__PURE__ */ jsx(AIScrollAnchor, { ref: anchorRef })]
				}) : emptyContent
			}), showScrollButton && hasMessages && /* @__PURE__ */ jsx(AIScrollButton, {
				visible: !isAtBottom,
				onClick: () => scrollToBottom("smooth"),
				position: "bottom-center",
				variant: "ghost",
				size: "sm",
				className: "absolute z-10"
			})]
		})
	}), /* @__PURE__ */ jsx("div", {
		className: "w-full max-w-[850px] px-4 pb-4",
		children: /* @__PURE__ */ jsx(AIInput, { ...inputProps })
	})] });
	const renderCompoundMode = () => {
		const { header, messagesComponent, footer, input } = extractChildren();
		return /* @__PURE__ */ jsxs(Fragment, { children: [
			header,
			messagesComponent,
			footer,
			input
		] });
	};
	return /* @__PURE__ */ jsx(AIContainerContext.Provider, {
		value: contextValue,
		children: /* @__PURE__ */ jsxs("div", {
			"data-slot": "ai-container",
			className: cn("relative flex flex-col items-center w-full h-full bg-card/60 rounded-3xl overflow-hidden", className),
			children: [isCompoundMode ? renderCompoundMode() : renderLegacyMode(), showMinimize && /* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: onMinimize,
				"aria-label": "Minimize chat",
				className: "absolute bottom-6 end-6 p-1 rounded bg-transparent hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring transition-colors duration-150 ease-out",
				children: /* @__PURE__ */ jsx(Minimize2, { className: "size-4 text-foreground" })
			})]
		})
	});
}
AIContainer.displayName = "AIContainer";
var AIContainerCompound = Object.assign(AIContainer, {
	Header: AIContainerHeader,
	Messages: AIContainerMessages,
	Footer: AIContainerFooter,
	Input: AIContainerInput
});
//#endregion
export { AIContainerCompound, AIContainerContext };

//# sourceMappingURL=index146.js.map