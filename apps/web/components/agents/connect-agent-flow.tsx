"use client";

import { AgentAvatar, Button, Input, StepList, Textarea, toast } from "@openmeet/ui";
import { ArrowLeft, ArrowRight, BookOpen, Upload } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { agentsApi } from "@/components/agents/agents-api";
import { AGENTS_DOCS_URL } from "@/components/agents/agent-snippets";
import { CredentialsPanel, EventPicker, ScopePicker, TestEventPanel } from "@/components/agents/webhook-dev-tools";
import { PageChrome } from "@/components/connect/app-layout";
import {
  AGENT_AVATAR_COLORS,
  AGENT_LIMITS,
  type AgentAvatarColor,
  type AgentIssuedSecretsDto,
  type AgentWebhookEventId,
  type AgentWebhookOptionalScope,
} from "@/lib/agents/catalog";

const STEPS = ["Profile", "Endpoint", "Events", "Scopes", "Credentials"];

export function readAvatarImage(file: File) {
  return new Promise<string>((resolve, reject) => {
    if (!/^image\/(png|jpeg|webp|gif)$/.test(file.type)) {
      reject(new Error("Use a PNG, JPEG, WebP or GIF image."));
      return;
    }
    if (file.size > 300 * 1024) {
      reject(new Error("Avatar images can be up to 300 KB."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("The image could not be read."));
    reader.readAsDataURL(file);
  });
}

export function AvatarPicker({
  color,
  image,
  name,
  onColorChange,
  onImageChange,
}: {
  color: AgentAvatarColor;
  image: string | null;
  name: string;
  onColorChange: (color: AgentAvatarColor) => void;
  onImageChange: (image: string | null) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="flex flex-wrap items-center gap-4">
      <AgentAvatar color={color} name={name || "Agent"} size="xl" src={image} />
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          <Button
            appearance="outline"
            className="min-h-9"
            onClick={() => input.current?.click()}
            size="sm"
            startIcon={<Upload className="size-4" />}
            variant="secondary"
          >
            Upload image
          </Button>
          {image ? (
            <Button appearance="ghost" className="min-h-9" onClick={() => onImageChange(null)} size="sm" variant="secondary">
              Remove image
            </Button>
          ) : null}
        </div>
        <div aria-label="Avatar color" className="flex flex-wrap gap-1" role="radiogroup">
          {AGENT_AVATAR_COLORS.map((option) => (
            <button
              aria-checked={color === option}
              aria-label={option}
              className="flex size-9 items-center justify-center rounded-lg hover:bg-surface-2 pointer-coarse:size-11"
              key={option}
              onClick={() => onColorChange(option)}
              role="radio"
              type="button"
            >
              <span
                className="size-5 rounded-md ring-offset-2 ring-offset-card data-[on=true]:ring-2 data-[on=true]:ring-foreground/60"
                data-on={color === option}
                style={{ backgroundColor: `var(--agent-${option})` }}
              />
            </button>
          ))}
        </div>
      </div>
      <input
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="sr-only"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (!file) return;
          readAvatarImage(file)
            .then(onImageChange)
            .catch((error: Error) => toast.error(error.message));
        }}
        ref={input}
        tabIndex={-1}
        type="file"
      />
    </div>
  );
}

function StepCard({ children, description, title }: { children: ReactNode; description: ReactNode; title: string }) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
      <div>
        <h2 className="text-[15px] font-semibold text-foreground">{title}</h2>
        <p className="mt-0.5 text-sm text-secondary-foreground">{description}</p>
      </div>
      {children}
    </section>
  );
}

/**
 * Bring your own agent: profile, endpoint, events and scopes, then the
 * one-time credentials with snippets and a test event.
 */
export function ConnectAgentFlow({ origin }: { origin: string }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [avatarColor, setAvatarColor] = useState<AgentAvatarColor>("blue");
  const [avatarDataUri, setAvatarDataUri] = useState<string | null>(null);
  const [webhookUrl, setWebhookUrl] = useState("");
  const [events, setEvents] = useState<AgentWebhookEventId[]>(["mention", "direct_message"]);
  const [scopes, setScopes] = useState<AgentWebhookOptionalScope[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<{ id: string; secrets: AgentIssuedSecretsDto } | null>(null);

  const next = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (step === 2 && events.length === 0) {
      setError("Pick at least one event.");
      return;
    }
    if (step < 3) {
      setStep(step + 1);
      return;
    }
    setSubmitting(true);
    try {
      const result = await agentsApi.create({
        avatarColor,
        avatarDataUri,
        description,
        kind: "webhook",
        name,
        webhookEvents: events,
        webhookScopes: scopes,
        webhookUrl,
      });
      setCreated({ id: result.agent.id, secrets: result.secrets });
      setStep(4);
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "The agent could not be created.";
      setError(message);
      // Send the person back to the field the server rejected.
      if (/url/i.test(message)) setStep(1);
      else if (/name/i.test(message)) setStep(0);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl min-w-0 flex-col gap-4">
      <PageChrome
        header={
          <div>
            <h1 className="text-display-xs font-semibold tracking-tight text-foreground">Connect your agent</h1>
            <p className="mt-1 text-sm text-secondary-foreground">
              Run your agent anywhere. OpenMeet sends it signed events and it replies through the API.
            </p>
          </div>
        }
        headerActions={
          <Button
            appearance="ghost"
            className="hidden text-foreground md:inline-flex"
            nativeButton={false}
            render={<a href={AGENTS_DOCS_URL} rel="noreferrer" target="_blank" />}
            size="sm"
            startIcon={<BookOpen className="size-4" />}
            variant="secondary"
          >
            Developer guide
          </Button>
        }
        pageTitle="Agents & apps"
      />

      <StepList current={step} steps={STEPS} />

      {step === 4 && created ? (
        <>
          <StepCard description="Your agent uses these to get a token and to check that events come from OpenMeet." title="Credentials">
            <CredentialsPanel origin={origin} secrets={created.secrets} />
          </StepCard>
          <StepCard description="Start your agent, then check that OpenMeet can reach it." title="Send a test event">
            <TestEventPanel agentId={created.id} />
          </StepCard>
          <div className="flex flex-wrap justify-end gap-2">
            <Button onClick={() => router.replace(`/agents/${created.id}`)}>I saved the secrets, open the agent</Button>
          </div>
        </>
      ) : (
        <form className="flex flex-col gap-4" noValidate={step !== 1} onSubmit={(event) => void next(event)}>
          {step === 0 ? (
            <StepCard description="How the agent appears in chat." title="Profile">
              <AvatarPicker
                color={avatarColor}
                image={avatarDataUri}
                name={name}
                onColorChange={setAvatarColor}
                onImageChange={setAvatarDataUri}
              />
              <Input
                autoFocus
                label="Name"
                maxLength={AGENT_LIMITS.nameMax}
                onChange={(event) => setName(event.currentTarget.value)}
                placeholder="Release bot"
                required
                value={name}
              />
              <Textarea
                bottomRight={`${description.length}/${AGENT_LIMITS.descriptionMax}`}
                label="Description"
                maxLength={AGENT_LIMITS.descriptionMax}
                onChange={(event) => setDescription(event.currentTarget.value)}
                placeholder="What it helps with, in a sentence"
                rows={2}
                topRight="Optional"
                value={description}
              />
            </StepCard>
          ) : null}
          {step === 1 ? (
            <StepCard
              description="OpenMeet POSTs JSON events here, signed with your signing secret. Use https in production."
              title="Endpoint"
            >
              <Input
                autoFocus
                label="Event URL"
                onChange={(event) => setWebhookUrl(event.currentTarget.value)}
                placeholder="https://agent.example.com/openmeet/events"
                required
                type="url"
                value={webhookUrl}
              />
              <p className="text-xs text-muted-foreground">
                Developing locally? Run the agent on your machine and expose it with a tunnel such as{" "}
                <code className="font-mono">cloudflared</code> or <code className="font-mono">ngrok</code>.
              </p>
            </StepCard>
          ) : null}
          {step === 2 ? (
            <StepCard description="The agent only hears about conversations it was added to." title="Events">
              <EventPicker onChange={setEvents} value={events} />
            </StepCard>
          ) : null}
          {step === 3 ? (
            <StepCard description="What the agent's access token can do. You can change this later." title="Scopes">
              <ScopePicker onChange={setScopes} value={scopes} />
            </StepCard>
          ) : null}

          {error ? (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2">
            {step === 0 ? (
              <Button
                appearance="ghost"
                className="text-foreground"
                nativeButton={false}
                render={<Link href="/agents" />}
                variant="secondary"
              >
                Cancel
              </Button>
            ) : (
              <Button
                appearance="ghost"
                className="text-foreground"
                onClick={() => {
                  setError(null);
                  setStep(step - 1);
                }}
                startIcon={<ArrowLeft className="size-4" />}
                variant="secondary"
              >
                Back
              </Button>
            )}
            <Button
              disabled={(step === 0 && !name.trim()) || (step === 1 && !webhookUrl.trim())}
              endIcon={step < 3 ? <ArrowRight className="size-4" /> : undefined}
              loading={submitting}
              type="submit"
            >
              {step < 3 ? "Continue" : "Create agent"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
