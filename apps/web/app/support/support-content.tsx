"use client";

import Link from "next/link";
import { Button, Card } from "@openmeet/ui";
import { BookOpen, Mail } from "lucide-react";
import { ConnectLogo } from "@/components/connect/connect-logo";
import { SUPPORT_EMAIL } from "@/lib/support-contact";

// Same operator-configured address the in-call "Contact support" action uses.
const SUPPORT_MAILTO = SUPPORT_EMAIL
  ? `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Support request")}`
  : null;

// The agent gateway serves an unauthenticated OpenAPI document describing every
// REST/MCP tool the portal exposes. It is the only public reference surface
// OpenMeet actually ships, so the "docs" action points at the real thing.
const API_REFERENCE_HREF = "/api/agent/v1/openapi.json";

const FAQS = [
  {
    answer:
      "Meeting rooms are private links, so you need to be signed in first — enter your name (email is optional) to continue as a guest, plus your team access code if your workspace asks for one. On the pre-join screen, allow camera and microphone access in the browser; you can still join with your initials if you leave both off. If the organizer turned on the waiting room you stay there until they admit you, and a meeting that has ended or been cancelled shows a closed-room page instead of the call.",
    question: "I can't join a meeting — what should I check?",
  },
  {
    answer:
      "Use Retry on the call screen: it rebuilds the media session in place without making you leave the meeting. If it keeps failing, use Contact support on that same screen, if your administrator has set up a support address. It opens an email prefilled with the failure code and connection diagnostics we need to reproduce it.",
    question: "The call screen says the connection failed. What now?",
  },
  {
    answer:
      "Finished recordings show up under Recordings. A recording stays at Processing while it uploads and is transcribed, then flips to Ready with playback and a link to the meeting. Recordings, transcripts and AI notes are only visible to the meeting organizer and the people who were invited.",
    question: "Where do my recordings go, and what does Processing mean?",
  },
  {
    answer:
      "AI notes are generated from the meeting transcript — live captions when they were running, otherwise the uploaded recording. Open the meeting's notes page: the organizer can switch the note template and Regenerate from there. If no transcript has landed yet the notes stay pending rather than failing, so check that the meeting produced captions or a recording first.",
    question: "My AI notes look wrong, or never arrived.",
  },
  {
    answer:
      "Yes — Settings holds your Recording and AI defaults, your default note template, AI notes language, working hours, email notification preference and your personal room link. Those defaults apply to new meetings you schedule; meetings that already exist keep the settings they were created with.",
    question: "Can I change the defaults for meetings I schedule?",
  },
];

export function SupportContent() {
  return (
    <div className="bg-app flex min-h-screen flex-col items-center justify-center gap-8 px-6 py-16">
      <div className="flex items-center gap-3 text-3xl font-semibold leading-none">
        <ConnectLogo className="size-8" />
        OpenMeet
      </div>

      <Card className="w-full max-w-lg">
        <Card.Header>
          <Card.Title className="text-xl font-semibold tracking-tight">
            How can we help?
          </Card.Title>
          <Card.Description>
            Get in touch with your support team, or browse the questions
            below.
          </Card.Description>
        </Card.Header>
        <Card.Content className="grid gap-3">
          {SUPPORT_MAILTO ? (
            <Button
              appearance="outline"
              nativeButton={false}
              render={<a href={SUPPORT_MAILTO} />}
              size="lg"
              variant="secondary"
            >
              <Mail className="size-4" />
              Email {SUPPORT_EMAIL}
            </Button>
          ) : null}
          <Button
            appearance="outline"
            nativeButton={false}
            render={
              <a
                href={API_REFERENCE_HREF}
                rel="noreferrer"
                target="_blank"
              />
            }
            size="lg"
            variant="secondary"
          >
            <BookOpen className="size-4" />
            Developer and agent API reference
          </Button>
        </Card.Content>
      </Card>

      <Card className="w-full max-w-lg">
        <Card.Header>
          <Card.Title className="text-base font-semibold">
            Frequently asked questions
          </Card.Title>
        </Card.Header>
        <Card.Content className="grid gap-4">
          {FAQS.map((faq) => (
            <div key={faq.question}>
              <p className="text-sm font-medium text-foreground">
                {faq.question}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-secondary-foreground">
                {faq.answer}
              </p>
            </div>
          ))}
        </Card.Content>
      </Card>

      <Link
        className="text-sm font-medium text-foreground hover:text-primary"
        href="/"
      >
        Back to OpenMeet
      </Link>
    </div>
  );
}
