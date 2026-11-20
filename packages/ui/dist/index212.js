"use client";
import { cn } from "./index2.js";
import { Button } from "./index6.js";
import { Input } from "./index31.js";
import { Separator } from "./index49.js";
import { renderActionElement } from "./index210.js";
import { Eye, EyeOff } from "lucide-react";
import * as React from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/components/pages/_auth/auth-page-utils.tsx
function AuthForm({ children, className, ...props }) {
	return /* @__PURE__ */ jsx("form", {
		className: cn("flex flex-col gap-4", className),
		...props,
		children
	});
}
function AuthPasswordInput({ endIcon, visibilityLabel = "password", ...props }) {
	const [isVisible, setIsVisible] = React.useState(false);
	const label = `${isVisible ? "Hide" : "Show"} ${visibilityLabel}`;
	const toggle = /* @__PURE__ */ jsx("button", {
		type: "button",
		"aria-label": label,
		"aria-pressed": isVisible,
		title: label,
		onClick: () => setIsVisible((value) => !value),
		className: "pointer-events-auto inline-flex size-5 items-center justify-center rounded-sm text-text-quaternary transition-colors duration-150 ease-smooth hover:text-secondary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
		children: /* @__PURE__ */ jsx(isVisible ? EyeOff : Eye, {
			"aria-hidden": true,
			className: "size-4"
		})
	});
	return /* @__PURE__ */ jsx(Input, {
		...props,
		type: isVisible ? "text" : "password",
		endIcon: endIcon ? /* @__PURE__ */ jsxs("span", {
			className: "pointer-events-auto inline-flex items-center gap-2",
			children: [endIcon, toggle]
		}) : toggle
	});
}
function AuthPrimaryButton({ children, loading }) {
	return /* @__PURE__ */ jsx(Button, {
		appearance: "solid",
		loading,
		shape: "rounded",
		size: "md",
		type: "submit",
		className: "w-full",
		children
	});
}
function getNonNativeActionProps({ disabled: _disabled, ref: _ref, role: _role, tabIndex: _tabIndex, type: _type, ...props }) {
	return props;
}
function renderActionLink(href) {
	return function renderLinkAction(props) {
		return /* @__PURE__ */ jsx("a", {
			...getNonNativeActionProps(props),
			href
		});
	};
}
function renderCustomActionElement(action) {
	return function renderCustomAction(buttonProps) {
		const props = getNonNativeActionProps(buttonProps);
		if (!action.render) return /* @__PURE__ */ jsx("button", {
			type: "button",
			...props
		});
		return React.cloneElement(action.render, {
			...props,
			className: cn(props.className, action.render.props.className),
			onClick: action.onClick ?? action.render.props.onClick ?? props.onClick,
			children: action.render.props.children ?? props.children ?? action.label
		});
	};
}
function renderActionButton(action) {
	if (action.render) return renderCustomActionElement(action);
	if (action.href) return renderActionLink(action.href);
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		children: action.label
	});
}
function getPrimaryActionButtonType(action, isPolymorphic) {
	if (isPolymorphic) return;
	if (action.onClick) return "button";
	return "submit";
}
function AuthPrimaryActionButton({ action, loading }) {
	const isPolymorphic = !!(action.href || action.render);
	return /* @__PURE__ */ jsx(Button, {
		appearance: "solid",
		loading: !isPolymorphic ? loading : void 0,
		nativeButton: isPolymorphic ? false : void 0,
		render: isPolymorphic ? renderActionButton(action) : void 0,
		shape: "rounded",
		size: "md",
		type: getPrimaryActionButtonType(action, isPolymorphic),
		onClick: action.onClick,
		className: "w-full",
		children: action.label
	});
}
function AuthGhostAction({ action }) {
	const isPolymorphic = !!(action.href || action.render);
	return /* @__PURE__ */ jsx(Button, {
		appearance: "ghost",
		nativeButton: isPolymorphic ? false : void 0,
		render: renderActionButton(action),
		shape: "rounded",
		size: "md",
		type: isPolymorphic ? void 0 : "button",
		onClick: action.onClick,
		className: "w-full",
		children: action.label
	});
}
function AuthInlineAction({ prefix, action }) {
	return /* @__PURE__ */ jsxs("p", {
		className: "text-center text-md leading-normal text-secondary-foreground",
		children: [/* @__PURE__ */ jsxs("span", { children: [prefix, " "] }), renderActionElement(action, "font-medium text-foreground transition-colors duration-150 ease-smooth hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background")]
	});
}
function AuthSocialDivider({ label }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex items-center gap-4",
		children: [
			/* @__PURE__ */ jsx(Separator, { className: "flex-1" }),
			/* @__PURE__ */ jsx("span", {
				className: "shrink-0 text-md text-foreground",
				children: label
			}),
			/* @__PURE__ */ jsx(Separator, { className: "flex-1" })
		]
	});
}
function AuthSsoActions({ actions }) {
	if (!actions?.length) return null;
	return /* @__PURE__ */ jsx("div", {
		className: "flex flex-col gap-3",
		children: actions.map((action, index) => {
			const isPolymorphic = !!(action.href || action.render);
			return /* @__PURE__ */ jsx(Button, {
				appearance: "outline",
				nativeButton: isPolymorphic ? false : void 0,
				render: renderActionButton(action),
				shape: "rounded",
				size: "default",
				type: isPolymorphic ? void 0 : "button",
				onClick: action.onClick,
				className: "w-full",
				children: action.label
			}, `${String(action.label)}-${index}`);
		})
	});
}
var defaultLoginAside = {
	title: /* @__PURE__ */ jsxs(Fragment, { children: [
		"Welcome back!",
		/* @__PURE__ */ jsx("br", {}),
		"Please sign in to your Create Studio account"
	] }),
	description: "Thank you for registering! Please check your inbox and click the verification link to activate your account.",
	cardTitle: "Please enter your login details",
	cardDescription: "Stay connected with Shadcn Studio Subscribe now for the latest updates and news."
};
var defaultRegisterAside = {
	title: "Create your account to get started.",
	description: "Your account will allow you to securely save your progress, customize your preferences, and stay connected across all your devices.",
	cardTitle: "We're excited to have you join our community",
	cardDescription: "Your account will allow you to securely save your progress, customize your preferences."
};
var defaultForgotPasswordAside = {
	title: "Don't worry, it happens! Resetting your password is quick and easy.",
	description: "Just enter your registered email address below, and we'll send you a secure link to reset your password. Follow the instructions in the email, and you'll be back in your account in no time!",
	cardTitle: "Follow the instructions",
	cardDescription: "If you don't see the email in your inbox, be sure to check your spam or junk folder."
};
var defaultResetPasswordAside = {
	title: "You're just one step away from regaining access to your account.",
	description: "Please create a new password below. Make sure it's strong and secure, combining letters, numbers, and special characters.",
	cardTitle: "Reset Your Password",
	cardDescription: "You're just one step away from regaining access to your account."
};
var defaultTwoFactorAside = {
	title: "Enable Two-Factor Authentication (2FA)",
	description: "Enhance the security of your account by enabling Two-Factor Authentication (2FA). With 2FA, you'll add an extra layer of protection.",
	cardTitle: "Keeps your information safe",
	cardDescription: "To get started, choose your preferred verification method and follow the instructions."
};
var defaultVerifyEmailAside = {
	title: "Ensure you entered the correct email address",
	description: "Thank you for signing up! To complete your registration and secure your account, we need to verify your email address.",
	cardTitle: "Verify Your Email Address",
	cardDescription: "Verifying your email helps us keep your account secure and ensures you won't miss important updates."
};
//#endregion
export { AuthForm, AuthGhostAction, AuthInlineAction, AuthPasswordInput, AuthPrimaryActionButton, AuthPrimaryButton, AuthSocialDivider, AuthSsoActions, defaultForgotPasswordAside, defaultLoginAside, defaultRegisterAside, defaultResetPasswordAside, defaultTwoFactorAside, defaultVerifyEmailAside };

//# sourceMappingURL=index212.js.map