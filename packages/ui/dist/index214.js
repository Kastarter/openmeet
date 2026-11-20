/* Modified by OpenMeet contributors, 2026: rebrand. See packages/ui/NOTICE. */
"use client";
import { cn } from "./index2.js";
import { Checkbox } from "./index26.js";
import { Input } from "./index31.js";
import { AuthPageLayout, renderActionElement } from "./index210.js";
import { AuthForm, AuthInlineAction, AuthPasswordInput, AuthPrimaryButton, AuthSocialDivider, AuthSsoActions, defaultLoginAside } from "./index212.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/components/pages/LoginPage/LoginPage.tsx
function LoginPage({ title = "Welcome Back", description = "Welcome back! Select method to login:", aside = defaultLoginAside, emailInputProps, passwordInputProps, rememberMeProps, rememberMeLabel = "Remember Me", ssoActions = [{ label: "Login with SSO" }], ssoDividerLabel = "or Continue with Email", forgotPasswordAction = { label: "Forgot Password?" }, registerAction = { label: "Create an account" }, submitLabel = "Sign in to OpenMeet", isSubmitting, onSubmit, formClassName, ...layoutProps }) {
	const hasSsoActions = ssoActions.length > 0;
	const rememberMeAriaLabel = typeof rememberMeLabel === "string" ? rememberMeLabel : void 0;
	return /* @__PURE__ */ jsxs(AuthPageLayout, {
		title,
		description,
		aside,
		formClassName: cn("lg:min-h-[528px]", formClassName),
		...layoutProps,
		"data-slot": "auth-page-layout",
		"data-page-slot": "login-page",
		children: [hasSsoActions && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(AuthSsoActions, { actions: ssoActions }), /* @__PURE__ */ jsx(AuthSocialDivider, { label: ssoDividerLabel })] }), /* @__PURE__ */ jsxs(AuthForm, {
			onSubmit,
			children: [
				/* @__PURE__ */ jsx(Input, {
					autoComplete: "email",
					label: "Email",
					name: "email",
					placeholder: "Enter your email address",
					required: true,
					type: "email",
					...emailInputProps
				}),
				/* @__PURE__ */ jsx(AuthPasswordInput, {
					autoComplete: "current-password",
					label: "Password",
					name: "password",
					placeholder: "Enter your password",
					required: true,
					...passwordInputProps
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "flex items-center justify-between gap-4",
					children: [/* @__PURE__ */ jsx(Checkbox, {
						"aria-label": rememberMeAriaLabel,
						label: rememberMeLabel,
						name: "remember",
						...rememberMeProps
					}), /* @__PURE__ */ jsx(AuthTextAction, { action: forgotPasswordAction })]
				}),
				/* @__PURE__ */ jsx(AuthPrimaryButton, {
					loading: isSubmitting,
					children: submitLabel
				}),
				/* @__PURE__ */ jsx(AuthInlineAction, {
					prefix: "New on our platform?",
					action: registerAction
				})
			]
		})]
	});
}
function AuthTextAction({ action }) {
	return renderActionElement(action, cn("shrink-0 whitespace-nowrap text-end text-md text-foreground transition-colors duration-150 ease-smooth hover:text-primary", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"));
}
LoginPage.displayName = "LoginPage";
//#endregion
export { LoginPage };

//# sourceMappingURL=index214.js.map