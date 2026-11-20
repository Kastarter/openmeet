"use client";

import { useActionState } from "react";
import { Button, Field, Input } from "@openmeet/ui";
import { Building2, Code2 } from "lucide-react";
import {
  beginEntraSignIn,
  devLoginAction,
  type DevLoginFormState,
} from "./actions";

const initialDevState: DevLoginFormState = {
  errors: {},
  message: "",
};

function DevField({
  error,
  label,
  name,
  placeholder,
  type = "text",
}: {
  error?: string;
  label: string;
  name: string;
  placeholder: string;
  type?: string;
}) {
  const state = error ? "destructive" : "default";

  return (
    <Field required state={state}>
      <Field.Top>
        <Field.Label required>{label}</Field.Label>
      </Field.Top>
      <Field.Control>
        {(controlProps) => (
          <Input
            {...controlProps}
            autoComplete={type === "email" ? "email" : "name"}
            name={name}
            placeholder={placeholder}
            required
            state={state}
            type={type}
          />
        )}
      </Field.Control>
      {error ? (
        <Field.Bottom>
          <Field.Error>{error}</Field.Error>
        </Field.Bottom>
      ) : null}
    </Field>
  );
}

export function IdentityLoginOptions({
  identityError,
  nextPath,
  showDevLogin,
  showEntra,
}: {
  identityError?: string;
  nextPath: string;
  showDevLogin: boolean;
  showEntra: boolean;
}) {
  const [devState, devAction, devPending] = useActionState(
    devLoginAction,
    initialDevState,
  );

  if (!showEntra && !showDevLogin) {
    return null;
  }

  return (
    <section aria-label="Verified sign-in options" className="contents">
      {showEntra ? (
        <form action={beginEntraSignIn}>
          <input name="next" type="hidden" value={nextPath} />
          <Button
            appearance="solid"
            className="w-full"
            size="lg"
            startIcon={<Building2 className="size-4" />}
            type="submit"
            variant="primary"
          >
            Sign in with Microsoft
          </Button>
        </form>
      ) : null}

      {identityError ? (
        <p aria-live="polite" className="text-sm text-destructive" role="status">
          {identityError}
        </p>
      ) : null}

      {showDevLogin ? (
        <form
          action={devAction}
          className="grid gap-4 rounded-xl border border-border-subtle bg-card p-4 shadow-sm"
        >
          <input name="next" type="hidden" value={nextPath} />
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Code2 aria-hidden="true" className="size-4" />
            Developer sign-in
          </div>
          <DevField
            error={devState.errors?.name}
            label="Name"
            name="devName"
            placeholder="Your name"
          />
          <DevField
            error={devState.errors?.email}
            label="Email"
            name="devEmail"
            placeholder="name@example.com"
            type="email"
          />
          {devState.message ? (
            <p aria-live="polite" className="text-sm text-destructive" role="status">
              {devState.message}
            </p>
          ) : null}
          <Button
            className="w-full"
            loading={devPending}
            size="lg"
            type="submit"
          >
            Sign in as developer
          </Button>
        </form>
      ) : null}
    </section>
  );
}
