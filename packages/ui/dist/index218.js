/* Modified by OpenMeet contributors, 2026: rebrand. See packages/ui/NOTICE. */
"use client";
import { cn } from "./index2.js";
import { AuthPageLayout } from "./index210.js";
import { AuthForm, AuthInlineAction, AuthPrimaryActionButton, defaultVerifyEmailAside } from "./index212.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/components/pages/VerifyEmailPage/VerifyEmailPage.tsx
function VerifyEmailPage({ title = "Verify your email 📧", email = "john.doe@example.com", description, aside = defaultVerifyEmailAside, skipAction, resendAction = { label: "Resend" }, submitLabel = "Skip For Now", isSubmitting, onSubmit, formClassName, ...layoutProps }) {
	const resolvedDescription = description ?? /* @__PURE__ */ jsxs(Fragment, { children: [
		"Account activation link sent to your email address.",
		" ",
		/* @__PURE__ */ jsx("strong", {
			className: "font-semibold text-foreground",
			children: email
		}),
		", please follow the link inside to continue."
	] });
	const resolvedSkipAction = skipAction ?? { label: submitLabel };
	const skipActionCanSubmit = !resolvedSkipAction.href && !resolvedSkipAction.render;
	return /* @__PURE__ */ jsx(AuthPageLayout, {
		title,
		description: resolvedDescription,
		aside,
		formClassName: cn("lg:min-h-[268px]", formClassName),
		...layoutProps,
		"data-slot": "auth-page-layout",
		"data-page-slot": "verify-email-page",
		children: /* @__PURE__ */ jsxs(AuthForm, {
			onSubmit,
			children: [/* @__PURE__ */ jsx(AuthPrimaryActionButton, {
				action: resolvedSkipAction,
				loading: skipActionCanSubmit ? isSubmitting : void 0
			}), /* @__PURE__ */ jsx(AuthInlineAction, {
				prefix: "Didn't get the mail?",
				action: resendAction
			})]
		})
	});
}
VerifyEmailPage.displayName = "VerifyEmailPage";
//#endregion
export { VerifyEmailPage };

//# sourceMappingURL=index218.js.map