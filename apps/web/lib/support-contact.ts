/**
 * Support contact address set by the operator of this install.
 * NEXT_PUBLIC_SUPPORT_EMAIL is inlined at build time, so this is safe to read
 * from client components. When it is unset, email support actions are hidden.
 */
export const SUPPORT_EMAIL: string | null =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || null;
