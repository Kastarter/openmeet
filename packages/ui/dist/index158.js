import { cn } from "./index2.js";
import * as React from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { AnimatePresence, motion } from "motion/react";
//#region src/components/organisms/ai/AIResponseStream/AIResponseStream.tsx
function createInitialStreamState(source) {
	return {
		source,
		displayedText: "",
		isStreaming: false,
		isComplete: false
	};
}
function useTextStream({ textStream, speed = 50, onComplete }) {
	const [streamState, setStreamState] = React.useState(() => createInitialStreamState(textStream));
	const indexRef = React.useRef(0);
	const fullTextRef = React.useRef("");
	const onCompleteRef = React.useRef(onComplete);
	const currentStreamState = streamState.source === textStream ? streamState : {
		source: textStream,
		displayedText: "",
		isStreaming: typeof textStream === "string" ? textStream.length > 0 : true,
		isComplete: false
	};
	React.useEffect(() => {
		onCompleteRef.current = onComplete;
	}, [onComplete]);
	const delay = React.useMemo(() => {
		const minDelay = 5;
		const maxDelay = 100;
		return maxDelay - (speed - 1) / 99 * (maxDelay - minDelay);
	}, [speed]);
	const reset = React.useCallback(() => {
		setStreamState({
			source: textStream,
			displayedText: "",
			isStreaming: false,
			isComplete: false
		});
		indexRef.current = 0;
		fullTextRef.current = "";
	}, [textStream]);
	React.useEffect(() => {
		const source = textStream;
		if (typeof source === "string") {
			fullTextRef.current = source;
			indexRef.current = 0;
			setStreamState({
				source,
				displayedText: "",
				isStreaming: source.length > 0,
				isComplete: source.length === 0
			});
			if (source.length === 0) {
				onCompleteRef.current?.();
				return;
			}
			const charactersPerTick = Math.max(1, Math.ceil(source.length / 500));
			const interval = setInterval(() => {
				if (indexRef.current < fullTextRef.current.length) {
					const nextIndex = Math.min(indexRef.current + charactersPerTick, fullTextRef.current.length);
					const nextChunk = fullTextRef.current.slice(indexRef.current, nextIndex);
					setStreamState((current) => current.source === source ? {
						...current,
						displayedText: current.displayedText + nextChunk
					} : current);
					indexRef.current = nextIndex;
					if (nextIndex >= fullTextRef.current.length) {
						clearInterval(interval);
						setStreamState((current) => current.source === source ? {
							...current,
							isStreaming: false,
							isComplete: true
						} : current);
						onCompleteRef.current?.();
					}
				} else {
					clearInterval(interval);
					setStreamState((current) => current.source === source ? {
						...current,
						isStreaming: false,
						isComplete: true
					} : current);
					onCompleteRef.current?.();
				}
			}, delay);
			return () => clearInterval(interval);
		}
		let cancelled = false;
		fullTextRef.current = "";
		indexRef.current = 0;
		setStreamState({
			source,
			displayedText: "",
			isStreaming: true,
			isComplete: false
		});
		(async () => {
			try {
				for await (const chunk of source) {
					if (cancelled) break;
					fullTextRef.current += chunk;
					setStreamState((current) => current.source === source ? {
						...current,
						displayedText: fullTextRef.current
					} : current);
				}
				if (!cancelled) {
					setStreamState((current) => current.source === source ? {
						...current,
						isStreaming: false,
						isComplete: true
					} : current);
					onCompleteRef.current?.();
				}
			} catch (error) {
				console.error("Stream error:", error);
				setStreamState((current) => current.source === source ? {
					...current,
					isStreaming: false
				} : current);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [textStream, delay]);
	return {
		displayedText: currentStreamState.displayedText,
		isStreaming: currentStreamState.isStreaming,
		isComplete: currentStreamState.isComplete,
		reset
	};
}
function TypewriterText({ text, className }) {
	return /* @__PURE__ */ jsxs("span", {
		className,
		children: [text, /* @__PURE__ */ jsx(motion.span, {
			className: "inline-block w-0.5 h-[1em] bg-muted ms-0.5 align-text-bottom motion-reduce:animate-none motion-reduce:opacity-100",
			animate: { opacity: [1, 0] },
			transition: {
				duration: .5,
				repeat: Number.POSITIVE_INFINITY
			},
			"aria-hidden": "true"
		})]
	});
}
TypewriterText.displayName = "TypewriterText";
function FadeText({ text, className }) {
	return /* @__PURE__ */ jsx("span", {
		className,
		children: /* @__PURE__ */ jsx(AnimatePresence, {
			mode: "popLayout",
			children: text.split(" ").map((word, index) => /* @__PURE__ */ jsx(motion.span, {
				initial: {
					opacity: 0,
					y: 5
				},
				animate: {
					opacity: 1,
					y: 0
				},
				transition: {
					duration: .2,
					delay: index * .05
				},
				className: "inline-block me-1 motion-reduce:!opacity-100 motion-reduce:!transform-none",
				children: word
			}, `${index}-${word}`))
		})
	});
}
FadeText.displayName = "FadeText";
function AIResponseStream({ textStream, mode = "typewriter", speed = 50, onComplete, showCursor = true, className }) {
	const { displayedText, isStreaming, isComplete } = useTextStream({
		textStream,
		speed,
		onComplete
	});
	const showTypingCursor = showCursor && isStreaming && mode === "typewriter";
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "ai-response-stream",
		role: "status",
		"aria-live": "polite",
		"aria-busy": isStreaming,
		className: cn("text-base text-foreground", className),
		children: [mode === "typewriter" ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("span", { children: displayedText }), showTypingCursor && /* @__PURE__ */ jsx(motion.span, {
			className: "inline-block w-0.5 h-[1em] bg-muted-foreground ms-0.5 align-text-bottom motion-reduce:animate-none motion-reduce:opacity-100",
			animate: { opacity: [1, 0] },
			transition: {
				duration: .5,
				repeat: Number.POSITIVE_INFINITY
			},
			"aria-hidden": "true"
		})] }) : /* @__PURE__ */ jsx(FadeText, { text: displayedText }), isComplete && !isStreaming && /* @__PURE__ */ jsx("span", {
			className: "sr-only",
			children: "Streaming complete"
		})]
	});
}
AIResponseStream.displayName = "AIResponseStream";
//#endregion
export { AIResponseStream, FadeText, TypewriterText, useTextStream };

//# sourceMappingURL=index158.js.map