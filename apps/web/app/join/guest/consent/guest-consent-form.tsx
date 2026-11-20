"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Button, Card, Checkbox, Input } from "@openmeet/ui";
import { AlertCircle, Radio, Sparkles } from "lucide-react";

import { startGuestSessionAction, type GuestJoinState } from "../../actions";
import { guestFunnelQuery } from "../guest-links";

export function GuestConsentForm({
  aiNotesEnabled,
  inviteToken,
  meetingSlug,
  meetingSubtitle,
  name,
  recordingEnabled,
  requiresAccessCode,
}: {
  aiNotesEnabled: boolean;
  inviteToken: string | null;
  meetingSlug: string;
  meetingSubtitle: string;
  name: string;
  recordingEnabled: boolean;
  requiresAccessCode: boolean;
}) {
  const [state, formAction, pending] = useActionState<GuestJoinState, FormData>(
    startGuestSessionAction,
    {},
  );
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [agreedToCapture, setAgreedToCapture] = useState(false);

  // Only a meeting that will actually be captured asks for capture consent.
  const capturesContent = recordingEnabled || aiNotesEnabled;
  const canContinue = agreedToTerms && (!capturesContent || agreedToCapture);

  return (
    <Card className="w-full max-w-md">
      <Card.Header>
        <Card.Title className="text-xl font-semibold tracking-tight">
          Before you join
        </Card.Title>
        <Card.Description>{meetingSubtitle}</Card.Description>
      </Card.Header>
      <Card.Content className="flex flex-col gap-5">
        {recordingEnabled ? (
          <div className="flex items-start gap-2.5 rounded-lg bg-warning/10 px-3 py-2.5 text-sm text-secondary-foreground">
            <Radio aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warning" />
            The host records this meeting by default. By joining you consent to
            being recorded.
          </div>
        ) : null}

        {aiNotesEnabled ? (
          <div className="flex items-start gap-2.5 rounded-lg bg-primary/10 px-3 py-2.5 text-sm text-secondary-foreground">
            <Sparkles aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
            This meeting produces AI notes from a transcript of what is said.
          </div>
        ) : null}

        {!capturesContent ? (
          <div className="flex items-start gap-2.5 rounded-lg bg-secondary px-3 py-2.5 text-sm text-secondary-foreground">
            <Radio aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            Recording and AI notes are off for this meeting. The host can still
            turn them on during the call.
          </div>
        ) : null}

        <form action={formAction} className="flex flex-col gap-5" noValidate>
          <input name="name" type="hidden" value={name} />
          <input name="meeting" type="hidden" value={meetingSlug} />
          <input name="invite" type="hidden" value={inviteToken ?? ""} />

          <div className="flex flex-col gap-4">
            <label className="flex cursor-pointer items-start gap-3">
              <Checkbox
                checked={agreedToTerms}
                className="mt-0.5"
                onCheckedChange={(checked: boolean) => setAgreedToTerms(checked === true)}
              />
              <span className="text-sm text-secondary-foreground">
                I agree to the acceptable use and privacy terms for this
                meeting.
              </span>
            </label>

            {capturesContent ? (
              <label className="flex cursor-pointer items-start gap-3">
                <Checkbox
                  checked={agreedToCapture}
                  className="mt-0.5"
                  onCheckedChange={(checked: boolean) => setAgreedToCapture(checked === true)}
                />
                <span className="text-sm text-secondary-foreground">
                  {recordingEnabled
                    ? "I consent to my audio and video being recorded and transcribed for meeting notes."
                    : "I consent to what I say being transcribed for meeting notes."}
                </span>
              </label>
            ) : null}
          </div>

          {requiresAccessCode ? (
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-secondary-foreground">
                Team access code
                <span className="text-destructive"> *</span>
              </span>
              <Input
                aria-invalid={Boolean(state.fieldErrors?.accessCode)}
                aria-label="Team access code"
                autoComplete="one-time-code"
                name="accessCode"
                placeholder="Enter the access code from your invite"
                type="password"
              />
              {state.fieldErrors?.accessCode ? (
                <span className="text-sm text-destructive" role="alert">
                  {state.fieldErrors.accessCode}
                </span>
              ) : null}
            </div>
          ) : null}

          {state.error || state.fieldErrors?.name ? (
            <p
              className="flex items-start gap-1.5 text-sm text-destructive"
              role="alert"
            >
              <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
              {state.error ?? state.fieldErrors?.name}
            </p>
          ) : null}

          <div className="flex flex-col gap-3">
            <Button
              appearance="solid"
              disabled={!canContinue || pending}
              loading={pending}
              size="lg"
              type="submit"
              variant="primary"
            >
              Continue as {name}
            </Button>
            <Button
              appearance="ghost"
              nativeButton={false}
              render={
                <Link
                  href={`/join/guest/name${guestFunnelQuery({
                    invite: inviteToken,
                    meeting: meetingSlug,
                    name,
                  })}`}
                />
              }
              size="lg"
              variant="secondary"
            >
              Back
            </Button>
          </div>
        </form>
      </Card.Content>
    </Card>
  );
}
