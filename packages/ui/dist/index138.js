"use client";
import { cn } from "./index2.js";
import { Button } from "./index6.js";
import { useControllableState } from "./index11.js";
import { Progress } from "./index15.js";
import { Input } from "./index31.js";
import { Slider } from "./index37.js";
import { Textarea } from "./index43.js";
import { FileUpload } from "./index107.js";
import { AIInteractionContext } from "./index129.js";
import { ArrowDown, ArrowUp, Check, CheckCircle2, ChevronLeft, ChevronRight, Circle, GripVertical, ImageIcon, Loader2, MessageSquareText, Plus, X } from "lucide-react";
import * as React from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/components/organisms/ai/AIComponent/AIComponent.tsx
var OTHER_VALUE_ID = "__other__";
function getOptionValue(option) {
	return option.value ?? option.id;
}
function toStringArray(value) {
	if (Array.isArray(value)) return value.filter((item) => typeof item === "string");
	if (typeof value === "string") return value ? [value] : [];
	return [];
}
function getScalarSelection(value) {
	if (typeof value === "string") return value;
	if (isOtherValue(value)) return OTHER_VALUE_ID;
	return "";
}
function isOtherValue(value) {
	return !!value && typeof value === "object" && !Array.isArray(value) && "kind" in value && value.kind === "other";
}
function clampNumber(value, min, max) {
	return Math.min(Math.max(value, min), max);
}
function getDefaultValue(schema) {
	switch (schema.type) {
		case "multi-select": return [];
		case "slider": return schema.min ?? 0;
		case "yes-no": return null;
		case "file-upload": return [];
		case "sequence": return schema.items.map((item) => getOptionValue(item));
		case "loading":
		case "completed":
		case "custom": return null;
		default: return "";
	}
}
function formatFileSize(size) {
	if (!size) return "Unknown size";
	if (size < 1024) return `${size} B`;
	if (size < 1024 * 1024) return `${Math.round(size / 102.4) / 10} KB`;
	return `${Math.round(size / 1024 / 102.4) / 10} MB`;
}
function getFileExtension(fileName) {
	const parts = fileName.split(".");
	return parts.length > 1 ? parts[parts.length - 1] : "";
}
function getUploadStatus(status) {
	if (status === "uploading" || status === "complete" || status === "error") return status;
	return "complete";
}
function getPrimaryLabel(schema) {
	if (schema.actions?.primaryLabel) return schema.actions.primaryLabel;
	if (schema.type === "completed") return "Start building";
	if (schema.actions?.primaryAction === "next") return "Next";
	return "Continue";
}
function getSecondaryLabel(schema) {
	if (schema.actions?.secondaryLabel) return schema.actions.secondaryLabel;
	if (schema.type === "completed") return "Edit answers";
	if (schema.actions?.secondaryAction === "back") return "Back";
	if (schema.actions?.secondaryAction === "skip" || schema.required === false) return "Skip";
}
function hasSubmitValue(schema, value) {
	if (schema.required === false) return true;
	switch (schema.type) {
		case "single-select":
		case "visual-options":
			if (isOtherValue(value)) return value.value.trim().length > 0;
			return typeof value === "string" && value.length > 0;
		case "multi-select":
		case "chips": {
			const selected = toStringArray(value);
			const min = schema.minSelections ?? 1;
			return selected.length >= min;
		}
		case "slider": return typeof value === "number";
		case "free-text": return (typeof value === "string" ? value.trim() : "").length >= (schema.minLength ?? 1);
		case "file-upload": return Array.isArray(value) && value.length > 0;
		case "yes-no": return typeof value === "boolean";
		case "sequence": return toStringArray(value).length > 0;
		case "loading": return false;
		case "completed":
		case "custom": return true;
		default: return true;
	}
}
function normalizeFiles(files, maxFiles) {
	return files.slice(0, maxFiles).map((file) => ({
		id: `${file.name}-${file.size}-${file.lastModified}`,
		name: file.name,
		size: file.size,
		type: file.type,
		progress: 100,
		status: "attached"
	}));
}
function moveArrayItem(items, fromIndex, toIndex) {
	const next = [...items];
	const [item] = next.splice(fromIndex, 1);
	next.splice(toIndex, 0, item);
	return next;
}
function joinAriaIds(...ids) {
	return ids.filter(Boolean).join(" ") || void 0;
}
function SelectionIcon({ selected, multiple }) {
	if (multiple) return /* @__PURE__ */ jsx("span", {
		"aria-hidden": "true",
		className: cn("grid size-5 shrink-0 place-items-center rounded-md border transition-colors duration-200 motion-reduce:transition-none", selected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-transparent"),
		children: /* @__PURE__ */ jsx(Check, { className: "size-3.5" })
	});
	return selected ? /* @__PURE__ */ jsx(CheckCircle2, {
		className: "size-5 shrink-0 text-primary",
		"aria-hidden": "true"
	}) : /* @__PURE__ */ jsx(Circle, {
		className: "size-5 shrink-0 text-muted-foreground",
		"aria-hidden": "true"
	});
}
function OptionButton({ option, selected, multiple, visual, disabled, name, onSelect }) {
	const isDisabled = disabled || option.disabled;
	return /* @__PURE__ */ jsxs("label", {
		className: cn("group min-h-12 w-full rounded-2xl border bg-background text-start transition-[border-color,background-color,box-shadow,transform] duration-200 ease-smooth hover:-translate-y-0.5 hover:border-primary/50 hover:bg-muted/40 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0", selected && "scale-[1.01] border-primary bg-primary/5 shadow-[0_0_0_1px_hsl(var(--primary)/0.24)] motion-reduce:scale-100", isDisabled && "pointer-events-none opacity-50", visual ? "overflow-hidden p-0" : "flex items-center gap-3 px-4 py-3"),
		children: [/* @__PURE__ */ jsx("input", {
			type: multiple ? "checkbox" : "radio",
			name,
			checked: selected,
			disabled: isDisabled,
			onChange: () => onSelect(option),
			className: "sr-only"
		}), visual ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("div", {
			className: "relative aspect-[4/3] w-full overflow-hidden bg-muted",
			children: [
				option.imageSrc ? /* @__PURE__ */ jsx("img", {
					src: option.imageSrc,
					alt: option.imageAlt ?? option.label,
					loading: "lazy",
					decoding: "async",
					className: "size-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
				}) : /* @__PURE__ */ jsx("div", {
					className: "grid size-full place-items-center bg-muted text-muted-foreground",
					children: /* @__PURE__ */ jsx(ImageIcon, {
						className: "size-7",
						"aria-hidden": "true"
					})
				}),
				option.badge && /* @__PURE__ */ jsx("span", {
					className: "absolute start-3 top-3 rounded-full bg-background/90 px-2 py-1 text-xs font-medium text-foreground shadow-sm",
					children: option.badge
				}),
				/* @__PURE__ */ jsx("span", {
					className: "absolute end-3 top-3",
					children: /* @__PURE__ */ jsx(SelectionIcon, { selected })
				})
			]
		}), /* @__PURE__ */ jsxs("span", {
			className: "flex flex-col gap-1 p-3",
			children: [/* @__PURE__ */ jsx("span", {
				className: "text-sm font-medium text-foreground",
				children: option.label
			}), option.description && /* @__PURE__ */ jsx("span", {
				className: "text-xs leading-5 text-muted-foreground",
				children: option.description
			})]
		})] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
			/* @__PURE__ */ jsx(SelectionIcon, {
				selected,
				multiple
			}),
			/* @__PURE__ */ jsxs("span", {
				className: "flex min-w-0 flex-1 flex-col gap-0.5",
				children: [/* @__PURE__ */ jsx("span", {
					className: "text-sm font-medium text-foreground",
					children: option.label
				}), option.description && /* @__PURE__ */ jsx("span", {
					className: "text-sm leading-5 text-muted-foreground",
					children: option.description
				})]
			}),
			option.meta && /* @__PURE__ */ jsx("span", {
				className: "shrink-0 text-xs font-medium text-muted-foreground",
				children: option.meta
			})
		] })]
	});
}
function ProgressSegments({ progress }) {
	if (!progress?.length) return null;
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "ai-component-progress",
		className: "grid gap-2",
		style: { gridTemplateColumns: `repeat(${progress.length}, minmax(0, 1fr))` },
		children: progress.map((item) => /* @__PURE__ */ jsx("div", {
			className: "min-w-0",
			children: /* @__PURE__ */ jsx(Progress, {
				value: item.value,
				size: "sm",
				label: item.label,
				className: "gap-1"
			})
		}, item.id))
	});
}
function AIComponent({ schema, value, defaultValue, onValueChange, onSubmit, onNext, onBack, onSkip, onEdit, onClose, onFilesSelected, onFileCancel, onInteraction, renderCustom, children, disabled, className }) {
	const titleId = React.useId();
	const descriptionId = React.useId();
	const otherHelpId = React.useId();
	const characterCountId = React.useId();
	const interactionContext = React.useContext(AIInteractionContext);
	const [currentValue, setCurrentValue] = useControllableState({
		value,
		defaultValue: defaultValue ?? getDefaultValue(schema)
	});
	const emit = React.useCallback((action, eventValue = currentValue) => {
		const event = {
			componentId: schema.id,
			componentType: "component",
			action,
			value: eventValue,
			timestamp: Date.now()
		};
		interactionContext?.onInteraction?.(event);
		onInteraction?.(event);
	}, [
		currentValue,
		interactionContext,
		onInteraction,
		schema.id
	]);
	const updateValue = React.useCallback((nextValue, action = "change", option) => {
		setCurrentValue(nextValue);
		onValueChange?.(nextValue, {
			schema,
			action,
			option
		});
		emit(action, nextValue);
	}, [
		emit,
		onValueChange,
		schema,
		setCurrentValue
	]);
	const handlePrimary = React.useCallback(() => {
		const action = schema.type === "completed" ? "start" : schema.actions?.primaryAction ?? "submit";
		const meta = {
			schema,
			action
		};
		emit(action, currentValue);
		if (action === "next") {
			onNext?.(currentValue, meta);
			return;
		}
		onSubmit?.(currentValue, meta);
	}, [
		currentValue,
		emit,
		onNext,
		onSubmit,
		schema
	]);
	const handleSecondary = React.useCallback(() => {
		const action = schema.type === "completed" ? "edit" : schema.actions?.secondaryAction ?? (schema.required === false ? "skip" : "back");
		const meta = {
			schema,
			action
		};
		emit(action, currentValue);
		if (action === "skip") {
			onSkip?.(meta);
			return;
		}
		if (action === "edit") {
			onEdit?.(meta);
			return;
		}
		onBack?.(currentValue, meta);
	}, [
		currentValue,
		emit,
		onBack,
		onEdit,
		onSkip,
		schema
	]);
	const handleClose = React.useCallback(() => {
		const meta = {
			schema,
			action: "close"
		};
		emit("close", currentValue);
		onClose?.(meta);
	}, [
		currentValue,
		emit,
		onClose,
		schema
	]);
	const renderChoices = (choiceSchema) => {
		const isMulti = choiceSchema.type === "multi-select";
		const selectedValues = toStringArray(currentValue);
		const scalarValue = getScalarSelection(currentValue);
		const multiple = isMulti || choiceSchema.type === "chips";
		const visual = choiceSchema.type === "visual-options";
		const handleSelect = (option) => {
			const optionValue = getOptionValue(option);
			if (multiple) {
				const exists = selectedValues.includes(optionValue);
				const max = choiceSchema.maxSelections ?? Number.POSITIVE_INFINITY;
				updateValue(exists ? selectedValues.filter((item) => item !== optionValue) : selectedValues.length < max ? [...selectedValues, optionValue] : selectedValues, "change", option);
				return;
			}
			updateValue(optionValue, "change", option);
		};
		return /* @__PURE__ */ jsxs("div", {
			...multiple ? {
				role: "group",
				"aria-label": choiceSchema.title
			} : {
				role: "radiogroup",
				"aria-labelledby": titleId
			},
			className: cn("grid gap-3", visual && "grid-cols-1 sm:grid-cols-2", choiceSchema.type === "chips" && "flex flex-wrap rounded-2xl bg-muted/40 p-1.5"),
			children: [choiceSchema.options.map((option) => {
				const optionValue = getOptionValue(option);
				const selected = multiple ? selectedValues.includes(optionValue) : scalarValue === optionValue;
				if (choiceSchema.type === "chips") return /* @__PURE__ */ jsxs("label", {
					className: cn("min-h-10 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition-[background-color,color,transform] duration-200 hover:bg-background hover:text-foreground focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring motion-reduce:transition-none", selected && "scale-[1.01] bg-background text-foreground shadow-xs motion-reduce:scale-100", (disabled || option.disabled) && "pointer-events-none opacity-50"),
					children: [/* @__PURE__ */ jsx("input", {
						type: "checkbox",
						name: `${choiceSchema.id}-options`,
						checked: selected,
						disabled: disabled || option.disabled,
						onChange: () => handleSelect(option),
						className: "sr-only"
					}), option.label]
				}, option.id);
				return /* @__PURE__ */ jsx(OptionButton, {
					option,
					selected,
					multiple: isMulti,
					visual,
					disabled,
					name: `${choiceSchema.id}-options`,
					onSelect: handleSelect
				}, option.id);
			}), choiceSchema.allowOther && !multiple && !visual && /* @__PURE__ */ jsxs("div", {
				className: cn("rounded-2xl border border-dashed bg-background transition-colors duration-200 motion-reduce:transition-none", scalarValue === OTHER_VALUE_ID ? "border-primary bg-primary/5" : "border-border"),
				children: [/* @__PURE__ */ jsxs("label", {
					className: cn("flex min-h-12 w-full items-center gap-3 px-4 py-3 text-start focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring", disabled && "pointer-events-none opacity-50"),
					children: [
						/* @__PURE__ */ jsx("input", {
							type: "radio",
							name: `${choiceSchema.id}-options`,
							checked: scalarValue === OTHER_VALUE_ID,
							disabled,
							onChange: () => updateValue({
								kind: "other",
								value: "",
								label: choiceSchema.otherLabel
							}, "change"),
							className: "sr-only"
						}),
						/* @__PURE__ */ jsx(SelectionIcon, { selected: scalarValue === OTHER_VALUE_ID }),
						/* @__PURE__ */ jsx("span", {
							className: "text-sm font-medium text-foreground",
							children: choiceSchema.otherLabel ?? "Other..."
						})
					]
				}), isOtherValue(currentValue) && /* @__PURE__ */ jsxs("div", {
					className: "space-y-2 px-4 pb-4",
					children: [/* @__PURE__ */ jsx(Input, {
						value: currentValue.value,
						"aria-label": `${choiceSchema.otherLabel ?? "Other"} details for ${choiceSchema.title}`,
						"aria-describedby": choiceSchema.otherHelpText ? otherHelpId : void 0,
						placeholder: choiceSchema.otherPlaceholder ?? "Add details",
						disabled,
						onChange: (event) => updateValue({
							...currentValue,
							value: event.currentTarget.value
						}, "change")
					}), choiceSchema.otherHelpText && /* @__PURE__ */ jsx("p", {
						id: otherHelpId,
						className: "text-xs text-muted-foreground",
						children: choiceSchema.otherHelpText
					})]
				})]
			})]
		});
	};
	const renderSlider = (sliderSchema) => {
		const min = sliderSchema.min ?? 0;
		const max = sliderSchema.max ?? 100;
		const numberValue = typeof currentValue === "number" ? clampNumber(currentValue, min, max) : min;
		return /* @__PURE__ */ jsxs("div", {
			className: "space-y-5 py-2",
			children: [/* @__PURE__ */ jsx(Slider, {
				min,
				max,
				step: sliderSchema.increment,
				value: [numberValue],
				"aria-label": sliderSchema.title,
				"aria-describedby": sliderSchema.description ? descriptionId : void 0,
				labelMode: "floating",
				valueFormat: sliderSchema.valueFormat,
				showMinMax: true,
				disabled,
				onValueChange: (next) => updateValue(next[0] ?? min)
			}), (sliderSchema.minLabel || sliderSchema.maxLabel) && /* @__PURE__ */ jsxs("div", {
				className: "flex items-center justify-between text-xs font-medium text-muted-foreground",
				children: [/* @__PURE__ */ jsx("span", { children: sliderSchema.minLabel }), /* @__PURE__ */ jsx("span", { children: sliderSchema.maxLabel })]
			})]
		});
	};
	const renderFreeText = (textSchema) => {
		const text = typeof currentValue === "string" ? currentValue : "";
		const count = text.length;
		const maxLength = textSchema.maxLength;
		return /* @__PURE__ */ jsxs("div", {
			className: "space-y-2",
			children: [/* @__PURE__ */ jsx(Textarea, {
				value: text,
				rows: textSchema.rows ?? 5,
				maxLength,
				"aria-label": textSchema.title,
				"aria-describedby": joinAriaIds(textSchema.description ? descriptionId : void 0, maxLength ? characterCountId : void 0),
				placeholder: textSchema.placeholder ?? "Write your answer...",
				disabled,
				onChange: (event) => updateValue(event.currentTarget.value),
				className: "min-h-32 resize-y rounded-2xl"
			}), maxLength && /* @__PURE__ */ jsxs("p", {
				id: characterCountId,
				className: "text-end text-xs text-muted-foreground",
				children: [
					count,
					"/",
					maxLength
				]
			})]
		});
	};
	const renderFileUpload = (fileSchema) => {
		const files = Array.isArray(currentValue) ? currentValue.filter((item) => !!item && typeof item === "object" && "name" in item) : [];
		const handleFiles = (nextFiles) => {
			const selectedFiles = Array.from(nextFiles);
			if (!selectedFiles.length) return;
			updateValue(normalizeFiles(selectedFiles, fileSchema.maxFiles), "file-select");
			onFilesSelected?.(selectedFiles.slice(0, fileSchema.maxFiles), {
				schema,
				action: "file-select"
			});
		};
		const handleFileCancel = (fileId) => {
			const file = files.find((item) => item.id === fileId);
			if (!file) return;
			updateValue(files.filter((item) => item.id !== fileId), "file-cancel");
			onFileCancel?.(file, {
				schema,
				action: "file-cancel"
			});
		};
		return /* @__PURE__ */ jsx(FileUpload, {
			files: files.map((file) => ({
				id: file.id,
				name: file.name,
				size: file.error ?? formatFileSize(file.size),
				extension: getFileExtension(file.name),
				progress: clampNumber(file.progress ?? 100, 0, 100),
				status: getUploadStatus(file.status)
			})),
			onFilesSelected: handleFiles,
			onFileRemove: handleFileCancel,
			onFileCancel: handleFileCancel,
			areaProps: {
				accept: fileSchema.accept,
				multiple: fileSchema.multiple,
				disabled,
				clickText: fileSchema.uploadLabel ?? "Drop files here",
				dragText: "or browse",
				"aria-label": `${fileSchema.uploadLabel ?? "Upload files"} for ${fileSchema.title}`,
				supportingText: fileSchema.uploadDescription ?? "Attach source files, screenshots, or references.",
				className: "min-h-36 rounded-2xl bg-muted/30"
			}
		});
	};
	const renderYesNo = (yesNoSchema) => {
		const selected = typeof currentValue === "boolean" ? currentValue : null;
		return /* @__PURE__ */ jsx("div", {
			role: "radiogroup",
			"aria-labelledby": titleId,
			className: "grid grid-cols-2 gap-2 rounded-2xl bg-muted/40 p-1.5",
			children: [{
				value: true,
				label: yesNoSchema.yesLabel ?? "Yes"
			}, {
				value: false,
				label: yesNoSchema.noLabel ?? "No"
			}].map((option) => /* @__PURE__ */ jsxs("label", {
				className: cn("flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-muted-foreground transition-[background-color,color,box-shadow,transform] duration-200 hover:bg-background hover:text-foreground focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring motion-reduce:transition-none", selected === option.value && "scale-[1.01] bg-primary text-primary-foreground shadow-sm motion-reduce:scale-100", disabled && "pointer-events-none opacity-50"),
				children: [
					/* @__PURE__ */ jsx("input", {
						type: "radio",
						name: `${yesNoSchema.id}-options`,
						checked: selected === option.value,
						disabled,
						onChange: () => updateValue(option.value),
						className: "sr-only"
					}),
					selected === option.value && /* @__PURE__ */ jsx(Check, {
						className: "size-4",
						"aria-hidden": "true"
					}),
					option.label
				]
			}, String(option.value)))
		});
	};
	const renderSequence = (sequenceSchema) => {
		const order = toStringArray(currentValue);
		const itemsByValue = new Map(sequenceSchema.items.map((item) => [getOptionValue(item), item]));
		const orderedItems = [...order.map((itemValue) => itemsByValue.get(itemValue)).filter((item) => !!item), ...sequenceSchema.items.filter((item) => !order.includes(getOptionValue(item)))];
		const moveItem = (index, direction) => {
			const nextIndex = index + direction;
			if (nextIndex < 0 || nextIndex >= orderedItems.length) return;
			updateValue(moveArrayItem(orderedItems, index, nextIndex).map(getOptionValue), "reorder");
		};
		return /* @__PURE__ */ jsxs("div", {
			className: "space-y-3",
			children: [sequenceSchema.helperText && /* @__PURE__ */ jsx("p", {
				className: "text-sm text-muted-foreground",
				children: sequenceSchema.helperText
			}), /* @__PURE__ */ jsx("ol", {
				className: "space-y-2",
				children: orderedItems.map((item, index) => /* @__PURE__ */ jsxs("li", {
					className: "group flex items-center gap-3 rounded-2xl border border-border bg-background p-3 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-primary/50 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "grid size-7 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold text-muted-foreground",
							children: index + 1
						}),
						/* @__PURE__ */ jsx(GripVertical, {
							className: "size-4 shrink-0 text-muted-foreground",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ jsx("p", {
								className: "truncate text-sm font-medium text-foreground",
								children: item.label
							}), item.description && /* @__PURE__ */ jsx("p", {
								className: "text-sm text-muted-foreground",
								children: item.description
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "flex items-center gap-1",
							children: [/* @__PURE__ */ jsx(Button, {
								type: "button",
								appearance: "ghost",
								variant: "secondary",
								size: "icon-lg",
								shape: "round",
								className: "min-h-11 min-w-11",
								"aria-label": `Move ${item.label} up`,
								disabled: disabled || index === 0,
								onClick: () => moveItem(index, -1),
								children: /* @__PURE__ */ jsx(ArrowUp, {
									className: "size-4",
									"aria-hidden": "true"
								})
							}), /* @__PURE__ */ jsx(Button, {
								type: "button",
								appearance: "ghost",
								variant: "secondary",
								size: "icon-lg",
								shape: "round",
								className: "min-h-11 min-w-11",
								"aria-label": `Move ${item.label} down`,
								disabled: disabled || index === orderedItems.length - 1,
								onClick: () => moveItem(index, 1),
								children: /* @__PURE__ */ jsx(ArrowDown, {
									className: "size-4",
									"aria-hidden": "true"
								})
							})]
						})
					]
				}, item.id))
			})]
		});
	};
	const renderLoading = (loadingSchema) => {
		const lineCount = loadingSchema.skeletonLines ?? 4;
		return /* @__PURE__ */ jsxs("div", {
			"aria-live": "polite",
			className: "space-y-4",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-3 rounded-2xl bg-muted/40 px-4 py-3 text-sm text-muted-foreground",
				children: [/* @__PURE__ */ jsx(Loader2, {
					className: "size-4 animate-spin text-primary motion-reduce:animate-none",
					"aria-hidden": "true"
				}), loadingSchema.statusLabel ?? "Thinking through the next step..."]
			}), /* @__PURE__ */ jsx("div", {
				className: "space-y-2",
				"aria-hidden": "true",
				children: Array.from({ length: lineCount }, (_, index) => /* @__PURE__ */ jsx("div", { className: cn("h-3 animate-pulse rounded-full bg-muted motion-reduce:animate-none", index === lineCount - 1 ? "w-2/3" : "w-full") }, `skeleton-${index}`))
			})]
		});
	};
	const renderCompleted = (completedSchema) => /* @__PURE__ */ jsx("div", {
		className: "space-y-2",
		children: completedSchema.summary.map((item) => /* @__PURE__ */ jsxs("div", {
			className: "flex items-start justify-between gap-4 rounded-2xl border border-border bg-background px-4 py-3",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ jsx("p", {
					className: "text-xs font-medium uppercase tracking-normal text-muted-foreground",
					children: item.label
				}), /* @__PURE__ */ jsx("div", {
					className: "mt-1 text-sm font-medium text-foreground",
					children: item.value
				})]
			}), item.badge && /* @__PURE__ */ jsx("span", {
				className: "rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary",
				children: item.badge
			})]
		}, item.id))
	});
	const renderBody = () => {
		switch (schema.type) {
			case "single-select":
			case "multi-select":
			case "visual-options":
			case "chips": return renderChoices(schema);
			case "slider": return renderSlider(schema);
			case "free-text": return renderFreeText(schema);
			case "file-upload": return renderFileUpload(schema);
			case "yes-no": return renderYesNo(schema);
			case "sequence": return renderSequence(schema);
			case "loading": return renderLoading(schema);
			case "completed": return renderCompleted(schema);
			case "custom": return renderCustom?.({
				schema,
				value: currentValue,
				setValue: updateValue,
				emit,
				disabled
			}) ?? children;
			default: return null;
		}
	};
	const canSubmit = hasSubmitValue(schema, currentValue) && !disabled;
	const showFooter = schema.actions?.showFooter ?? schema.type !== "loading";
	const secondaryLabel = getSecondaryLabel(schema);
	return /* @__PURE__ */ jsxs("section", {
		"data-slot": "ai-component",
		"aria-labelledby": titleId,
		"aria-describedby": schema.description ? descriptionId : void 0,
		className: cn("w-full max-w-[772px] rounded-3xl border border-border bg-card p-4 text-card-foreground shadow-xl sm:p-6", "transition-[box-shadow,transform] duration-300 ease-smooth hover:-translate-y-0.5 hover:shadow-2xl motion-reduce:transition-none motion-reduce:hover:translate-y-0", className),
		children: [
			/* @__PURE__ */ jsxs("div", {
				"data-slot": "ai-component-header",
				className: "mb-5 flex gap-3",
				children: [/* @__PURE__ */ jsx("div", {
					className: cn("mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary", schema.type === "completed" && "bg-success/10 text-success"),
					children: schema.type === "loading" ? /* @__PURE__ */ jsx(Loader2, {
						className: "size-4 animate-spin motion-reduce:animate-none",
						"aria-hidden": "true"
					}) : schema.type === "completed" ? /* @__PURE__ */ jsx(CheckCircle2, {
						className: "size-5",
						"aria-hidden": "true"
					}) : /* @__PURE__ */ jsx(MessageSquareText, {
						className: "size-4",
						"aria-hidden": "true"
					})
				}), /* @__PURE__ */ jsx("div", {
					className: "min-w-0 flex-1",
					children: /* @__PURE__ */ jsxs("div", {
						className: "flex items-start justify-between gap-3",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ jsx("h3", {
								id: titleId,
								className: "text-base font-semibold leading-6 text-foreground",
								children: schema.title
							}), schema.description && /* @__PURE__ */ jsx("p", {
								id: descriptionId,
								className: "mt-1 text-sm leading-6 text-muted-foreground",
								children: schema.description
							})]
						}), /* @__PURE__ */ jsxs("div", {
							className: "flex shrink-0 items-center gap-2",
							children: [
								schema.step && /* @__PURE__ */ jsx("span", {
									className: "rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground",
									children: schema.step.label ?? `${schema.step.current} of ${schema.step.total}`
								}),
								schema.actions?.secondaryAction === "back" && /* @__PURE__ */ jsx(Button, {
									type: "button",
									appearance: "ghost",
									variant: "secondary",
									size: "icon-lg",
									shape: "round",
									className: "min-h-11 min-w-11",
									"aria-label": "Back",
									disabled,
									onClick: handleSecondary,
									children: /* @__PURE__ */ jsx(ChevronLeft, {
										className: "size-4",
										"aria-hidden": "true"
									})
								}),
								schema.actions?.primaryAction === "next" && /* @__PURE__ */ jsx(Button, {
									type: "button",
									appearance: "ghost",
									variant: "secondary",
									size: "icon-lg",
									shape: "round",
									className: "min-h-11 min-w-11",
									"aria-label": "Next",
									disabled: !canSubmit,
									onClick: handlePrimary,
									children: /* @__PURE__ */ jsx(ChevronRight, {
										className: "size-4",
										"aria-hidden": "true"
									})
								}),
								schema.showClose && /* @__PURE__ */ jsx(Button, {
									type: "button",
									appearance: "ghost",
									variant: "secondary",
									size: "icon-lg",
									shape: "round",
									className: "min-h-11 min-w-11",
									"aria-label": "Close",
									disabled,
									onClick: handleClose,
									children: /* @__PURE__ */ jsx(X, {
										className: "size-4",
										"aria-hidden": "true"
									})
								})
							]
						})]
					})
				})]
			}),
			/* @__PURE__ */ jsx(ProgressSegments, { progress: schema.progress }),
			/* @__PURE__ */ jsx("div", {
				"data-slot": "ai-component-body",
				className: "mt-5",
				children: renderBody()
			}),
			showFooter && /* @__PURE__ */ jsxs("div", {
				"data-slot": "ai-component-footer",
				className: "mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "min-h-5 text-sm text-muted-foreground",
					children: [(schema.type === "multi-select" || schema.type === "chips") && /* @__PURE__ */ jsxs("span", { children: [
						toStringArray(currentValue).length,
						" ",
						schema.selectionLabel ?? "selected"
					] }), schema.type === "file-upload" && Array.isArray(currentValue) && currentValue.length > 0 && `${currentValue.length} attached`]
				}), /* @__PURE__ */ jsxs("div", {
					className: "flex items-center justify-end gap-2",
					children: [secondaryLabel && /* @__PURE__ */ jsx(Button, {
						type: "button",
						appearance: "outline",
						variant: "secondary",
						size: "md",
						disabled,
						onClick: handleSecondary,
						children: secondaryLabel
					}), /* @__PURE__ */ jsxs(Button, {
						type: "button",
						appearance: "solid",
						variant: "primary",
						size: "md",
						disabled: !canSubmit,
						onClick: handlePrimary,
						children: [schema.actions?.primaryAction === "next" && /* @__PURE__ */ jsx(Plus, {
							className: "size-4",
							"aria-hidden": "true"
						}), getPrimaryLabel(schema)]
					})]
				})]
			})
		]
	});
}
AIComponent.displayName = "AIComponent";
//#endregion
export { AIComponent as default };

//# sourceMappingURL=index138.js.map