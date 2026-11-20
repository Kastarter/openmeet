"use client";
import { cn } from "./index2.js";
import { InputOTP, InputOTPSlot } from "./index116.js";
import { AuthPageLayout, renderActionElement } from "./index210.js";
import { AuthForm, AuthInlineAction, AuthPrimaryButton, defaultTwoFactorAside } from "./index212.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/components/pages/TwoFactorAuthenticationPage/TwoFactorAuthenticationPage.tsx
function getOtpSlots(otpLength) {
	return Array.from({ length: otpLength }, (_, index) => index);
}
function TwoFactorAuthenticationPage({ title = "Password reset", destination = "*******1234", description, aside = defaultTwoFactorAside, otpLength = 6, otpProps, recoveryCodeAction = { label: "Use a recovery code" }, resendAction = { label: "Resend" }, submitLabel = "Verify Code", isSubmitting, onSubmit, formMaxWidthClassName = "max-w-[430px]", formClassName, ...layoutProps }) {
	const { className: otpClassName, containerClassName: otpContainerClassName, ...resolvedOtpProps } = otpProps ?? {};
	const resolvedDescription = description ?? /* @__PURE__ */ jsxs(Fragment, { children: ["We sent a code to your mobile number ", /* @__PURE__ */ jsx("strong", { children: destination })] });
	const otpSlots = getOtpSlots(otpLength);
	return /* @__PURE__ */ jsx(AuthPageLayout, {
		title,
		description: resolvedDescription,
		aside,
		formMaxWidthClassName,
		formClassName: cn("lg:min-h-[379px]", formClassName),
		...layoutProps,
		"data-slot": "auth-page-layout",
		"data-page-slot": "two-factor-authentication-page",
		children: /* @__PURE__ */ jsxs(AuthForm, {
			onSubmit,
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "flex flex-col gap-4",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between gap-4 text-md font-medium text-foreground",
						children: [/* @__PURE__ */ jsxs("span", { children: ["Code ", /* @__PURE__ */ jsx("span", {
							className: "text-destructive",
							children: "*"
						})] }), /* @__PURE__ */ jsx(AuthSmallAction, { action: recoveryCodeAction })]
					}), /* @__PURE__ */ jsx(InputOTP, {
						"aria-label": "One-time authentication code",
						maxLength: otpLength,
						name: "otp",
						required: true,
						...resolvedOtpProps,
						className: otpClassName,
						containerClassName: cn("justify-center gap-4", otpContainerClassName),
						children: otpSlots.map((slotIndex) => /* @__PURE__ */ jsx(InputOTPSlot, {
							index: slotIndex,
							className: "size-9 rounded-md text-md"
						}, slotIndex))
					})]
				}),
				/* @__PURE__ */ jsx(AuthPrimaryButton, {
					loading: isSubmitting,
					children: submitLabel
				}),
				/* @__PURE__ */ jsx(AuthInlineAction, {
					prefix: "Didn't get the code?",
					action: resendAction
				})
			]
		})
	});
}
function AuthSmallAction({ action }) {
	return renderActionElement(action, cn("text-sm font-medium text-foreground transition-colors duration-150 ease-smooth hover:text-primary", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"));
}
TwoFactorAuthenticationPage.displayName = "TwoFactorAuthenticationPage";
//#endregion
export { TwoFactorAuthenticationPage };

//# sourceMappingURL=index217.js.map