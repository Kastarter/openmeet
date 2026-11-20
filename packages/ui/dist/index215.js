"use client";
import { cn } from "./index2.js";
import { Checkbox } from "./index26.js";
import { Input } from "./index31.js";
import { AuthPageLayout } from "./index210.js";
import { AuthForm, AuthInlineAction, AuthPasswordInput, AuthPrimaryButton, AuthSocialDivider, AuthSsoActions, defaultRegisterAside } from "./index212.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/components/pages/RegisterPage/RegisterPage.tsx
function RegisterPage({ title = "Create your account", description = "Let's get started with your 30-day free trial", aside = defaultRegisterAside, nameInputProps, emailInputProps, passwordInputProps, termsProps, termsLabel = "I agree to all terms, privacy policy, and fees", ssoActions = [{ label: "Login with SSO" }], ssoDividerLabel = "Or", loginAction = { label: "Log in" }, submitLabel = "Create account", isSubmitting, onSubmit, formClassName, ...layoutProps }) {
	const hasSsoActions = ssoActions.length > 0;
	const termsAriaLabel = typeof termsLabel === "string" ? termsLabel : void 0;
	return /* @__PURE__ */ jsxs(AuthPageLayout, {
		title,
		description,
		aside,
		formClassName: cn("lg:min-h-[608px]", formClassName),
		...layoutProps,
		"data-slot": "auth-page-layout",
		"data-page-slot": "register-page",
		children: [hasSsoActions && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(AuthSsoActions, { actions: ssoActions }), /* @__PURE__ */ jsx(AuthSocialDivider, { label: ssoDividerLabel })] }), /* @__PURE__ */ jsxs(AuthForm, {
			onSubmit,
			children: [
				/* @__PURE__ */ jsx(Input, {
					autoComplete: "name",
					label: "Name",
					name: "name",
					placeholder: "Enter your name",
					required: true,
					...nameInputProps
				}),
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
					autoComplete: "new-password",
					label: "Password",
					name: "password",
					placeholder: "Enter your password",
					required: true,
					...passwordInputProps
				}),
				/* @__PURE__ */ jsx(Checkbox, {
					"aria-label": termsAriaLabel,
					label: termsLabel,
					name: "terms",
					required: true,
					...termsProps
				}),
				/* @__PURE__ */ jsx(AuthPrimaryButton, {
					loading: isSubmitting,
					children: submitLabel
				}),
				/* @__PURE__ */ jsx(AuthInlineAction, {
					prefix: "Already have an account?",
					action: loginAction
				})
			]
		})]
	});
}
RegisterPage.displayName = "RegisterPage";
//#endregion
export { RegisterPage };

//# sourceMappingURL=index215.js.map