"use client";

import { useActionState } from "react";
import { AlertCircle, Lock } from "lucide-react";
import { Button, Card, Input } from "@openmeet/ui";

import { joinByMeetingIdAction, type JoinByIdState } from "../actions";

function Field({
  children,
  error,
  label,
}: {
  children: React.ReactNode;
  error?: string;
  label: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-secondary-foreground">{label}</span>
      {children}
      {error ? (
        <span
          className="flex items-center gap-1.5 text-sm text-destructive"
          role="alert"
        >
          <AlertCircle className="size-3.5 shrink-0" />
          {error}
        </span>
      ) : null}
    </div>
  );
}

export function JoinByIdForm({
  initialReference,
  initialStep,
  initialTitle,
}: {
  initialReference: string;
  initialStep: JoinByIdState["step"];
  initialTitle?: string;
}) {
  const [state, formAction, pending] = useActionState(joinByMeetingIdAction, {
    meetingTitle: initialTitle,
    reference: initialReference,
    step: initialStep,
  } satisfies JoinByIdState);

  if (state.step === "passcode") {
    return (
      <Card className="w-full max-w-md">
        <Card.Header>
          <Card.Title className="flex items-center gap-2 text-xl font-semibold tracking-tight">
            <Lock className="size-4 text-secondary-foreground" />
            Passcode required
          </Card.Title>
          <Card.Description>
            {state.meetingTitle
              ? `${state.meetingTitle} is protected by a passcode.`
              : "This meeting is protected by a passcode."}
          </Card.Description>
        </Card.Header>
        <Card.Content>
          <form action={formAction} className="flex flex-col gap-6" noValidate>
            <input name="reference" type="hidden" value={state.reference ?? ""} />
            <Field error={state.error} label="Meeting passcode">
              <Input
                aria-invalid={Boolean(state.error)}
                aria-label="Meeting passcode"
                autoComplete="one-time-code"
                autoFocus
                name="passcode"
                placeholder="Enter the meeting passcode"
                type="password"
              />
            </Field>
            <div className="flex flex-col gap-3">
              <Button
                appearance="solid"
                disabled={pending}
                loading={pending}
                size="lg"
                type="submit"
                variant="primary"
              >
                Join meeting
              </Button>
            </div>
          </form>
        </Card.Content>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <Card.Header>
        <Card.Title className="text-xl font-semibold tracking-tight">
          Join a meeting
        </Card.Title>
        <Card.Description>
          Enter a meeting ID or paste an invite link to continue.
        </Card.Description>
      </Card.Header>
      <Card.Content>
        <form action={formAction} className="flex flex-col gap-6" noValidate>
          <Field error={state.error} label="Meeting ID or link">
            <Input
              aria-invalid={Boolean(state.error)}
              aria-label="Meeting ID or link"
              autoFocus
              defaultValue={state.reference ?? initialReference}
              name="reference"
              placeholder="Paste a link or enter the meeting ID"
            />
          </Field>
          <Button
            appearance="solid"
            disabled={pending}
            loading={pending}
            size="lg"
            type="submit"
            variant="primary"
          >
            Continue
          </Button>
        </form>
      </Card.Content>
    </Card>
  );
}
