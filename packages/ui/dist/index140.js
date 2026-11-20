/* Modified by OpenMeet contributors, 2026: rebrand. See packages/ui/NOTICE. */
import { cn } from "./index2.js";
import { Button } from "./index6.js";
import { createSafeContext } from "./index19.js";
import { matchesAcceptToken, toFileList, useDropZone } from "./index106.js";
import { FileUploadItem } from "./index107.js";
import { analyzePaste, mapKindToFile } from "./index139.js";
import { cva } from "class-variance-authority";
import { ArrowDown, ArrowUp, X } from "lucide-react";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/components/organisms/ai/AIInput/AIInput.tsx
var textareaClasses = "flex-1 h-[40px] resize-none overflow-y-auto bg-transparent text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed disabled:text-muted-foreground";
var compactTextareaClasses = "flex-1 h-[32px] resize-none overflow-y-auto bg-transparent text-base leading-6 text-foreground placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed disabled:text-muted-foreground";
var inputVariants = cva("flex items-center w-full transition-[color,background-color,border-color,box-shadow,opacity]", {
	variants: {
		state: {
			default: "",
			focused: "",
			withText: "",
			disabled: "cursor-not-allowed",
			attachments: "",
			dragover: ""
		},
		variant: {
			default: "flex-col gap-2 py-4 px-4 rounded-[inherit]",
			compact: "flex-row gap-2 py-4 px-4 rounded-[inherit]",
			inline: "flex-row gap-2 px-4 py-4 rounded-[inherit]"
		}
	},
	defaultVariants: {
		state: "default",
		variant: "default"
	}
});
function getAIInputShellClassName({ state, variant, className }) {
	return cn("relative w-full overflow-hidden border bg-background shadow-[var(--shadow-ai-input)] transition-[color,background-color,border-color,box-shadow,opacity] duration-150 ease-out", variant === "default" ? "rounded-3xl max-w-[850px]" : "rounded-2xl", state === "disabled" ? "border-border bg-muted" : state === "focused" || state === "withText" || state === "attachments" || state === "dragover" ? "border-primary" : "border-ring/50 hover:border-primary", state === "focused" || state === "withText" || state === "dragover" ? "border-2" : "border-[1.25px]", className);
}
function DropOverlay({ isDefault, dropText }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "ai-input-drop-overlay",
		role: "status",
		"aria-live": "polite",
		className: cn("delight-drop-enter absolute inset-1.5 border-2 border-dashed border-primary/50 dark:border-primary/60 pointer-events-none flex flex-col items-center justify-center gap-1.5 z-10", isDefault ? "rounded-[calc(1.5rem-8px)]" : "rounded-[calc(1rem-8px)]"),
		children: [/* @__PURE__ */ jsx(ArrowDown, { className: "size-4 text-primary/70 delight-drop-icon" }), /* @__PURE__ */ jsx("span", {
			className: "text-sm text-muted-foreground font-medium",
			children: dropText
		})]
	});
}
DropOverlay.displayName = "AIInput.DropOverlay";
function usePasteAsFile(opts) {
	const counterRef = React.useRef(0);
	const warnedRef = React.useRef(false);
	const optsRef = React.useRef(opts);
	React.useEffect(() => {
		optsRef.current = opts;
	});
	const onPaste = React.useCallback((e) => {
		const { pasteAsFile, onFilesSelected, accept, disabled, value, setValue } = optsRef.current;
		if (!pasteAsFile || disabled) return;
		const text = e.clipboardData.getData("text/plain");
		if (!text) return;
		const config = pasteAsFile === true ? {} : pasteAsFile;
		const { shouldConvert, kind } = analyzePaste(text, {
			charThreshold: config.threshold,
			lineThreshold: config.lineThreshold,
			detectStructured: config.detectStructured
		});
		if (!shouldConvert) return;
		if (!onFilesSelected) {
			if (process.env.NODE_ENV !== "production" && !warnedRef.current) {
				console.warn("[AIInput] pasteAsFile is set but onFilesSelected is missing. Paste-to-file is a no-op.");
				warnedRef.current = true;
			}
			return;
		}
		const { ext, mime } = mapKindToFile(kind);
		const nProspective = counterRef.current + 1;
		const filename = `Pasted-${nProspective}.${ext}`;
		if (accept && !accept.split(",").some((token) => matchesAcceptToken({
			name: filename,
			type: mime
		}, token))) return;
		let fileList;
		try {
			fileList = toFileList([new File([text], filename, { type: mime })]);
		} catch {
			if (process.env.NODE_ENV !== "production") console.warn("[AIInput] DataTransfer unavailable; falling back to native paste.");
			return;
		}
		e.preventDefault();
		counterRef.current = nProspective;
		onFilesSelected(fileList);
		if (config.prefillTemplate) {
			const tpl = config.prefillTemplate(filename, kind);
			if (tpl?.trim()) setValue(value ? `${value} ${tpl}` : tpl);
		}
		config.onConverted?.(filename, kind);
	}, []);
	if (opts.variant === "inline" || !opts.pasteAsFile) return { onPaste: void 0 };
	return { onPaste };
}
var [AIInputContext, useAIInputContext] = createSafeContext("AIInput");
function ActionButton({ icon: Icon, onClick, disabled, tooltip, className, ...props }) {
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		"data-slot": "action-button",
		onClick,
		disabled,
		title: tooltip,
		"aria-label": tooltip,
		className: cn("p-2 rounded-full hover:bg-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed", className),
		...props,
		children: /* @__PURE__ */ jsx(Icon, { className: "size-4 text-secondary-foreground" })
	});
}
ActionButton.displayName = "AIInput.ActionButton";
function SubmitButton({ icon: Icon = ArrowUp, className, onClick, disabled, ...props }) {
	return /* @__PURE__ */ jsx(Button, {
		type: "button",
		"data-slot": "submit-button",
		size: "icon-sm",
		onClick,
		disabled,
		"aria-label": "Send message",
		className: cn("rounded-full bg-primary hover:bg-primary/90 text-primary-foreground disabled:bg-accent disabled:text-muted-foreground transition-colors duration-150 ease-out", className),
		...props,
		children: /* @__PURE__ */ jsx(Icon, { className: "size-4" })
	});
}
SubmitButton.displayName = "AIInput.SubmitButton";
/**
* @deprecated Use `ActionButton` instead. CompactActionButton will be removed in a future major version.
*/
function CompactActionButton({ icon: Icon, className, onClick, disabled, ...props }) {
	return /* @__PURE__ */ jsx(Button, {
		type: "button",
		"data-slot": "compact-action-button",
		onClick,
		disabled,
		appearance: "outline",
		variant: "secondary",
		size: "icon",
		className: cn("rounded-full border-border text-foreground hover:bg-muted", className),
		...props,
		children: /* @__PURE__ */ jsx(Icon, { className: "size-5" })
	});
}
CompactActionButton.displayName = "AIInput.CompactActionButton";
function RemoveAllButton({ onClick }) {
	return /* @__PURE__ */ jsxs("button", {
		type: "button",
		onClick,
		"aria-label": "Remove all attached files",
		className: "flex items-center gap-1.5 h-5 px-2 py-1 rounded-full bg-accent border border-border text-xs font-medium text-foreground hover:bg-accent/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring transition-colors",
		children: [/* @__PURE__ */ jsx(X, { className: "size-4" }), "Remove all"]
	});
}
RemoveAllButton.displayName = "AIInput.RemoveAllButton";
function AIInputSubmitButton({ customButton, onClick, disabled }) {
	const buttonProps = {
		onClick,
		disabled
	};
	if (customButton) return customButton(buttonProps);
	return /* @__PURE__ */ jsx(SubmitButton, { ...buttonProps });
}
function AIInputDefaultButton({ customButton, disabled }) {
	const buttonProps = { disabled };
	if (customButton) return customButton(buttonProps);
	return /* @__PURE__ */ jsx(SubmitButton, {
		icon: ArrowUp,
		...buttonProps
	});
}
function AIInputRoot({ children, variant = "default", value: controlledValue, defaultValue = "", onChange, onSubmit, uploadingFiles = [], onRemoveFile, onCancelUpload, onRetryUpload, onRemoveAllFiles, disabled = false, className, onFilesSelected, accept, multiple = true, dropText = "Drop files to attach", pasteAsFile }) {
	const [internalValue, setInternalValue] = React.useState(defaultValue);
	const [isFocused, setIsFocused] = React.useState(false);
	const textareaRef = React.useRef(null);
	const inputRef = React.useRef(null);
	const rootRef = React.useRef(null);
	const { isDragging, dropZoneProps, openFilePicker } = useDropZone({
		onFilesSelected,
		accept,
		multiple,
		disabled,
		containerRef: rootRef
	});
	const isControlled = controlledValue !== void 0;
	const value = isControlled ? controlledValue : internalValue;
	const hasText = value.trim().length > 0;
	const hasAttachments = uploadingFiles.length > 0;
	const setValue = React.useCallback((newValue) => {
		if (onChange) onChange(newValue);
		if (!isControlled) setInternalValue(newValue);
	}, [onChange, isControlled]);
	const { onPaste } = usePasteAsFile({
		pasteAsFile,
		onFilesSelected,
		accept,
		disabled,
		variant,
		value,
		setValue
	});
	const handleSubmit = React.useCallback(() => {
		if (hasText && onSubmit) {
			onSubmit(value);
			if (!isControlled) setInternalValue("");
		}
	}, [
		hasText,
		onSubmit,
		value,
		isControlled
	]);
	const handleKeyDown = React.useCallback((e) => {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			handleSubmit();
		}
	}, [handleSubmit]);
	const handleClear = React.useCallback(() => {
		setValue("");
		if (variant === "inline") inputRef.current?.focus();
		else textareaRef.current?.focus();
	}, [setValue, variant]);
	const getState = () => {
		if (disabled) return "disabled";
		if (isDragging) return "dragover";
		if (hasAttachments) return "attachments";
		if (hasText) return "withText";
		if (isFocused) return "focused";
		return "default";
	};
	const contextValue = React.useMemo(() => ({
		value,
		hasText,
		isFocused,
		disabled,
		variant,
		uploadingFiles,
		hasAttachments,
		setValue,
		setIsFocused,
		handleSubmit,
		handleKeyDown,
		handleClear,
		onPaste,
		onRemoveFile,
		onCancelUpload,
		onRetryUpload,
		onRemoveAllFiles,
		isDragging,
		openFilePicker,
		onFilesSelected,
		textareaRef,
		inputRef
	}), [
		value,
		hasText,
		isFocused,
		disabled,
		variant,
		uploadingFiles,
		hasAttachments,
		setValue,
		handleSubmit,
		handleKeyDown,
		handleClear,
		onPaste,
		onRemoveFile,
		onCancelUpload,
		onRetryUpload,
		onRemoveAllFiles,
		isDragging,
		openFilePicker,
		onFilesSelected
	]);
	const isDefault = variant === "default";
	const state = getState();
	return /* @__PURE__ */ jsx(AIInputContext.Provider, {
		value: contextValue,
		children: /* @__PURE__ */ jsx("div", {
			ref: rootRef,
			"data-slot": "ai-input",
			"data-dragging": isDragging,
			...dropZoneProps,
			...onFilesSelected ? { "aria-label": "Chat input with file drop zone" } : {},
			className: getAIInputShellClassName({
				state,
				variant,
				className
			}),
			children: /* @__PURE__ */ jsxs("div", {
				"data-slot": "ai-input-inner",
				className: cn(inputVariants({
					state,
					variant
				}), "relative", !isDefault && hasAttachments && "flex-col items-stretch py-3", disabled && !isDefault ? "bg-muted" : "bg-background", "rounded-[inherit]", disabled && isDefault && "bg-muted"),
				children: [isDragging && /* @__PURE__ */ jsx(DropOverlay, {
					isDefault,
					dropText
				}), children]
			})
		})
	});
}
AIInputRoot.displayName = "AIInput.Root";
function AIInputTextArea({ placeholder = "How can I help you today?", className, showClearButton = true }) {
	const ctx = useAIInputContext();
	const isInline = ctx.variant === "inline";
	const handleChange = (e) => {
		ctx.setValue(e.target.value);
	};
	if (isInline) return /* @__PURE__ */ jsx("input", {
		ref: ctx.inputRef,
		"data-slot": "ai-input-text",
		type: "text",
		value: ctx.value,
		onChange: handleChange,
		onFocus: () => ctx.setIsFocused(true),
		onBlur: () => ctx.setIsFocused(false),
		onKeyDown: ctx.handleKeyDown,
		placeholder,
		"aria-label": placeholder,
		disabled: ctx.disabled,
		className: cn("flex-1 min-w-0 bg-transparent text-sm leading-5 text-foreground placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed disabled:text-muted-foreground", className)
	});
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "ai-input-text-area",
		className: cn("flex gap-2", ctx.variant === "compact" && !ctx.hasAttachments ? "min-w-0 flex-1 items-center" : "w-full items-start"),
		children: [/* @__PURE__ */ jsx("textarea", {
			ref: ctx.textareaRef,
			"data-slot": "ai-input-textarea",
			value: ctx.value,
			onChange: handleChange,
			onPaste: ctx.onPaste,
			onFocus: () => ctx.setIsFocused(true),
			onBlur: () => ctx.setIsFocused(false),
			onKeyDown: ctx.handleKeyDown,
			placeholder,
			"aria-label": placeholder,
			disabled: ctx.disabled,
			rows: 1,
			className: cn(ctx.variant === "compact" ? compactTextareaClasses : textareaClasses, className)
		}), showClearButton && ctx.variant !== "compact" && ctx.hasText && !ctx.disabled && /* @__PURE__ */ jsx("button", {
			type: "button",
			onClick: ctx.handleClear,
			"aria-label": "Clear input",
			className: "p-2 rounded-full hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring transition-colors duration-150 ease-out shrink-0",
			children: /* @__PURE__ */ jsx(X, { className: "size-5 text-muted-foreground" })
		})]
	});
}
AIInputTextArea.displayName = "AIInput.TextArea";
function AIInputLeadingIcon({ children, className }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "ai-input-leading-icon",
		"aria-hidden": "true",
		className: cn("flex items-center justify-center shrink-0 size-9 rounded-xl bg-foreground/4 border border-border", className),
		children
	});
}
AIInputLeadingIcon.displayName = "AIInput.LeadingIcon";
function AIInputSendButton({ icon, className, ...props }) {
	const ctx = useAIInputContext();
	const Icon = icon ?? ArrowUp;
	return /* @__PURE__ */ jsx(Button, {
		type: "button",
		"data-slot": "ai-input-send-button",
		size: "icon-sm",
		onClick: ctx.handleSubmit,
		disabled: ctx.disabled || !ctx.hasText,
		"aria-label": "Send message",
		className: cn("rounded-full bg-primary hover:bg-primary/90 text-primary-foreground disabled:bg-accent disabled:text-muted-foreground", "transition-all duration-150 ease-out active:scale-90 motion-reduce:active:scale-100", className),
		...props,
		children: /* @__PURE__ */ jsx(Icon, { className: "size-4" })
	});
}
AIInputSendButton.displayName = "AIInput.SendButton";
function AIInputAttachButton({ icon: Icon, tooltip, className, onClick, ...props }) {
	const ctx = useAIInputContext();
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		"data-slot": "ai-input-attach-button",
		onClick: React.useCallback((e) => {
			if (onClick) onClick(e);
			else if (ctx.onFilesSelected) ctx.openFilePicker();
		}, [
			onClick,
			ctx.onFilesSelected,
			ctx.openFilePicker
		]),
		disabled: ctx.disabled,
		title: tooltip,
		"aria-label": tooltip ?? "Attach file",
		className: cn("p-2.5 min-h-11 min-w-11 flex items-center justify-center rounded-full hover:bg-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed", className),
		...props,
		children: /* @__PURE__ */ jsx(Icon, { className: "size-4 text-secondary-foreground" })
	});
}
AIInputAttachButton.displayName = "AIInput.AttachButton";
function AIInputActions({ children, position = "leading", className }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "ai-input-actions",
		"data-position": position,
		className: cn("flex items-center gap-2", className),
		children
	});
}
AIInputActions.displayName = "AIInput.Actions";
function AIInputActionBar({ children, className }) {
	const ctx = useAIInputContext();
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "ai-input-action-bar",
		className: cn("flex items-center", ctx.variant === "compact" && !ctx.hasAttachments ? "shrink-0 gap-3" : "justify-between w-full", className),
		children
	});
}
AIInputActionBar.displayName = "AIInput.ActionBar";
function AIInputFilePreview({ className }) {
	const ctx = useAIInputContext();
	if (!ctx.hasAttachments) return null;
	const completedFiles = ctx.uploadingFiles.filter((f) => f.status === "complete" || f.progress >= 100);
	if (ctx.variant !== "default") return /* @__PURE__ */ jsxs("div", {
		"data-slot": "ai-input-file-preview",
		className: cn("w-full flex flex-col gap-2", className),
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "flex gap-2 w-full overflow-x-auto",
				children: ctx.uploadingFiles.map((file, index) => /* @__PURE__ */ jsx(FileUploadItem, {
					mobile: true,
					fileName: file.name,
					fileExtension: file.fileExtension ?? file.name.split(".").pop(),
					progress: file.progress,
					status: file.status,
					className: "shrink-0 delight-stagger",
					style: { "--delight-delay": `${index * 60}ms` },
					onRemove: () => ctx.onRemoveFile?.(file.id),
					onCancel: () => ctx.onCancelUpload?.(file.id),
					onRetry: () => ctx.onRetryUpload?.(file.id)
				}, file.id))
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center justify-between w-full",
				children: [/* @__PURE__ */ jsxs("span", {
					className: "text-xs text-card-foreground",
					children: [
						completedFiles.length,
						" file",
						completedFiles.length !== 1 ? "s" : "",
						" added"
					]
				}), /* @__PURE__ */ jsx(RemoveAllButton, { onClick: ctx.onRemoveAllFiles })]
			}),
			/* @__PURE__ */ jsx("div", { className: "w-full h-px bg-border" })
		]
	});
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "ai-input-file-preview",
		className: cn("w-full flex flex-col gap-2", className),
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "flex items-start gap-2 w-full overflow-x-auto",
				children: ctx.uploadingFiles.map((file, index) => /* @__PURE__ */ jsx(FileUploadItem, {
					fileName: file.name,
					fileSize: file.size,
					fileExtension: file.fileExtension ?? file.name.split(".").pop(),
					progress: file.progress,
					status: file.status,
					className: "flex-1 min-w-0 delight-stagger",
					style: { "--delight-delay": `${index * 60}ms` },
					onRemove: () => ctx.onRemoveFile?.(file.id),
					onCancel: () => ctx.onCancelUpload?.(file.id),
					onRetry: () => ctx.onRetryUpload?.(file.id)
				}, file.id))
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-end justify-between w-full",
				children: [/* @__PURE__ */ jsxs("span", {
					className: "text-xs text-card-foreground",
					children: [
						completedFiles.length,
						" file",
						completedFiles.length !== 1 ? "s" : "",
						" added"
					]
				}), /* @__PURE__ */ jsx(RemoveAllButton, { onClick: ctx.onRemoveAllFiles })]
			}),
			/* @__PURE__ */ jsx("div", { className: "w-full h-px bg-border" })
		]
	});
}
AIInputFilePreview.displayName = "AIInput.FilePreview";
function AIInputDefault({ variant = "default", placeholder = "How can I help you today?", value, defaultValue = "", onChange, onSubmit, uploadingFiles = [], onRemoveFile, onCancelUpload, onRetryUpload, onRemoveAllFiles, onFilesSelected, accept, multiple = true, dropText = "Drop files to attach", disabled = false, className, leadingActions, trailingActions, submitButton, defaultButton, leadingIcon, pasteAsFile }) {
	const [internalValue, setInternalValue] = React.useState(defaultValue);
	const [isFocused, setIsFocused] = React.useState(false);
	const textareaRef = React.useRef(null);
	const inputRef = React.useRef(null);
	const rootRef = React.useRef(null);
	const { isDragging, dropZoneProps } = useDropZone({
		onFilesSelected,
		accept,
		multiple,
		disabled,
		containerRef: rootRef
	});
	const inputValue = value !== void 0 ? value : internalValue;
	const hasText = inputValue.trim().length > 0;
	const hasAttachments = uploadingFiles.length > 0;
	const isControlled = value !== void 0;
	const isInline = variant === "inline";
	const isDefault = variant === "default";
	const getState = () => {
		if (disabled) return "disabled";
		if (isDragging) return "dragover";
		if (hasAttachments) return "attachments";
		if (hasText) return "withText";
		if (isFocused) return "focused";
		return "default";
	};
	const setValue = React.useCallback((next) => {
		if (onChange) onChange(next);
		if (!isControlled) setInternalValue(next);
	}, [onChange, isControlled]);
	const handleChange = (e) => {
		setValue(e.target.value);
	};
	const { onPaste } = usePasteAsFile({
		pasteAsFile,
		onFilesSelected,
		accept,
		disabled,
		variant,
		value: inputValue,
		setValue
	});
	const handleSubmit = () => {
		if (hasText && onSubmit) {
			onSubmit(inputValue);
			if (!isControlled) setInternalValue("");
		}
	};
	const handleKeyDown = (e) => {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			handleSubmit();
		}
	};
	const handleClear = () => {
		if (onChange) onChange("");
		if (!isControlled) setInternalValue("");
		if (variant === "inline") inputRef.current?.focus();
		else textareaRef.current?.focus();
	};
	const completedCount = uploadingFiles.filter((f) => f.status === "complete" || f.progress >= 100).length;
	const compactFilePreview = !isDefault && hasAttachments && /* @__PURE__ */ jsxs("div", {
		"data-slot": "ai-input-file-preview",
		className: "w-full flex flex-col gap-2",
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "flex gap-2 w-full overflow-x-auto",
				children: uploadingFiles.map((file, index) => /* @__PURE__ */ jsx(FileUploadItem, {
					mobile: true,
					fileName: file.name,
					fileExtension: file.fileExtension ?? file.name.split(".").pop(),
					progress: file.progress,
					status: file.status,
					className: "shrink-0 delight-stagger",
					style: { "--delight-delay": `${index * 60}ms` },
					onRemove: () => onRemoveFile?.(file.id),
					onCancel: () => onCancelUpload?.(file.id),
					onRetry: () => onRetryUpload?.(file.id)
				}, file.id))
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center justify-between w-full",
				children: [/* @__PURE__ */ jsxs("span", {
					className: "text-xs text-card-foreground",
					children: [
						completedCount,
						" file",
						completedCount !== 1 ? "s" : "",
						" added"
					]
				}), /* @__PURE__ */ jsx(RemoveAllButton, { onClick: onRemoveAllFiles })]
			}),
			/* @__PURE__ */ jsx("div", { className: "w-full h-px bg-border" })
		]
	});
	if (isInline) return /* @__PURE__ */ jsx("div", {
		ref: rootRef,
		"data-slot": "ai-input",
		"data-dragging": isDragging,
		...dropZoneProps,
		...onFilesSelected ? { "aria-label": "Chat input with file drop zone" } : {},
		className: getAIInputShellClassName({
			state: getState(),
			variant: "inline",
			className
		}),
		children: /* @__PURE__ */ jsxs("div", {
			"data-slot": "ai-input-inner",
			className: cn(inputVariants({
				state: getState(),
				variant: "inline"
			}), "relative bg-transparent", hasAttachments && "flex-col items-stretch py-3"),
			children: [
				isDragging && /* @__PURE__ */ jsx(DropOverlay, {
					isDefault,
					dropText
				}),
				compactFilePreview,
				/* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-2 w-full",
					children: [
						/* @__PURE__ */ jsx(AIInputLeadingIcon, { children: leadingIcon }),
						/* @__PURE__ */ jsx("input", {
							ref: inputRef,
							"data-slot": "ai-input-text",
							type: "text",
							value: inputValue,
							onChange: handleChange,
							onFocus: () => setIsFocused(true),
							onBlur: () => setIsFocused(false),
							onKeyDown: handleKeyDown,
							placeholder,
							"aria-label": placeholder,
							disabled,
							className: "flex-1 min-w-0 bg-transparent text-sm leading-5 text-foreground placeholder:text-muted-foreground focus-visible:outline-none disabled:cursor-not-allowed disabled:text-muted-foreground"
						}),
						/* @__PURE__ */ jsx(AIInputSubmitButton, {
							customButton: submitButton,
							onClick: handleSubmit,
							disabled: disabled || !hasText
						})
					]
				})
			]
		})
	});
	if (!isDefault) return /* @__PURE__ */ jsx("div", {
		ref: rootRef,
		"data-slot": "ai-input",
		"data-dragging": isDragging,
		...dropZoneProps,
		...onFilesSelected ? { "aria-label": "Chat input with file drop zone" } : {},
		className: getAIInputShellClassName({
			state: getState(),
			variant: "compact",
			className
		}),
		children: /* @__PURE__ */ jsxs("div", {
			"data-slot": "ai-input-inner",
			className: cn(inputVariants({
				state: getState(),
				variant: "compact"
			}), "relative bg-transparent", hasAttachments && "flex-col items-stretch"),
			children: [
				isDragging && /* @__PURE__ */ jsx(DropOverlay, {
					isDefault,
					dropText
				}),
				compactFilePreview,
				/* @__PURE__ */ jsx("div", {
					"data-slot": "ai-input-text-area",
					className: cn("flex gap-2", hasAttachments ? "w-full items-start" : "min-w-0 flex-1 items-center"),
					children: /* @__PURE__ */ jsx("textarea", {
						ref: textareaRef,
						"data-slot": "ai-input-textarea",
						value: inputValue,
						onChange: handleChange,
						onFocus: () => setIsFocused(true),
						onBlur: () => setIsFocused(false),
						onKeyDown: handleKeyDown,
						onPaste,
						placeholder,
						"aria-label": placeholder,
						disabled,
						rows: 1,
						className: compactTextareaClasses
					})
				}),
				/* @__PURE__ */ jsxs("div", {
					"data-slot": "ai-input-action-bar",
					className: cn("flex items-center", hasAttachments ? "justify-between w-full" : "shrink-0 gap-3"),
					children: [/* @__PURE__ */ jsx("div", {
						"data-slot": "ai-input-actions",
						className: "flex items-center gap-2",
						children: leadingActions
					}), /* @__PURE__ */ jsxs("div", {
						"data-slot": "ai-input-actions",
						className: "flex items-center gap-2",
						children: [trailingActions, hasText ? /* @__PURE__ */ jsx(AIInputSubmitButton, {
							customButton: submitButton,
							onClick: handleSubmit,
							disabled: disabled || !hasText
						}) : /* @__PURE__ */ jsx(AIInputDefaultButton, {
							customButton: defaultButton,
							disabled
						})]
					})]
				})
			]
		})
	});
	return /* @__PURE__ */ jsx("div", {
		ref: rootRef,
		"data-slot": "ai-input",
		"data-dragging": isDragging,
		...dropZoneProps,
		...onFilesSelected ? { "aria-label": "Chat input with file drop zone" } : {},
		className: getAIInputShellClassName({
			state: getState(),
			variant: "default",
			className
		}),
		children: /* @__PURE__ */ jsxs("div", {
			"data-slot": "ai-input-inner",
			className: cn(inputVariants({
				state: getState(),
				variant: "default"
			}), "relative bg-transparent"),
			children: [
				isDragging && /* @__PURE__ */ jsx(DropOverlay, {
					isDefault,
					dropText
				}),
				hasAttachments && /* @__PURE__ */ jsxs("div", {
					"data-slot": "ai-input-file-preview",
					className: "w-full flex flex-col gap-2",
					children: [
						/* @__PURE__ */ jsx("div", {
							className: "flex items-start gap-2 w-full overflow-x-auto",
							children: uploadingFiles.map((file, index) => /* @__PURE__ */ jsx(FileUploadItem, {
								fileName: file.name,
								fileSize: file.size,
								fileExtension: file.fileExtension ?? file.name.split(".").pop(),
								progress: file.progress,
								status: file.status,
								className: "flex-1 min-w-0 delight-stagger",
								style: { "--delight-delay": `${index * 60}ms` },
								onRemove: () => onRemoveFile?.(file.id),
								onCancel: () => onCancelUpload?.(file.id),
								onRetry: () => onRetryUpload?.(file.id)
							}, file.id))
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "flex items-end justify-between w-full",
							children: [/* @__PURE__ */ jsxs("span", {
								className: "text-xs text-card-foreground",
								children: [
									completedCount,
									" file",
									completedCount !== 1 ? "s" : "",
									" added"
								]
							}), /* @__PURE__ */ jsx(RemoveAllButton, { onClick: onRemoveAllFiles })]
						}),
						/* @__PURE__ */ jsx("div", { className: "w-full h-px bg-border" })
					]
				}),
				/* @__PURE__ */ jsxs("div", {
					"data-slot": "ai-input-text-area",
					className: "flex items-start gap-2 w-full",
					children: [/* @__PURE__ */ jsx("textarea", {
						ref: textareaRef,
						"data-slot": "ai-input-textarea",
						value: inputValue,
						onChange: handleChange,
						onFocus: () => setIsFocused(true),
						onBlur: () => setIsFocused(false),
						onKeyDown: handleKeyDown,
						onPaste,
						placeholder,
						"aria-label": placeholder,
						disabled,
						rows: 1,
						className: textareaClasses
					}), hasText && !disabled && /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: handleClear,
						"aria-label": "Clear input",
						className: "p-2 rounded-full hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring transition-colors duration-150 ease-out shrink-0",
						children: /* @__PURE__ */ jsx(X, { className: "size-5 text-muted-foreground" })
					})]
				}),
				/* @__PURE__ */ jsxs("div", {
					"data-slot": "ai-input-action-bar",
					className: "flex items-center justify-between w-full",
					children: [/* @__PURE__ */ jsx("div", {
						"data-slot": "ai-input-actions",
						className: "flex items-center gap-2",
						children: leadingActions
					}), /* @__PURE__ */ jsxs("div", {
						"data-slot": "ai-input-actions",
						className: "flex items-center gap-2",
						children: [trailingActions, hasText ? /* @__PURE__ */ jsx(AIInputSubmitButton, {
							customButton: submitButton,
							onClick: handleSubmit,
							disabled: disabled || !hasText
						}) : /* @__PURE__ */ jsx(AIInputDefaultButton, {
							customButton: defaultButton,
							disabled
						})]
					})]
				})
			]
		})
	});
}
AIInputDefault.displayName = "AIInput";
/**
* AIInput - Dual-API component for AI chat input.
*
* Supports two usage patterns:
*
* 1. **Monolithic API (batteries-included)**:
* ```tsx
* <AIInput
*   placeholder="Ask anything..."
*   onSubmit={handleSubmit}
*   leadingActions={<AIInput.ActionButton icon={Plus} />}
* />
* ```
*
* 2. **Composable API (full customization)**:
* ```tsx
* <AIInput.Root onSubmit={handleSubmit}>
*   <AIInput.TextArea placeholder="Ask anything..." />
*   <AIInput.ActionBar>
*     <AIInput.Actions position="leading">
*       <AIInput.AttachButton icon={Plus} tooltip="Add file" />
*     </AIInput.Actions>
*     <AIInput.Actions position="trailing">
*       <AIInput.SendButton />
*     </AIInput.Actions>
*   </AIInput.ActionBar>
*   <AIInput.FilePreview />
* </AIInput.Root>
* ```
*/
var AIInput = Object.assign(AIInputDefault, {
	Root: AIInputRoot,
	TextArea: AIInputTextArea,
	LeadingIcon: AIInputLeadingIcon,
	SendButton: AIInputSendButton,
	AttachButton: AIInputAttachButton,
	Actions: AIInputActions,
	ActionBar: AIInputActionBar,
	FilePreview: AIInputFilePreview,
	ActionButton,
	SubmitButton,
	CompactActionButton
});
//#endregion
export { AIInput, AIInputActionBar, AIInputActions, AIInputAttachButton, AIInputFilePreview, AIInputLeadingIcon, AIInputRoot, AIInputSendButton, AIInputTextArea, ActionButton, CompactActionButton, SubmitButton, inputVariants, useAIInputContext };

//# sourceMappingURL=index140.js.map