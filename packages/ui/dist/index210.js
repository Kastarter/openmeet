/* Modified by OpenMeet contributors, 2026: rebrand. See packages/ui/NOTICE. */
"use client";
import { cn } from "./index2.js";
import { Avatar, AvatarGroup } from "./index14.js";
import { BrandIcon } from "./index59.js";
import { PageBackground } from "./index209.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/components/templates/AuthPageLayout/AuthPageLayout.tsx
var DEFAULT_AVATARS = [
	{
		fallback: "OM",
		alt: "Account member"
	},
	{
		fallback: "OS",
		alt: "Team member"
	},
	{
		fallback: "AI",
		alt: "AI member"
	}
];
function isAsideConfig(aside) {
	return typeof aside === "object" && aside !== null && !Array.isArray(aside) && !React.isValidElement(aside);
}
function renderActionElement(action, className) {
	if (action.render) return React.cloneElement(action.render, {
		className: cn(action.render.props.className, className),
		onClick: action.onClick ?? action.render.props.onClick,
		children: action.render.props.children ?? action.label
	});
	if (action.href) return /* @__PURE__ */ jsx("a", {
		className,
		href: action.href,
		onClick: action.onClick,
		children: action.label
	});
	return /* @__PURE__ */ jsx("button", {
		className,
		type: "button",
		onClick: action.onClick,
		children: action.label
	});
}
function AuthAsidePanel({ title, description, cardTitle, cardDescription, icon, avatars, avatarOverflowCount }) {
	const resolvedAvatars = avatars ?? DEFAULT_AVATARS;
	const defaultOverflowCount = avatars ? 0 : 3695;
	const visibleAvatars = resolvedAvatars.slice(0, 3);
	const overflowAvatarCount = Math.max(0, resolvedAvatars.length - visibleAvatars.length) + Math.max(0, avatarOverflowCount ?? defaultOverflowCount);
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "auth-page-aside-panel",
		className: "relative flex min-h-full w-full flex-col overflow-hidden rounded-xl bg-primary p-8 text-primary-foreground",
		children: [
			/* @__PURE__ */ jsx(BrandIcon, {
				"aria-hidden": true,
				className: "-start-16 top-1/3 absolute size-72 -rotate-12 text-primary-foreground/10",
				icon: "mark",
				size: "2xl"
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "relative z-10 flex max-w-xl flex-col gap-6",
				children: [title && /* @__PURE__ */ jsx("h2", {
					className: "text-display-md font-bold leading-tight text-primary-foreground lg:text-display-lg",
					children: title
				}), description && /* @__PURE__ */ jsx("p", {
					className: "text-md leading-normal text-primary-foreground lg:text-xl",
					children: description
				})]
			}),
			(cardTitle || cardDescription) && /* @__PURE__ */ jsxs("div", {
				"data-slot": "auth-page-aside-card",
				className: "relative z-10 mt-auto flex min-h-[248px] flex-col overflow-visible rounded-2xl bg-card px-10 py-8 text-card-foreground",
				children: [
					/* @__PURE__ */ jsx("svg", {
						"aria-hidden": true,
						"data-slot": "auth-page-aside-notch",
						className: "pointer-events-none absolute top-0 end-0 z-0 h-[94.5px] w-[95px] overflow-visible text-primary",
						focusable: "false",
						preserveAspectRatio: "none",
						viewBox: "0 0 95 94.5",
						children: /* @__PURE__ */ jsx("path", {
							d: "M0 0H95V94.5C95 81.2452 84.2548 70.5 71 70.5H48C34.7452 70.5 24 59.7548 24 46.5V24C24 10.7452 13.2548 0 0 0Z",
							fill: "currentColor"
						})
					}),
					/* @__PURE__ */ jsx("div", {
						"data-slot": "auth-page-aside-icon",
						className: "absolute end-1 top-1 z-20 flex size-[60px] items-center justify-center rounded-[12px] bg-card text-primary",
						children: icon ?? /* @__PURE__ */ jsx(BrandIcon, {
							"aria-hidden": true,
							className: "text-[40px]",
							"data-slot": "auth-page-aside-symbol",
							icon: "mark",
							size: "fluid"
						})
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "relative z-10 flex flex-col gap-6 pe-16",
						children: [cardTitle && /* @__PURE__ */ jsx("h3", {
							className: "text-display-sm font-bold leading-tight text-card-foreground",
							children: cardTitle
						}), cardDescription && /* @__PURE__ */ jsx("p", {
							className: "text-lg leading-normal text-card-foreground",
							children: cardDescription
						})]
					}),
					(visibleAvatars.length > 0 || overflowAvatarCount > 0) && /* @__PURE__ */ jsx("div", {
						className: "relative z-10 mt-auto flex justify-end pt-5",
						children: /* @__PURE__ */ jsxs(AvatarGroup, {
							size: "sm",
							children: [visibleAvatars.map((avatar, index) => /* @__PURE__ */ jsx(Avatar, {
								alt: avatar.alt,
								fallback: avatar.fallback,
								src: avatar.src
							}, `${avatar.fallback ?? avatar.alt ?? "avatar"}-${index}`)), overflowAvatarCount > 0 && /* @__PURE__ */ jsx("div", {
								role: "img",
								"aria-label": `${overflowAvatarCount} more account members`,
								className: "relative flex size-8 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--background)_97%,var(--foreground)_3%)]",
								children: /* @__PURE__ */ jsxs("span", {
									"aria-hidden": "true",
									className: "font-normal text-foreground text-xs leading-4",
									children: ["+", overflowAvatarCount]
								})
							})]
						})
					})
				]
			})
		]
	});
}
function AuthPageLayout({ logo, title, description, aside, showAside = true, showAsideOnMobile = false, formMaxWidthClassName = "max-w-[520px]", formClassName, asideClassName, backgroundPattern = "none", className, children, ...props }) {
	const shouldRenderAside = showAside && aside != null;
	const stackAsideOnMobile = shouldRenderAside && showAsideOnMobile;
	return /* @__PURE__ */ jsxs("main", {
		...props,
		"data-slot": "auth-page-layout",
		className: cn("relative isolate flex min-h-screen overflow-hidden bg-surface-1 text-foreground", stackAsideOnMobile ? "flex-col lg:flex-row" : "flex-row", className),
		children: [
			backgroundPattern !== "none" && /* @__PURE__ */ jsx(PageBackground, {
				pattern: backgroundPattern,
				offset: "icon-center",
				className: "-z-10 opacity-70"
			}),
			/* @__PURE__ */ jsx("section", {
				"aria-label": "Authentication form",
				"data-slot": "auth-page-form-pane",
				"data-testid": "auth-page-form-pane",
				className: cn("flex min-w-0 items-center justify-center px-6 py-12 sm:px-8 lg:min-h-screen lg:py-24", shouldRenderAside ? "flex-1 lg:w-1/2 lg:flex-none" : "flex-1", stackAsideOnMobile ? "min-h-[50vh]" : "min-h-screen"),
				children: /* @__PURE__ */ jsxs("div", {
					className: cn("flex w-full min-w-0 flex-col gap-6", formMaxWidthClassName, formClassName),
					children: [
						/* @__PURE__ */ jsx("div", {
							"data-slot": "auth-page-logo",
							className: "flex h-8 items-center px-6 text-foreground",
							children: logo ?? /* @__PURE__ */ jsx(BrandIcon, {
								icon: "mark",
								size: "lg"
							})
						}),
						(title || description) && /* @__PURE__ */ jsxs("header", {
							className: "flex flex-col gap-2 px-6",
							children: [title && /* @__PURE__ */ jsx("h1", {
								className: "text-display-xs font-semibold leading-tight text-foreground",
								children: title
							}), description && /* @__PURE__ */ jsx("p", {
								className: "text-md leading-normal text-secondary-foreground",
								children: description
							})]
						}),
						/* @__PURE__ */ jsx("div", {
							"data-slot": "auth-page-form-content",
							className: "px-6",
							children
						})
					]
				})
			}),
			shouldRenderAside && /* @__PURE__ */ jsx("section", {
				"aria-label": "Authentication context",
				"data-slot": "auth-page-aside-pane",
				"data-testid": "auth-page-aside-pane",
				className: cn("min-w-0 flex-1 bg-muted p-5 lg:min-h-screen", "lg:w-1/2 lg:flex-none", stackAsideOnMobile ? "min-h-[50vh]" : "min-h-screen", showAsideOnMobile ? "flex" : "hidden lg:flex", asideClassName),
				children: isAsideConfig(aside) ? /* @__PURE__ */ jsx(AuthAsidePanel, { ...aside }) : aside
			})
		]
	});
}
AuthPageLayout.displayName = "AuthPageLayout";
//#endregion
export { AuthAsidePanel, AuthPageLayout, renderActionElement };

//# sourceMappingURL=index210.js.map