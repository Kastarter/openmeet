import { cn } from "./index2.js";
import { FileTypeIcon } from "./index105.js";
import { useDropZone } from "./index106.js";
import { cva } from "class-variance-authority";
import { Cloud, Lock, Upload, X } from "lucide-react";
import { forwardRef } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/components/molecules/files/FileUpload/FileUpload.tsx
/** biome-ignore-all lint/a11y/useSemanticElements: FileUploadArea uses div with role="button", tabIndex, and full keyboard support for custom drag-drop styling */
var fileUploadAreaVariants = cva("relative flex flex-col items-center justify-center rounded-xl border border-border bg-background transition-[colors,border-color,background-color,box-shadow,transform] duration-200 ease-smooth motion-reduce:transition-none", {
	variants: { state: {
		default: "border-border",
		hover: "border-primary bg-primary/5 shadow-[0_0_0_3px_var(--primary)/0.1] scale-[1.01] motion-reduce:scale-100",
		disabled: "opacity-50 cursor-not-allowed"
	} },
	defaultVariants: { state: "default" }
});
var FileUploadArea = forwardRef(({ className, clickText = "Click to upload", dragText = "or drag and drop", supportingText = "SVG, PNG, JPG or GIF (max. 800x400px)", disabled = false, onFilesSelected, accept, multiple = true, ...props }, ref) => {
	const { isDragging, dropZoneProps, openFilePicker } = useDropZone({
		onFilesSelected,
		accept,
		multiple,
		disabled
	});
	return /* @__PURE__ */ jsx("div", {
		ref,
		className: cn(fileUploadAreaVariants({ state: disabled ? "disabled" : isDragging ? "hover" : "default" }), "group/upload cursor-pointer px-6 py-4", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", className),
		...dropZoneProps,
		onClick: () => openFilePicker(),
		role: "button",
		tabIndex: disabled ? -1 : 0,
		onKeyDown: (e) => {
			if (e.key === "Enter" || e.key === " ") {
				e.preventDefault();
				openFilePicker();
			}
		},
		"aria-disabled": disabled,
		"aria-label": "Upload files by clicking or dragging and dropping",
		...props,
		children: /* @__PURE__ */ jsxs("div", {
			className: "flex flex-col items-center gap-3 w-full",
			children: [/* @__PURE__ */ jsx("div", {
				className: cn("flex size-10 items-center justify-center rounded-lg border border-border bg-card/60 transition-transform duration-200 ease-smooth motion-reduce:transition-none", isDragging && "scale-110"),
				style: { boxShadow: "var(--shadow-button-inset)" },
				children: /* @__PURE__ */ jsx(Upload, { className: cn("size-5 text-secondary-foreground transition-transform duration-200 ease-smooth motion-reduce:transition-none", isDragging && "-translate-y-0.5") })
			}), /* @__PURE__ */ jsxs("div", {
				className: "flex flex-col items-center gap-1 w-full",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex items-center justify-center gap-1",
					children: [/* @__PURE__ */ jsx("span", {
						className: "text-sm font-semibold text-secondary-foreground underline underline-offset-2 decoration-transparent transition-[text-decoration-color] duration-200 ease-smooth motion-reduce:transition-none group-hover/upload:decoration-secondary-foreground/40",
						children: clickText
					}), /* @__PURE__ */ jsx("span", {
						className: "text-sm text-muted-foreground",
						children: dragText
					})]
				}), /* @__PURE__ */ jsx("p", {
					className: "text-xs text-muted-foreground text-center",
					children: supportingText
				})]
			})]
		})
	});
});
FileUploadArea.displayName = "FileUploadArea";
var fileUploadItemVariants = cva("relative overflow-hidden rounded-2xl border transition-colors", {
	variants: {
		status: {
			uploading: "border-border bg-card",
			complete: "border-border bg-card",
			cloud: "border-border bg-card",
			disabled: "border-border bg-muted",
			error: "border-destructive bg-card"
		},
		mobile: {
			true: "size-[100px] min-h-0 max-w-none",
			false: "min-h-[72px] w-full max-w-[512px]"
		}
	},
	defaultVariants: {
		status: "uploading",
		mobile: false
	}
});
var actionBtnBase = "inline-flex items-center justify-center rounded-full text-muted-foreground transition-[color,background-color,transform] duration-150 ease-smooth hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-90 motion-reduce:transition-none motion-reduce:active:scale-100";
function normalizeUploadProgress(progress) {
	if (!Number.isFinite(progress)) return 0;
	return Math.min(100, Math.max(0, progress));
}
function UploadSpinner({ size = 32, className }) {
	const strokeWidth = size <= 20 ? 2.5 : 3;
	const radius = (size - strokeWidth) / 2;
	const circumference = 2 * Math.PI * radius;
	const arcLength = circumference * .25;
	return /* @__PURE__ */ jsxs("svg", {
		width: size,
		height: size,
		viewBox: `0 0 ${size} ${size}`,
		className: cn("animate-spin motion-reduce:animate-none delight-spinner-entrance", className),
		style: { animationDuration: "1s" },
		"aria-hidden": "true",
		children: [/* @__PURE__ */ jsx("circle", {
			cx: size / 2,
			cy: size / 2,
			r: radius,
			fill: "none",
			stroke: "var(--border)",
			strokeWidth,
			strokeLinecap: "round"
		}), /* @__PURE__ */ jsx("circle", {
			cx: size / 2,
			cy: size / 2,
			r: radius,
			fill: "none",
			stroke: "var(--primary)",
			strokeWidth,
			strokeLinecap: "round",
			strokeDasharray: `${arcLength} ${circumference - arcLength}`,
			strokeDashoffset: circumference * .25
		})]
	});
}
function getUploadMeta({ fileSize, progress, status }) {
	if (status === "error") return "Upload failed, please try again";
	const uploadedProgress = status === "complete" || status === "cloud" ? 100 : progress;
	return `${fileSize ? `${fileSize} \u2013 ` : ""}${uploadedProgress}% uploaded`;
}
function ProgressFill({ fileName, progress }) {
	return /* @__PURE__ */ jsx("div", {
		className: "absolute inset-y-0 start-0 bg-accent delight-upload-shimmer transition-[width] duration-300 ease-smooth motion-reduce:transition-none",
		style: { width: `${progress}%` },
		role: "progressbar",
		"aria-valuenow": progress,
		"aria-valuemin": 0,
		"aria-valuemax": 100,
		"aria-label": `Uploading ${fileName}: ${progress}%`
	});
}
function StatusBadge({ status, mobile = false }) {
	if (status !== "cloud" && status !== "disabled") return null;
	const Icon = status === "cloud" ? Cloud : Lock;
	const label = status === "cloud" ? "Cloud file" : "File locked";
	return /* @__PURE__ */ jsx("span", {
		className: cn("inline-flex items-center justify-center", mobile ? "size-4" : "size-7 rounded-xl", status === "cloud" && (mobile ? "text-primary" : "bg-primary/10 text-primary"), status === "disabled" && (mobile ? "text-destructive" : "bg-destructive/10 text-destructive")),
		"aria-label": label,
		role: "img",
		children: /* @__PURE__ */ jsx(Icon, {
			className: "size-4",
			"aria-hidden": "true"
		})
	});
}
function DesktopAction({ fileName, status, onRemove, onCancel, actions }) {
	const isUploading = status === "uploading";
	const isTerminal = status === "complete" || status === "cloud" || status === "disabled" || status === "error";
	if (actions) return /* @__PURE__ */ jsx("div", {
		className: "absolute end-3 top-3 z-10",
		"data-slot": "actions",
		children: actions
	});
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		isUploading && /* @__PURE__ */ jsxs("div", {
			className: "absolute end-3 top-3 z-10 flex flex-col items-center gap-1",
			children: [/* @__PURE__ */ jsx(UploadSpinner, { size: 32 }), onCancel && /* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: onCancel,
				"aria-label": `Cancel upload of ${fileName}`,
				className: "text-xs font-medium text-primary transition-colors duration-150 ease-smooth hover:text-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
				children: "Cancel"
			})]
		}),
		isTerminal && onRemove && /* @__PURE__ */ jsx("div", {
			className: "absolute end-2 top-2 z-10",
			children: /* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: onRemove,
				"aria-label": `Remove ${fileName}`,
				disabled: status === "disabled",
				className: cn("size-7", actionBtnBase, status === "disabled" && "pointer-events-none opacity-50"),
				children: /* @__PURE__ */ jsx(X, { className: "size-4" })
			})
		}),
		/* @__PURE__ */ jsx("div", {
			className: "absolute bottom-2 end-2 z-10",
			children: /* @__PURE__ */ jsx(StatusBadge, { status })
		})
	] });
}
function DesktopFileItem({ fileName, fileSize, fileExtension, progress, status, onRemove, onCancel, onRetry, titleAddon, actions }) {
	const isUploading = status === "uploading";
	const isError = status === "error";
	const isDisabled = status === "disabled";
	const meta = getUploadMeta({
		fileSize,
		progress,
		status
	});
	return /* @__PURE__ */ jsxs(Fragment, { children: [isUploading && /* @__PURE__ */ jsx(ProgressFill, {
		fileName,
		progress
	}), /* @__PURE__ */ jsxs("div", {
		className: cn("relative flex items-start gap-3 px-4 py-4", isError ? "min-h-24 pe-12" : "min-h-[72px] pe-14", isUploading && "pe-20"),
		children: [
			/* @__PURE__ */ jsx(FileTypeIcon, {
				extension: fileExtension,
				size: "md",
				variant: "solid",
				className: cn("shrink-0", isDisabled && "opacity-50")
			}),
			/* @__PURE__ */ jsxs("div", {
				className: cn("flex min-w-0 flex-1 flex-col items-start", isError ? "gap-2" : "gap-0"),
				children: [
					/* @__PURE__ */ jsxs("div", {
						"data-slot": "file-upload-title-row",
						className: "flex w-full min-w-0 items-center gap-2",
						children: [/* @__PURE__ */ jsx("span", {
							className: cn("min-w-0 flex-1 truncate text-sm font-medium", isDisabled ? "text-muted-foreground" : "text-card-foreground"),
							children: fileName
						}), titleAddon && /* @__PURE__ */ jsx("span", {
							className: "shrink-0",
							children: titleAddon
						})]
					}),
					/* @__PURE__ */ jsx("span", {
						className: cn("max-w-full text-sm", isDisabled ? "text-muted-foreground" : "text-secondary-foreground"),
						"aria-live": isUploading ? "polite" : void 0,
						children: meta
					}),
					isError && onRetry && /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: onRetry,
						"aria-label": `Retry upload of ${fileName}`,
						className: "text-xs font-medium text-primary transition-colors duration-150 ease-smooth hover:text-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
						children: "Retry"
					})
				]
			}),
			/* @__PURE__ */ jsx(DesktopAction, {
				fileName,
				status,
				onRemove,
				onCancel,
				actions
			})
		]
	})] });
}
function MobileFileItem({ fileName, fileExtension, progress, status, onRemove, onCancel, onRetry, actions }) {
	const isUploading = status === "uploading";
	const isError = status === "error";
	const isDisabled = status === "disabled";
	const isTerminal = status === "complete" || status === "cloud" || status === "disabled" || status === "error";
	return /* @__PURE__ */ jsxs(Fragment, { children: [isUploading && /* @__PURE__ */ jsx(ProgressFill, {
		fileName,
		progress
	}), /* @__PURE__ */ jsxs("div", {
		className: "relative flex size-full flex-col justify-between p-2.5",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-start justify-between",
			children: [
				/* @__PURE__ */ jsx(FileTypeIcon, {
					extension: fileExtension,
					size: "xs",
					variant: "solid",
					className: cn("shrink-0", isDisabled && "opacity-50")
				}),
				(status === "cloud" || status === "disabled") && /* @__PURE__ */ jsx("span", {
					className: "absolute start-1/2 top-2 -translate-x-1/2",
					children: /* @__PURE__ */ jsx(StatusBadge, {
						status,
						mobile: true
					})
				}),
				/* @__PURE__ */ jsx("div", {
					className: "absolute end-2 top-2",
					children: actions ? /* @__PURE__ */ jsx("span", {
						"data-slot": "actions",
						children: actions
					}) : /* @__PURE__ */ jsxs(Fragment, { children: [isUploading && (onCancel ? /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: onCancel,
						"aria-label": `Cancel upload of ${fileName}`,
						className: "inline-flex size-4 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
						children: /* @__PURE__ */ jsx(UploadSpinner, { size: 16 })
					}) : /* @__PURE__ */ jsx(UploadSpinner, { size: 16 })), isTerminal && onRemove && /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: onRemove,
						"aria-label": `Remove ${fileName}`,
						disabled: isDisabled,
						className: cn("size-4", actionBtnBase, isDisabled && "pointer-events-none opacity-50"),
						children: /* @__PURE__ */ jsx(X, { className: "size-3" })
					})] })
				})
			]
		}), /* @__PURE__ */ jsxs("div", {
			className: "relative flex flex-col items-start gap-1",
			children: [/* @__PURE__ */ jsx("p", {
				className: cn("max-w-full overflow-hidden text-ellipsis break-words text-sm leading-5 [display:-webkit-box] [-webkit-box-orient:vertical]", isError ? "[-webkit-line-clamp:2]" : "h-[60px] [-webkit-line-clamp:3]", isDisabled ? "text-muted-foreground" : "text-card-foreground"),
				children: isError ? "Upload failed." : fileName
			}), isError && onRetry && /* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: onRetry,
				"aria-label": `Retry upload of ${fileName}`,
				className: "text-xs font-medium text-primary transition-colors duration-150 ease-smooth hover:text-primary/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
				children: "Retry"
			})]
		})]
	})] });
}
var FileUploadItem = forwardRef(({ className, fileName, fileSize, fileExtension, progress: rawProgress = 0, status = "uploading", mobile = false, titleAddon, onRemove, onCancel, onRetry, actions, ...props }, ref) => {
	const progress = normalizeUploadProgress(rawProgress);
	return /* @__PURE__ */ jsx("div", {
		ref,
		"data-slot": "file-upload-item",
		"data-status": status,
		"data-mobile": mobile ? "" : void 0,
		className: cn(fileUploadItemVariants({
			status,
			mobile
		}), className),
		...props,
		children: mobile ? /* @__PURE__ */ jsx(MobileFileItem, {
			fileName,
			fileExtension,
			progress,
			status,
			onRemove,
			onCancel,
			onRetry,
			actions
		}) : /* @__PURE__ */ jsx(DesktopFileItem, {
			fileName,
			fileSize,
			fileExtension,
			progress,
			status,
			onRemove,
			onCancel,
			onRetry,
			titleAddon,
			actions
		})
	});
});
FileUploadItem.displayName = "FileUploadItem";
var FileUpload = forwardRef(({ className, files = [], areaProps, onFilesSelected, onFileRemove, onFileCancel, ...props }, ref) => {
	return /* @__PURE__ */ jsxs("div", {
		ref,
		className: cn("flex flex-col gap-4 w-full", className),
		...props,
		children: [/* @__PURE__ */ jsx(FileUploadArea, {
			onFilesSelected,
			...areaProps
		}), files.length > 0 && /* @__PURE__ */ jsx("div", {
			className: "flex flex-col gap-3",
			children: files.map((file, index) => /* @__PURE__ */ jsx(FileUploadItem, {
				fileName: file.name,
				fileSize: file.size,
				fileExtension: file.extension,
				progress: file.progress,
				status: file.status,
				onRemove: () => onFileRemove?.(file.id),
				onCancel: () => onFileCancel?.(file.id),
				className: "delight-stagger",
				style: { "--delight-delay": `${index * 60}ms` }
			}, file.id))
		})]
	});
});
FileUpload.displayName = "FileUpload";
//#endregion
export { FileUpload, FileUploadArea, FileUploadItem, fileUploadAreaVariants, fileUploadItemVariants };

//# sourceMappingURL=index107.js.map