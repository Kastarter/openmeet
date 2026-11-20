"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Card, Input } from "@openmeet/ui";

import { guestFunnelQuery } from "../guest-links";

export function GuestNameForm({
  initialName,
  inviteToken,
  meetingSlug,
  meetingSubtitle,
}: {
  initialName: string;
  inviteToken: string | null;
  meetingSlug: string;
  meetingSubtitle: string;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | undefined>(undefined);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();

    if (trimmed.length < 2) {
      setError("Enter your name so the host knows who is joining.");
      return;
    }

    setError(undefined);
    router.push(
      `/join/guest/consent${guestFunnelQuery({
        invite: inviteToken,
        meeting: meetingSlug,
        name: trimmed,
      })}`,
    );
  }

  return (
    <Card className="w-full max-w-md">
      <Card.Header>
        <Card.Title className="text-xl font-semibold tracking-tight">
          Join as guest
        </Card.Title>
        <Card.Description>{meetingSubtitle}</Card.Description>
      </Card.Header>
      <Card.Content>
        <form className="flex flex-col gap-6" noValidate onSubmit={handleSubmit}>
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-secondary-foreground">
              Your name
              <span className="text-destructive"> *</span>
            </span>
            <Input
              aria-invalid={Boolean(error)}
              aria-label="Your name"
              autoFocus
              maxLength={80}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Sam Carter"
              value={name}
            />
            {error ? (
              <span className="text-sm text-destructive" role="alert">
                {error}
              </span>
            ) : null}
          </div>

          <div className="flex flex-col gap-3">
            <Button
              appearance="solid"
              size="lg"
              type="submit"
              variant="primary"
            >
              Continue
            </Button>
            <Button
              appearance="ghost"
              nativeButton={false}
              render={
                <Link
                  href={`/join/guest${guestFunnelQuery({
                    invite: inviteToken,
                    meeting: meetingSlug,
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
