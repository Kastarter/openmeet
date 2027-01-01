"use client";

import { useState, type FormEvent } from "react";
import { Button, Field, Input } from "@openmeet/ui";
import { Mail } from "lucide-react";
import { reloadTeamSession } from "@/components/connect/team-session";

export function EmailSignIn({ nextPath }: { nextPath: string }) {
  const [address, setAddress] = useState("");
  const [name, setName] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const email = address.trim().toLowerCase();
    if (!name.trim() || !email) {
      setError("Enter your name and work email.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch(
        sent ? "/api/auth/sign-in/email-otp" : "/api/auth/email-otp/send-verification-otp",
        {
          body: JSON.stringify(sent
            ? { email, name: name.trim(), otp: form.get("otp") }
            : { email, type: "sign-in" }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        },
      );
      if (response.status === 429) {
        setError("Too many attempts. Wait a few minutes and try again.");
      } else if (!response.ok) {
        setError(sent
          ? "That code is incorrect or expired. Try again or request a new one."
          : "We couldn't send a code. Check your email address or contact your administrator.");
      } else if (sent) {
        reloadTeamSession(nextPath);
        return;
      } else {
        setSent(true);
      }
    } catch {
      setError("Could not connect to OpenMeet. Check your connection and try again.");
    }
    setBusy(false);
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={submit}>
      {sent ? (
        <>
          <p className="text-sm text-secondary-foreground" role="status">
            Enter the eight-digit code we sent to <strong className="break-all">{address}</strong>.
            It expires in five minutes.
          </p>
          <Field key="code" required>
            <Field.Top><Field.Label>Sign-in code</Field.Label></Field.Top>
            <Field.Control>
              {(props) => (
                <Input
                  {...props}
                  className="min-h-11"
                  disabled={busy}
                  autoComplete="one-time-code"
                  autoFocus
                  inputMode="numeric"
                  maxLength={8}
                  name="otp"
                  pattern="[0-9]{8}"
                  placeholder="00000000"
                  required
                />
              )}
            </Field.Control>
          </Field>
        </>
      ) : (
        <>
          <Field required>
            <Field.Top><Field.Label>Work email</Field.Label></Field.Top>
            <Field.Control>
              {(props) => (
                <Input
                  {...props}
                  className="min-h-11"
                  disabled={busy}
                  autoComplete="email"
                  maxLength={254}
                  name="email"
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="you@example.com"
                  required
                  type="email"
                  value={address}
                />
              )}
            </Field.Control>
          </Field>
          <Field required>
            <Field.Top><Field.Label>Your name</Field.Label></Field.Top>
            <Field.Control>
              {(props) => (
                <Input
                  {...props}
                  className="min-h-11"
                  disabled={busy}
                  autoComplete="name"
                  maxLength={100}
                  name="name"
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Full name"
                  required
                  value={name}
                />
              )}
            </Field.Control>
          </Field>
        </>
      )}
      {error ? <p className="text-sm text-destructive" role="alert">{error}</p> : null}
      <Button
        appearance="solid"
        className="min-h-11 w-full"
        disabled={busy}
        size="lg"
        startIcon={<Mail className="size-4" />}
        type="submit"
        variant="primary"
      >
        {sent ? (busy ? "Verifying…" : "Verify and sign in") : (busy ? "Sending…" : "Email me a code")}
      </Button>
      {sent ? (
        <Button
          appearance="ghost"
          className="min-h-11"
          disabled={busy}
          onClick={() => { setSent(false); setError(""); }}
          type="button"
          variant="secondary"
        >
          Change email or request another code
        </Button>
      ) : null}
    </form>
  );
}
