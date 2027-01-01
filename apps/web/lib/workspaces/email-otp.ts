import "server-only";

import { APIError, createAuthMiddleware } from "better-auth/api";
import { emailOTP } from "better-auth/plugins/email-otp";
import { z } from "zod";
import { sendPortalNotificationEmail } from "@/lib/email";
import { isGuestIdentityEmail } from "@/lib/guest-identity";
import { getEntraConfig, isEmailOtpEnabled } from "@/lib/identity-config";
import { consumeRateLimit, RATE_LIMIT_POLICIES } from "@/lib/rate-limit";

const emailAddress = z.string().trim().toLowerCase().max(254).email()
  .refine((email) => !isGuestIdentityEmail(email));

const sendCode = z.strictObject({ email: emailAddress, type: z.literal("sign-in") });
const signIn = z.strictObject({
  email: emailAddress,
  name: z.string().trim().min(1).max(100).regex(/^[^\p{Cc}\p{Cf}]+$/u),
  otp: z.string().regex(/^\d{8}$/),
});

// Better Auth plugins also expose sign-up, linking and recovery routes.
// A shared deployment accepts only the sign-in flows explicitly offered here.
const sessionRoutes = new Set([
  "/get-session", "/list-sessions", "/revoke-session", "/revoke-sessions",
  "/revoke-other-sessions", "/sign-out",
]);

export const workspaceAuthPolicy = createAuthMiddleware(async (ctx) => {
  if (sessionRoutes.has(ctx.path)) return;
  if (getEntraConfig()) {
    if (ctx.path === "/expo-authorization-proxy") return;
    if (ctx.path === "/sign-in/social" && ctx.body?.provider === "microsoft" && !ctx.body?.idToken) return;
    if (ctx.path.startsWith("/callback/") && ctx.params?.id === "microsoft") return;
  }
  const sending = ctx.path === "/email-otp/send-verification-otp";
  const signingIn = ctx.path === "/sign-in/email-otp";
  if (!isEmailOtpEnabled() || (!sending && !signingIn)) throw new APIError("NOT_FOUND");
  const body = (sending ? sendCode : signIn).safeParse(ctx.body);
  if (!body.success) {
    throw new APIError("BAD_REQUEST", { message: "Enter a valid sign-in email." });
  }
  const ip = await consumeRateLimit({ ...RATE_LIMIT_POLICIES.login, headers: ctx.headers });
  if (!ip.allowed) throw new APIError("TOO_MANY_REQUESTS");
  const account = await consumeRateLimit({
    limit: sending ? 3 : 10,
    scope: sending ? "sign-in-code-send" : "sign-in-code-verify",
    userId: body.data.email,
    windowMs: 5 * 60_000,
  });
  if (!account.allowed) throw new APIError("TOO_MANY_REQUESTS");
  return { context: { body: body.data } };
});

export const workspaceEmailOtp = emailOTP({
  allowedAttempts: 3,
  expiresIn: 300,
  otpLength: 8,
  storeOTP: "hashed",
  async sendVerificationOTP({ email, otp, type }) {
    if (type !== "sign-in") throw new APIError("BAD_REQUEST");
    try {
      const result = await sendPortalNotificationEmail({
        body: `Your sign-in code is ${otp}. It expires in five minutes. Never share it with anyone.`,
        href: "/login/sign-in",
        subject: "Your OpenMeet sign-in code",
        to: email,
      });
      if (result.skipped) throw new Error("Email is unavailable");
    } catch {
      // SMTP and HTTP transport errors may contain the message or recipient.
      throw new APIError("SERVICE_UNAVAILABLE", { message: "Could not send the sign-in email." });
    }
  },
});
