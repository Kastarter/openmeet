"use client";
import { AuthPageLayout } from "./index210.js";
import { AuthForm, AuthGhostAction, AuthPasswordInput, AuthPrimaryButton, defaultResetPasswordAside } from "./index212.js";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/components/pages/ResetPasswordPage/ResetPasswordPage.tsx
function ResetPasswordPage({ title = "Set new password", description = "Must be at least 8 characters.", aside = defaultResetPasswordAside, passwordInputProps, confirmPasswordInputProps, loginAction = { label: "Back to login" }, submitLabel = "Reset Password", isSubmitting, onSubmit, ...layoutProps }) {
	return /* @__PURE__ */ jsx(AuthPageLayout, {
		title,
		description,
		aside,
		...layoutProps,
		"data-slot": "auth-page-layout",
		"data-page-slot": "reset-password-page",
		children: /* @__PURE__ */ jsxs(AuthForm, {
			onSubmit,
			children: [
				/* @__PURE__ */ jsx(AuthPasswordInput, {
					autoComplete: "new-password",
					label: "New password",
					name: "password",
					placeholder: "Enter new password",
					required: true,
					visibilityLabel: "new password",
					...passwordInputProps
				}),
				/* @__PURE__ */ jsx(AuthPasswordInput, {
					autoComplete: "new-password",
					label: "Confirm password",
					name: "confirmPassword",
					placeholder: "Confirm new password",
					required: true,
					visibilityLabel: "confirm password",
					...confirmPasswordInputProps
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
ResetPasswordPage.displayName = "ResetPasswordPage";
//#endregion
export { ResetPasswordPage };

//# sourceMappingURL=index216.js.map