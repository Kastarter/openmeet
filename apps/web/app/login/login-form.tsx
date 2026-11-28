"use client";

import { useActionState } from "react";
import { Button, Field, Input } from "@openmeet/ui";
import { UserRound } from "lucide-react";
import { loginAction } from "./actions";
import type { LoginFormState } from "@/lib/auth";

const initialState: LoginFormState = {
  errors: {},
  message: "",
};

function LoginInputField({
  autoComplete,
  defaultValue,
  error,
  label,
  name,
  placeholder,
  required = true,
  type = "text",
}: {
  autoComplete: string;
  defaultValue?: string;
  error?: string;
  label: string;
  name: string;
  placeholder: string;
  required?: boolean;
  type?: string;
}) {
  const state = error ? "destructive" : "default";

  return (
    <Field required={required} state={state}>
      <Field.Top>
        <Field.Label required={required}>{label}</Field.Label>
      </Field.Top>
      <Field.Control>
        {(controlProps) => (
          <Input
            {...controlProps}
            autoComplete={autoComplete}
            defaultValue={defaultValue}
            name={name}
            placeholder={placeholder}
            required={required}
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

export function LoginForm({
  nextPath = "/",
  requireAccessCode = false,
}: {
  nextPath?: string;
  requireAccessCode?: boolean;
}) {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="grid gap-4">
      <input name="next" type="hidden" value={nextPath} />
      <LoginInputField
        autoComplete="name"
        defaultValue={state.values?.name}
        error={state.errors?.name}
        label="Name"
        name="name"
        placeholder="Your name"
      />
      <LoginInputField
        autoComplete="email"
        defaultValue={state.values?.email}
        error={state.errors?.email}
        label="Email"
        name="email"
        placeholder="name@example.com"
        required={false}
        type="email"
      />
      {requireAccessCode ? (
        <LoginInputField
          autoComplete="off"
          error={state.errors?.accessCode}
          label="Team access code"
          name="accessCode"
          placeholder="Enter the code your team shared"
          type="password"
        />
      ) : null}
      {state.message ? (
        <p aria-live="polite" className="text-sm text-destructive" role="status">
          {state.message}
        </p>
      ) : null}
      <Button
        appearance="outline"
        className="w-full"
        loading={pending}
        size="lg"
        startIcon={requireAccessCode ? undefined : <UserRound />}
        type="submit"
        variant="secondary"
      >
        {/* With the team code this is how members (and the first admin) sign in. */}
        {requireAccessCode ? "Sign in" : "Join a meeting as guest"}
      </Button>
    </form>
  );
}
