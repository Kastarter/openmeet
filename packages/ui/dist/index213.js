"use client";
import { Input } from "./index31.js";
import { AuthPageLayout } from "./index210.js";
import { AuthForm, AuthGhostAction, AuthPrimaryButton, defaultForgotPasswordAside } from "./index212.js";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/components/pages/ForgotPasswordPage/ForgotPasswordPage.tsx
function ForgotPasswordPage({ title = "Forgot Password?", description = "No worries, we'll send you reset instructions.", aside = defaultForgotPasswordAside, emailInputProps, loginAction = { label: "Back to login" }, submitLabel = "Send Reset Link", isSubmitting, onSubmit, ...layoutProps }) {
	return /* @__PURE__ */ jsx(AuthPageLayout, {
		title,
		description,
		aside,
		...layoutProps,
		"data-slot": "auth-page-layout",
		"data-page-slot": "forgot-password-page",
		children: /* @__PURE__ */ jsxs(AuthForm, {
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
				/* @__PURE__ */ jsx(AuthPrimaryButton, {
					loading: isSubmitting,
					children: submitLabel
				}),
				/* @__PURE__ */ jsx(AuthGhostAction, { action: loginAction })
			]
		})
	});
}
ForgotPasswordPage.displayName = "ForgotPasswordPage";
//#endregion
export { ForgotPasswordPage };

//# sourceMappingURL=index213.js.map