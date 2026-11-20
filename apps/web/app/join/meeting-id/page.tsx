import type { Metadata } from "next";
import Link from "next/link";

import { getCurrentUser } from "@/lib/auth";

import { JoinShell } from "../join-shell";
import {
  joinMeetingDisplayTitle,
  normalizeJoinReference,
  resolveJoinMeeting,
} from "../meeting-lookup";
import { JoinByIdForm } from "./join-by-id-form";

export const metadata: Metadata = {
  title: "Join a meeting | OpenMeet",
};

interface JoinByIdPageProps {
  searchParams: Promise<{
    locked?: string | string[];
    meeting?: string | string[];
  }>;
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function JoinByMeetingIdPage({
  searchParams,
}: JoinByIdPageProps) {
  const params = await searchParams;
  const reference = normalizeJoinReference(firstValue(params.meeting)) ?? "";
  const locked = firstValue(params.locked) === "1";

  // /join sends a passcode-protected meeting straight here, so the step and the
  // meeting name are resolved server-side rather than guessed by the client.
  let initialTitle: string | undefined;
  let startOnPasscode = false;

  if (locked && reference) {
    const user = await getCurrentUser();
    const meeting = await resolveJoinMeeting({ reference, user });

    if (meeting?.passcodeRequired) {
      startOnPasscode = true;
      initialTitle = joinMeetingDisplayTitle(meeting);
    }
  }

  return (
    <JoinShell
      footer={
        <Link
          className="text-sm font-medium text-foreground hover:text-primary"
          href="/"
        >
          Back to home
        </Link>
      }
    >
      <JoinByIdForm
        initialReference={reference}
        initialStep={startOnPasscode ? "passcode" : "id"}
        initialTitle={initialTitle}
      />
    </JoinShell>
  );
}
