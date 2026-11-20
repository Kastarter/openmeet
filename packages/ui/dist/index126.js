import { cn } from "./index2.js";
import { cva } from "class-variance-authority";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, MoreHorizontal } from "lucide-react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/components/molecules/navigation/Pagination/Pagination.tsx
var sizeMap = {
	xs: {
		h: "h-[26px]",
		sq: "size-[26px]",
		px: "px-2",
		pxNav: "px-2",
		gap: "gap-1.5",
		text: "text-xs",
		icon: "size-4"
	},
	sm: {
		h: "h-8",
		sq: "size-8",
		px: "px-3",
		pxNav: "px-3",
		gap: "gap-1.5",
		text: "text-sm",
		icon: "size-4"
	},
	md: {
		h: "h-9",
		sq: "size-9",
		px: "px-3.5",
		pxNav: "px-4",
		gap: "gap-2",
		text: "text-sm",
		icon: "size-4"
	},
	lg: {
		h: "h-10",
		sq: "size-10",
		px: "px-4",
		pxNav: "px-6",
		gap: "gap-2",
		text: "text-sm",
		icon: "size-4"
	}
};
var activeColorMap = {
	primary: "bg-primary text-primary-foreground",
	info: "bg-info text-primary-foreground",
	warning: "bg-warning text-primary-foreground",
	success: "bg-success text-primary-foreground",
	destructive: "bg-destructive text-primary-foreground"
};
function getPaginationSize(size) {
	switch (size) {
		case "xs":
		case "sm":
		case "md":
		case "lg": return size;
		default: return "md";
	}
}
var variantClasses = (v) => v === "outlined" ? "border border-border bg-background/60 backdrop-blur-sm text-secondary-foreground hover:bg-muted" : "text-secondary-foreground hover:bg-muted";
var shapeRadius = (shape) => shape === "rounded" ? "rounded-full" : "rounded-xl";
var iconNavIcons = {
	previous: ChevronLeft,
	next: ChevronRight,
	first: ChevronsLeft,
	last: ChevronsRight
};
var iconNavLabels = {
	previous: "Go to previous page",
	next: "Go to next page",
	first: "Go to first page",
	last: "Go to last page"
};
var DEFAULT_DOT_TOTAL = 3;
var DEFAULT_PAGE_TOTAL = 10;
var DEFAULT_CURRENT_PAGE = 1;
var DEFAULT_SIBLING_COUNT = 1;
var DEFAULT_PER_PAGE_OPTIONS = [
	10,
	20,
	50
];
function getPositiveInteger(value, fallback) {
	return typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.floor(value) : fallback;
}
function getNonNegativeInteger(value, fallback) {
	return typeof value === "number" && Number.isFinite(value) && value >= 0 ? Math.floor(value) : fallback;
}
function clampInteger(value, min, max) {
	return Math.min(max, Math.max(min, Math.floor(value)));
}
function getCurrentPage(value, totalPages) {
	if (typeof value !== "number" || !Number.isFinite(value)) return DEFAULT_CURRENT_PAGE;
	return clampInteger(value, 1, totalPages);
}
function getDotCurrent(value, total) {
	if (total <= 0) return 0;
	if (typeof value !== "number" || !Number.isFinite(value)) return 0;
	return clampInteger(value, 0, total - 1);
}
function getPerPageOptions(options) {
	if (!options) return DEFAULT_PER_PAGE_OPTIONS;
	const normalizedOptions = Array.from(new Set(options.filter((option) => Number.isFinite(option) && option > 0).map((option) => Math.floor(option))));
	return normalizedOptions.length > 0 ? normalizedOptions : DEFAULT_PER_PAGE_OPTIONS;
}
function getItemsPerPage(value, options) {
	if (typeof value === "number" && Number.isFinite(value) && value > 0) return Math.floor(value);
	return options[0] ?? DEFAULT_PER_PAGE_OPTIONS[0];
}
var paginationDotsVariants = cva("flex items-center justify-center", {
	variants: {
		size: {
			md: "",
			lg: ""
		},
		style: {
			dot: "",
			line: ""
		},
		framed: {
			true: "rounded-full bg-card dark:bg-muted",
			false: ""
		}
	},
	compoundVariants: [
		{
			size: "md",
			style: "dot",
			framed: true,
			className: "gap-3 p-2"
		},
		{
			size: "md",
			style: "line",
			framed: true,
			className: "w-40 gap-2 p-2"
		},
		{
			size: "lg",
			style: "dot",
			framed: true,
			className: "gap-4 p-3"
		},
		{
			size: "lg",
			style: "line",
			framed: true,
			className: "w-44 gap-3 p-3"
		},
		{
			size: "md",
			style: "dot",
			framed: false,
			className: "gap-3"
		},
		{
			size: "md",
			style: "line",
			framed: false,
			className: "w-36 gap-2"
		},
		{
			size: "lg",
			style: "dot",
			framed: false,
			className: "gap-4"
		},
		{
			size: "lg",
			style: "line",
			framed: false,
			className: "w-38 gap-3"
		}
	],
	defaultVariants: {
		size: "md",
		style: "dot",
		framed: false
	}
});
var paginationDotIndicatorVariants = cva("shrink-0 rounded-full", {
	variants: {
		size: {
			md: "",
			lg: ""
		},
		style: {
			dot: "",
			line: "min-h-px min-w-px grow basis-0"
		},
		current: {
			true: "bg-primary/10 dark:bg-primary",
			false: "bg-surface-2 dark:bg-muted"
		}
	},
	compoundVariants: [
		{
			size: "md",
			style: "dot",
			className: "size-2"
		},
		{
			size: "lg",
			style: "dot",
			className: "size-2.5"
		},
		{
			size: "md",
			style: "line",
			className: "h-1.5"
		},
		{
			size: "lg",
			style: "line",
			className: "h-2"
		}
	],
	defaultVariants: {
		size: "md",
		style: "dot",
		current: false
	}
});
function PaginationDots({ className, total = 3, current = 0, variant = "dot", size = "md", framed = false, onDotClick, ...props }) {
	const safeTotal = getNonNegativeInteger(total, DEFAULT_DOT_TOTAL);
	const safeCurrent = getDotCurrent(current, safeTotal);
	return /* @__PURE__ */ jsx("div", {
		className: cn(paginationDotsVariants({
			size,
			style: variant,
			framed
		}), className),
		role: "tablist",
		"aria-label": "Pagination dots",
		...props,
		children: Array.from({ length: safeTotal }, (_, index) => index + 1).map((pageNumber) => {
			const pageIndex = pageNumber - 1;
			return /* @__PURE__ */ jsx("button", {
				type: "button",
				role: "tab",
				"aria-selected": pageIndex === safeCurrent,
				"aria-label": `Go to page ${pageNumber}`,
				onClick: () => onDotClick?.(pageIndex),
				className: cn(paginationDotIndicatorVariants({
					size,
					style: variant,
					current: pageIndex === safeCurrent
				}), onDotClick && "cursor-pointer transition-colors duration-200 ease-smooth motion-reduce:transition-none", !onDotClick && "cursor-default")
			}, pageNumber);
		})
	});
}
PaginationDots.displayName = "PaginationDots";
function generatePageNumbers(currentPage, totalPages, siblingCount) {
	const safeTotalPages = getPositiveInteger(totalPages, DEFAULT_CURRENT_PAGE);
	const safeCurrentPage = getCurrentPage(currentPage, safeTotalPages);
	const safeSiblingCount = getNonNegativeInteger(siblingCount, DEFAULT_SIBLING_COUNT);
	if (safeTotalPages <= safeSiblingCount * 2 + 5) return Array.from({ length: safeTotalPages }, (_, i) => i + 1);
	const leftSiblingIndex = Math.max(safeCurrentPage - safeSiblingCount, 1);
	const rightSiblingIndex = Math.min(safeCurrentPage + safeSiblingCount, safeTotalPages);
	const shouldShowLeftEllipsis = leftSiblingIndex > 2;
	const shouldShowRightEllipsis = rightSiblingIndex < safeTotalPages - 1;
	if (!shouldShowLeftEllipsis && shouldShowRightEllipsis) {
		const leftItemCount = 3 + 2 * safeSiblingCount;
		return [
			...Array.from({ length: leftItemCount }, (_, i) => i + 1),
			"ellipsis",
			safeTotalPages
		];
	}
	if (shouldShowLeftEllipsis && !shouldShowRightEllipsis) {
		const rightItemCount = 3 + 2 * safeSiblingCount;
		return [
			1,
			"ellipsis",
			...Array.from({ length: rightItemCount }, (_, i) => safeTotalPages - rightItemCount + i + 1)
		];
	}
	return [
		1,
		"ellipsis",
		...Array.from({ length: rightSiblingIndex - leftSiblingIndex + 1 }, (_, i) => leftSiblingIndex + i),
		"ellipsis",
		safeTotalPages
	];
}
function getPaginationPageKey(page, pages, position) {
	if (page !== "ellipsis") return page;
	return `ellipsis:${pages[position - 1] ?? "start"}:${pages[position + 1] ?? "end"}`;
}
var btnBase = "relative inline-flex items-center justify-center font-medium shrink-0 select-none outline-none transition-[color,background-color,border-color,box-shadow] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50";
var expandedHitAreaClass = "before:absolute before:left-1/2 before:top-1/2 before:h-full before:min-h-11 before:w-full before:min-w-11 before:-translate-x-1/2 before:-translate-y-1/2 before:rounded-[inherit] before:content-[\"\"]";
function PageButton({ page, isActive, size, variant, shape, activeColor, onClick }) {
	const s = sizeMap[size];
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		onClick,
		"aria-current": isActive ? "page" : void 0,
		className: cn(btnBase, expandedHitAreaClass, s.sq, s.text, shapeRadius(shape), isActive ? activeColorMap[activeColor] : variantClasses(variant)),
		children: page
	});
}
PageButton.displayName = "PageButton";
function EllipsisIndicator({ size, shape }) {
	const s = sizeMap[size];
	return /* @__PURE__ */ jsx("span", {
		"aria-hidden": true,
		className: cn("inline-flex items-center justify-center text-muted-foreground shrink-0", s.sq, shapeRadius(shape)),
		children: /* @__PURE__ */ jsx(MoreHorizontal, { className: s.icon })
	});
}
EllipsisIndicator.displayName = "EllipsisIndicator";
function NavButton({ direction, disabled, size, variant, prevNextStyle, text, onClick }) {
	const s = sizeMap[size];
	const isIconOnly = prevNextStyle === "icon-only";
	const Icon = direction === "previous" ? ChevronLeft : ChevronRight;
	return /* @__PURE__ */ jsxs("button", {
		type: "button",
		onClick,
		disabled,
		"aria-label": direction === "previous" ? "Go to previous page" : "Go to next page",
		className: cn(btnBase, expandedHitAreaClass, "rounded-xl", isIconOnly ? s.sq : [
			s.h,
			s.pxNav,
			s.gap
		], s.text, variantClasses(variant)),
		children: [
			direction === "previous" && /* @__PURE__ */ jsx(Icon, { className: cn(s.icon, "rtl:rotate-180") }),
			!isIconOnly && /* @__PURE__ */ jsx("span", { children: text }),
			direction === "next" && /* @__PURE__ */ jsx(Icon, { className: cn(s.icon, "rtl:rotate-180") })
		]
	});
}
NavButton.displayName = "NavButton";
function IconNavButton({ direction, disabled, size, onClick, className: extraClassName }) {
	const s = sizeMap[size];
	const Icon = iconNavIcons[direction];
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		onClick,
		disabled,
		"aria-label": iconNavLabels[direction],
		className: cn(btnBase, expandedHitAreaClass, "rounded-xl text-secondary-foreground hover:bg-muted", s.sq, extraClassName),
		children: /* @__PURE__ */ jsx(Icon, { className: cn(s.icon, "rtl:rotate-180") })
	});
}
IconNavButton.displayName = "IconNavButton";
function PageInfo({ currentPage, totalPages, size }) {
	const s = sizeMap[size];
	return /* @__PURE__ */ jsxs("span", {
		className: cn("text-muted-foreground whitespace-nowrap", s.text),
		children: [
			"Page ",
			/* @__PURE__ */ jsx("span", {
				className: "text-foreground",
				children: currentPage
			}),
			" of",
			" ",
			/* @__PURE__ */ jsx("span", {
				className: "text-foreground",
				children: totalPages
			})
		]
	});
}
PageInfo.displayName = "PageInfo";
function PageNumberButtons({ currentPage, totalPages, siblingCount, size, variant, shape, activeColor, onPageChange }) {
	const pages = generatePageNumbers(currentPage, totalPages, siblingCount);
	return /* @__PURE__ */ jsx(Fragment, { children: pages.map((page, position) => page === "ellipsis" ? /* @__PURE__ */ jsx(EllipsisIndicator, {
		size,
		shape
	}, getPaginationPageKey(page, pages, position)) : /* @__PURE__ */ jsx(PageButton, {
		page,
		isActive: page === currentPage,
		size,
		variant,
		shape,
		activeColor,
		onClick: () => onPageChange(page)
	}, page)) });
}
function DefaultPagination({ currentPage, totalPages, siblingCount, size, variant, shape, prevNextStyle, activeColor, previousText, nextText, onPageChange, showPageNumbers }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex items-center gap-1",
		children: [
			/* @__PURE__ */ jsx(NavButton, {
				direction: "previous",
				disabled: currentPage <= 1,
				size,
				variant,
				prevNextStyle,
				text: previousText,
				onClick: () => onPageChange(currentPage - 1)
			}),
			showPageNumbers && /* @__PURE__ */ jsx(PageNumberButtons, {
				currentPage,
				totalPages,
				siblingCount,
				size,
				variant,
				shape,
				activeColor,
				onPageChange
			}),
			/* @__PURE__ */ jsx(NavButton, {
				direction: "next",
				disabled: currentPage >= totalPages,
				size,
				variant,
				prevNextStyle,
				text: nextText,
				onClick: () => onPageChange(currentPage + 1)
			})
		]
	});
}
function PreviousNextPagination({ currentPage, totalPages, size, variant, previousText, nextText, onPageChange }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex w-full items-center justify-between",
		children: [/* @__PURE__ */ jsx(NavButton, {
			direction: "previous",
			disabled: currentPage <= 1,
			size,
			variant,
			prevNextStyle: "icon-text",
			text: previousText,
			onClick: () => onPageChange(currentPage - 1)
		}), /* @__PURE__ */ jsx(NavButton, {
			direction: "next",
			disabled: currentPage >= totalPages,
			size,
			variant,
			prevNextStyle: "icon-text",
			text: nextText,
			onClick: () => onPageChange(currentPage + 1)
		})]
	});
}
function WithButtonsPagination({ currentPage, totalPages, siblingCount, size, shape, activeColor, previousText, nextText, onPageChange, showPageNumbers }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex items-start gap-1.5",
		children: [
			/* @__PURE__ */ jsx(NavButton, {
				direction: "previous",
				disabled: currentPage <= 1,
				size,
				variant: "outlined",
				prevNextStyle: "icon-text",
				text: previousText,
				onClick: () => onPageChange(currentPage - 1)
			}),
			showPageNumbers && /* @__PURE__ */ jsx(PageNumberButtons, {
				currentPage,
				totalPages,
				siblingCount,
				size,
				variant: "outlined",
				shape,
				activeColor,
				onPageChange
			}),
			/* @__PURE__ */ jsx(NavButton, {
				direction: "next",
				disabled: currentPage >= totalPages,
				size,
				variant: "outlined",
				prevNextStyle: "icon-text",
				text: nextText,
				onClick: () => onPageChange(currentPage + 1)
			})
		]
	});
}
function CombinePagination({ currentPage, totalPages, siblingCount, size, onPageChange }) {
	const pages = generatePageNumbers(currentPage, totalPages, siblingCount);
	const s = sizeMap[size];
	const cellBase = cn(btnBase, "border-y border-s border-input", s.sq, s.text);
	return /* @__PURE__ */ jsxs("div", {
		className: "inline-flex items-start",
		children: [
			/* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: () => onPageChange(currentPage - 1),
				disabled: currentPage <= 1,
				"aria-label": "Go to previous page",
				className: cn(cellBase, "rounded-s-lg text-secondary-foreground hover:bg-muted"),
				children: /* @__PURE__ */ jsx(ChevronLeft, { className: cn(s.icon, "rtl:rotate-180") })
			}),
			pages.map((page, position) => /* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: () => page !== "ellipsis" && onPageChange(page),
				disabled: page === "ellipsis",
				"aria-current": page === currentPage ? "page" : void 0,
				"aria-label": page === "ellipsis" ? "More pages" : `Go to page ${page}`,
				className: cn(cellBase, page === currentPage ? "bg-accent text-accent-foreground" : "text-foreground hover:bg-muted", page === "ellipsis" && "pointer-events-none"),
				children: page === "ellipsis" ? /* @__PURE__ */ jsx(MoreHorizontal, { className: s.icon }) : page
			}, getPaginationPageKey(page, pages, position))),
			/* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: () => onPageChange(currentPage + 1),
				disabled: currentPage >= totalPages,
				"aria-label": "Go to next page",
				className: cn(cellBase, "rounded-e-lg border-e text-secondary-foreground hover:bg-muted"),
				children: /* @__PURE__ */ jsx(ChevronRight, { className: cn(s.icon, "rtl:rotate-180") })
			})
		]
	});
}
function CombineStepsPagination({ currentPage, totalPages, size, onPageChange }) {
	const s = sizeMap[size];
	const cellBase = cn(btnBase, "border-y border-s border-border", s.sq);
	return /* @__PURE__ */ jsxs("div", {
		className: "inline-flex items-start",
		children: [
			/* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: () => onPageChange(currentPage - 1),
				disabled: currentPage <= 1,
				"aria-label": "Go to previous page",
				className: cn(cellBase, "rounded-s-md text-secondary-foreground hover:bg-muted"),
				children: /* @__PURE__ */ jsx(ChevronLeft, { className: cn(s.icon, "rtl:rotate-180") })
			}),
			/* @__PURE__ */ jsxs("div", {
				className: cn("inline-flex items-center justify-center border-y border-s border-input", s.h, "px-4", s.text, "font-medium text-foreground"),
				children: [/* @__PURE__ */ jsx("span", { children: currentPage }), /* @__PURE__ */ jsxs("span", {
					className: "text-muted-foreground",
					children: ["/", totalPages]
				})]
			}),
			/* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: () => onPageChange(currentPage + 1),
				disabled: currentPage >= totalPages,
				"aria-label": "Go to next page",
				className: cn(cellBase, "rounded-e-md border-e text-secondary-foreground hover:bg-muted"),
				children: /* @__PURE__ */ jsx(ChevronRight, { className: cn(s.icon, "rtl:rotate-180") })
			})
		]
	});
}
function MinimalPagination({ currentPage, totalPages, siblingCount, size, shape, activeColor, onPageChange, showPageNumbers }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex items-center gap-1.5",
		children: [
			/* @__PURE__ */ jsx(IconNavButton, {
				direction: "previous",
				disabled: currentPage <= 1,
				size,
				onClick: () => onPageChange(currentPage - 1)
			}),
			showPageNumbers && /* @__PURE__ */ jsx(PageNumberButtons, {
				currentPage,
				totalPages,
				siblingCount,
				size,
				variant: "default",
				shape,
				activeColor,
				onPageChange
			}),
			/* @__PURE__ */ jsx(IconNavButton, {
				direction: "next",
				disabled: currentPage >= totalPages,
				size,
				onClick: () => onPageChange(currentPage + 1)
			})
		]
	});
}
function FirstLastPagination({ currentPage, totalPages, siblingCount, size, shape, activeColor, onPageChange, showPageNumbers }) {
	const s = sizeMap[size];
	return /* @__PURE__ */ jsxs("div", {
		className: "flex items-center gap-1.5",
		children: [
			/* @__PURE__ */ jsxs("button", {
				type: "button",
				onClick: () => onPageChange(1),
				disabled: currentPage <= 1,
				className: cn(btnBase, expandedHitAreaClass, "rounded-md text-secondary-foreground hover:bg-muted", s.h, s.pxNav, s.gap, s.text),
				children: [/* @__PURE__ */ jsx(ChevronsLeft, { className: cn(s.icon, "rtl:rotate-180") }), /* @__PURE__ */ jsx("span", { children: "First" })]
			}),
			/* @__PURE__ */ jsx(IconNavButton, {
				direction: "previous",
				disabled: currentPage <= 1,
				size,
				onClick: () => onPageChange(currentPage - 1)
			}),
			showPageNumbers && /* @__PURE__ */ jsx(PageNumberButtons, {
				currentPage,
				totalPages,
				siblingCount,
				size,
				variant: "default",
				shape,
				activeColor,
				onPageChange
			}),
			/* @__PURE__ */ jsx(IconNavButton, {
				direction: "next",
				disabled: currentPage >= totalPages,
				size,
				onClick: () => onPageChange(currentPage + 1)
			}),
			/* @__PURE__ */ jsxs("button", {
				type: "button",
				onClick: () => onPageChange(totalPages),
				disabled: currentPage >= totalPages,
				className: cn(btnBase, expandedHitAreaClass, "rounded-md text-secondary-foreground hover:bg-muted", s.h, s.pxNav, s.gap, s.text),
				children: [/* @__PURE__ */ jsx("span", { children: "Last" }), /* @__PURE__ */ jsx(ChevronsRight, { className: cn(s.icon, "rtl:rotate-180") })]
			})
		]
	});
}
function PageNumberPagination({ currentPage, totalPages, siblingCount, size, shape, activeColor, previousText, nextText, onPageChange, showPageNumbers }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex w-full items-center justify-between",
		children: [/* @__PURE__ */ jsx(PageInfo, {
			currentPage,
			totalPages,
			size
		}), /* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-1",
			children: [
				/* @__PURE__ */ jsx(NavButton, {
					direction: "previous",
					disabled: currentPage <= 1,
					size,
					variant: "default",
					prevNextStyle: "icon-text",
					text: previousText,
					onClick: () => onPageChange(currentPage - 1)
				}),
				showPageNumbers && /* @__PURE__ */ jsx(PageNumberButtons, {
					currentPage,
					totalPages,
					siblingCount,
					size,
					variant: "default",
					shape,
					activeColor,
					onPageChange
				}),
				/* @__PURE__ */ jsx(NavButton, {
					direction: "next",
					disabled: currentPage >= totalPages,
					size,
					variant: "default",
					prevNextStyle: "icon-text",
					text: nextText,
					onClick: () => onPageChange(currentPage + 1)
				})
			]
		})]
	});
}
function LeftRightChevronPagination({ currentPage, totalPages, size, onPageChange }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex w-full items-center justify-between gap-1",
		children: [
			/* @__PURE__ */ jsx(IconNavButton, {
				direction: "previous",
				disabled: currentPage <= 1,
				size,
				onClick: () => onPageChange(currentPage - 1)
			}),
			/* @__PURE__ */ jsx(PageInfo, {
				currentPage,
				totalPages,
				size
			}),
			/* @__PURE__ */ jsx(IconNavButton, {
				direction: "next",
				disabled: currentPage >= totalPages,
				size,
				onClick: () => onPageChange(currentPage + 1)
			})
		]
	});
}
function PageDropdownPagination({ currentPage, totalPages, siblingCount, size, shape, activeColor, previousText, onPageChange, showPageNumbers, itemsPerPage, perPageOptions, onPerPageChange }) {
	const s = sizeMap[size];
	return /* @__PURE__ */ jsxs("div", {
		className: "flex items-center gap-1.5",
		children: [
			/* @__PURE__ */ jsx(PageInfo, {
				currentPage,
				totalPages,
				size
			}),
			/* @__PURE__ */ jsx(NavButton, {
				direction: "previous",
				disabled: currentPage <= 1,
				size,
				variant: "default",
				prevNextStyle: "icon-text",
				text: previousText,
				onClick: () => onPageChange(currentPage - 1)
			}),
			showPageNumbers && /* @__PURE__ */ jsx(PageNumberButtons, {
				currentPage,
				totalPages,
				siblingCount,
				size,
				variant: "default",
				shape,
				activeColor,
				onPageChange
			}),
			onPerPageChange && /* @__PURE__ */ jsxs("div", {
				className: cn("relative inline-flex items-center justify-center rounded-md border border-border font-medium", s.h, "px-4", s.gap, s.text, "text-foreground"),
				children: [
					/* @__PURE__ */ jsx("select", {
						value: itemsPerPage,
						onChange: (e) => onPerPageChange(Number(e.target.value)),
						className: "absolute inset-0 cursor-pointer opacity-0",
						"aria-label": "Items per page",
						children: (perPageOptions ?? [
							10,
							20,
							50
						]).map((opt) => /* @__PURE__ */ jsxs("option", {
							value: opt,
							children: [opt, "/page"]
						}, opt))
					}),
					/* @__PURE__ */ jsxs("span", { children: [itemsPerPage ?? 10, "/page"] }),
					/* @__PURE__ */ jsx(ChevronDown, { className: s.icon })
				]
			})
		]
	});
}
function PageDropdownNavPagination({ currentPage, totalPages, size, onPageChange }) {
	const s = sizeMap[size];
	return /* @__PURE__ */ jsxs("div", {
		className: "flex items-center gap-1",
		children: [
			/* @__PURE__ */ jsx(IconNavButton, {
				direction: "previous",
				disabled: currentPage <= 1,
				size,
				onClick: () => onPageChange(currentPage - 1)
			}),
			/* @__PURE__ */ jsxs("div", {
				className: cn("relative inline-flex items-center justify-center rounded-xl border border-border font-medium", s.h, "px-4", s.gap, s.text, "text-foreground"),
				children: [
					/* @__PURE__ */ jsx("select", {
						value: currentPage,
						onChange: (e) => onPageChange(Number(e.target.value)),
						className: "absolute inset-0 cursor-pointer opacity-0",
						"aria-label": "Select page",
						children: Array.from({ length: totalPages }, (_, i) => /* @__PURE__ */ jsxs("option", {
							value: i + 1,
							children: ["Page ", i + 1]
						}, i + 1))
					}),
					/* @__PURE__ */ jsxs("span", { children: ["Page ", currentPage] }),
					/* @__PURE__ */ jsx(ChevronDown, { className: s.icon })
				]
			}),
			/* @__PURE__ */ jsx(IconNavButton, {
				direction: "next",
				disabled: currentPage >= totalPages,
				size,
				onClick: () => onPageChange(currentPage + 1)
			})
		]
	});
}
function WithUnderlinePagination({ currentPage, totalPages, siblingCount, size, onPageChange }) {
	const pages = generatePageNumbers(currentPage, totalPages, siblingCount);
	const s = sizeMap[size];
	return /* @__PURE__ */ jsx("div", {
		className: "flex items-start gap-1",
		children: pages.map((page, position) => page === "ellipsis" ? /* @__PURE__ */ jsx(EllipsisIndicator, {
			size,
			shape: "square"
		}, getPaginationPageKey(page, pages, position)) : /* @__PURE__ */ jsx("button", {
			type: "button",
			onClick: () => onPageChange(page),
			"aria-current": page === currentPage ? "page" : void 0,
			className: cn(btnBase, expandedHitAreaClass, s.sq, s.text, page === currentPage ? "border-b-2 border-foreground text-foreground" : "text-foreground hover:bg-muted"),
			children: page
		}, page))
	});
}
function OutlinePagination({ currentPage, totalPages, size, previousText, nextText, onPageChange }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex items-center gap-1",
		children: [/* @__PURE__ */ jsx(NavButton, {
			direction: "previous",
			disabled: currentPage <= 1,
			size,
			variant: "outlined",
			prevNextStyle: "icon-text",
			text: previousText,
			onClick: () => onPageChange(currentPage - 1)
		}), /* @__PURE__ */ jsx(NavButton, {
			direction: "next",
			disabled: currentPage >= totalPages,
			size,
			variant: "outlined",
			prevNextStyle: "icon-text",
			text: nextText,
			onClick: () => onPageChange(currentPage + 1)
		})]
	});
}
function BoxStylePagination({ currentPage, totalPages, size, previousText, nextText, onPageChange }) {
	const s = sizeMap[size];
	return /* @__PURE__ */ jsxs("div", {
		className: "inline-flex items-center",
		children: [/* @__PURE__ */ jsx("button", {
			type: "button",
			onClick: () => onPageChange(currentPage - 1),
			disabled: currentPage <= 1,
			className: cn(btnBase, "rounded-s-md border border-border bg-background text-foreground hover:bg-muted", s.h, s.pxNav, s.gap, s.text),
			children: previousText
		}), /* @__PURE__ */ jsx("button", {
			type: "button",
			onClick: () => onPageChange(currentPage + 1),
			disabled: currentPage >= totalPages,
			className: cn(btnBase, "rounded-e-md border border-s-0 border-border bg-primary/10 text-foreground hover:bg-muted", s.h, s.pxNav, s.gap, s.text),
			children: nextText
		})]
	});
}
function resolveLegacyProps(type) {
	switch (type) {
		case "page-default": return {
			resolvedType: "default",
			card: false
		};
		case "page-minimal": return {
			resolvedType: "outline",
			card: false,
			overrideVariant: "outlined"
		};
		case "card-default": return {
			resolvedType: "default",
			card: true,
			overrideVariant: "outlined"
		};
		case "card-minimal": return {
			resolvedType: "page-number",
			card: true
		};
		case "card-button-group": return {
			resolvedType: "combine",
			card: false
		};
		default: return {
			resolvedType: type,
			card: false
		};
	}
}
var typeComponents = {
	default: DefaultPagination,
	"previous-next": PreviousNextPagination,
	"with-buttons": WithButtonsPagination,
	combine: CombinePagination,
	"combine-steps": CombineStepsPagination,
	minimal: MinimalPagination,
	"first-last": FirstLastPagination,
	"page-number": PageNumberPagination,
	"left-right-chevron": LeftRightChevronPagination,
	"page-dropdown": PageDropdownPagination,
	"page-dropdown-nav": PageDropdownNavPagination,
	"with-underline": WithUnderlinePagination,
	outline: OutlinePagination,
	"box-style": BoxStylePagination
};
function Pagination({ className, type = "default", size = "md", variant = "default", shape = "square", prevNextStyle = "icon-text", currentPage = 1, totalPages = 10, siblingCount = 1, onPageChange, showPageNumbers = true, previousText = "Previous", nextText = "Next", itemsPerPage, perPageOptions, onPerPageChange, activeColor = "primary", ...props }) {
	const safeSize = getPaginationSize(size);
	const safeTotalPages = getPositiveInteger(totalPages, DEFAULT_PAGE_TOTAL);
	const safeCurrentPage = getCurrentPage(currentPage, safeTotalPages);
	const safeSiblingCount = getNonNegativeInteger(siblingCount, DEFAULT_SIBLING_COUNT);
	const safePerPageOptions = getPerPageOptions(perPageOptions);
	const safeItemsPerPage = getItemsPerPage(itemsPerPage, safePerPageOptions);
	const { resolvedType, card, overrideVariant } = resolveLegacyProps(type);
	const finalVariant = overrideVariant ?? variant;
	const finalShape = shape === "circle" ? "rounded" : shape;
	const handlePageChange = (page) => {
		if (!onPageChange || !Number.isFinite(page)) return;
		const nextPage = Math.floor(page);
		if (nextPage >= 1 && nextPage <= safeTotalPages) onPageChange(nextPage);
	};
	const typeProps = {
		currentPage: safeCurrentPage,
		totalPages: safeTotalPages,
		siblingCount: safeSiblingCount,
		size: safeSize,
		variant: finalVariant,
		shape: finalShape,
		prevNextStyle,
		activeColor,
		previousText,
		nextText,
		onPageChange: handlePageChange,
		showPageNumbers,
		itemsPerPage: safeItemsPerPage,
		perPageOptions: safePerPageOptions,
		onPerPageChange
	};
	const TypeComponent = typeComponents[resolvedType] ?? DefaultPagination;
	return /* @__PURE__ */ jsx("nav", {
		"aria-label": "pagination",
		"data-slot": "pagination",
		className: cn("flex w-full", card && "rounded-xl border border-border bg-background p-4 dark:border-border dark:bg-muted", className),
		...props,
		children: /* @__PURE__ */ jsx(TypeComponent, { ...typeProps })
	});
}
Pagination.displayName = "Pagination";
//#endregion
export { Pagination, PaginationDots, paginationDotIndicatorVariants, paginationDotsVariants };

//# sourceMappingURL=index126.js.map