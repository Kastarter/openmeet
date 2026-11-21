"use client";

import {
  AgentAvatar,
  AlertDialog,
  AppBadge,
  Badge,
  Button,
  PermissionList,
  toast,
  type PermissionListItem,
} from "@openmeet/ui";
import {
  Archive,
  ArrowLeft,
  CalendarClock,
  CheckSquare,
  Globe,
  Hash,
  ListChecks,
  MessageSquare,
  NotebookText,
  Power,
  Search,
  Send,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { AddToConversationDialog } from "@/components/agents/add-to-conversation-dialog";
import { agentAvatarUrl, agentsApi } from "@/components/agents/agents-api";
import { PageChrome } from "@/components/connect/app-layout";
import { AGENT_TOOL_INFO, type AgentDetailDto, type AgentToolId } from "@/lib/agents/catalog";

const TOOL_ICONS: Record<AgentToolId, ReactNode> = {
  calendar: <CalendarClock />,
  meetings: <ListChecks />,
  notes: <NotebookText />,
  post_message: <Send />,
  search_messages: <Search />,
  todos: <CheckSquare />,
};

function Section({ children, title, description }: { children: ReactNode; description?: ReactNode; title: string }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
      <h2 className="text-[15px] font-semibold text-foreground">{title}</h2>
      {description ? <p className="mt-0.5 text-sm text-secondary-foreground">{description}</p> : null}
      <div className="mt-4">{children}</div>
    </section>
  );
}

/**
 * The page people who did not build an agent see: what it does, what it may
 * do with their data, and where it sends it. They allow access here before
 * the agent can use their OpenMeet data. Admins can also turn it off.
 */
export function AgentOverview({ agent: initial }: { agent: AgentDetailDto }) {
  const router = useRouter();
  const [agent, setAgent] = useState(initial);
  const [busy, setBusy] = useState<"allow" | "message" | "revoke" | "toggle" | null>(null);
  const [installOpen, setInstallOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const published = agent.status === "published";
  const { access } = agent;

  const run = async (kind: NonNullable<typeof busy>, task: () => Promise<void>) => {
    setBusy(kind);
    try {
      await task();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong. Try again.");
    } finally {
      setBusy(null);
    }
  };

  const items: PermissionListItem[] = [
    ...access.dataTools.map((tool) => ({
      description: AGENT_TOOL_INFO[tool].description,
      icon: TOOL_ICONS[tool],
      id: tool,
      title: AGENT_TOOL_INFO[tool].label,
    })),
    ...(access.postsMessages
      ? [{
          description: "Only in the conversation where you ask it.",
          icon: <Send />,
          id: "post_message",
          title: "Post messages",
        }]
      : []),
    ...access.outsideServers.map((server, index) => ({
      description: "Gets your question and the recent conversation. Once it has read your OpenMeet data for a request, it cannot call these tools again for that request.",
      icon: <Globe />,
      id: `server-${index}`,
      title: `Uses tools on ${server.host || server.name}`,
    })),
  ];

  const needsAllow = access.state === "needed" || access.state === "update_needed";
  const statusLine =
    access.state === "allowed"
      ? "You allowed this agent to use your data."
      : access.state === "update_needed"
        ? "The agent now asks for more than you allowed. Review and allow again so it can answer you."
        : access.state === "needed"
          ? "It asks before it uses any of your data. Nothing is shared until you allow it."
          : "This agent does not read your OpenMeet data.";

  const actions = (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        appearance="ghost"
        className="text-foreground"
        nativeButton={false}
        render={<Link href="/agents" />}
        size="sm"
        startIcon={<ArrowLeft className="size-4" />}
        variant="secondary"
      >
        All agents
      </Button>
      {published ? (
        <>
          <Button
            loading={busy === "message"}
            onClick={() =>
              void run("message", async () => {
                const { roomId } = await agentsApi.openConversation(agent.id);
                router.push(`/chat?room=${encodeURIComponent(roomId)}`);
              })
            }
            size="sm"
            startIcon={<MessageSquare className="size-4" />}
          >
            Message
          </Button>
          <Button
            appearance="outline"
            onClick={() => setInstallOpen(true)}
            size="sm"
            startIcon={<Hash className="size-4" />}
            variant="secondary"
          >
            Add to channel
          </Button>
        </>
      ) : null}
    </div>
  );

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <PageChrome
        header={
          <div className="flex min-w-0 items-center gap-3">
            <AgentAvatar color={agent.avatarColor} name={agent.name} size="lg" src={agentAvatarUrl(agent)} />
            <div className="min-w-0">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <h1 className="truncate text-display-xs font-semibold tracking-tight text-foreground">{agent.name}</h1>
                <AppBadge>{agent.kind === "webhook" ? "External" : "Agent"}</AppBadge>
                {!published ? (
                  <Badge color="warning" size="sm" variant="soft">
                    Off
                  </Badge>
                ) : null}
              </div>
              <p className="mt-0.5 truncate text-sm text-secondary-foreground">
                {agent.createdByName ? `By ${agent.createdByName}` : "Workspace agent"}
              </p>
            </div>
          </div>
        }
        headerActions={<div className="hidden md:block">{actions}</div>}
        pageTitle="Agents & apps"
      />
      <div className="md:hidden">{actions}</div>

      <div className="flex max-w-3xl min-w-0 flex-col gap-4">
        <Section title="About">
          <p className="text-sm whitespace-pre-wrap text-foreground">
            {agent.description || (agent.kind === "webhook" ? "External agent reached through a webhook." : "No description yet.")}
          </p>
          {agent.kind === "webhook" ? (
            <p className="mt-2 text-sm text-secondary-foreground">
              Messages you send it, and recent messages around them, go to a service run by its creator.
            </p>
          ) : null}
        </Section>

        {agent.kind === "nocode" ? (
          <Section description={statusLine} title="Access to your data">
            {items.length ? <PermissionList aria-label="What this agent can do" items={items} /> : null}
            {access.dataTools.length ? (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                {needsAllow ? (
                  <Button
                    disabled={!published}
                    loading={busy === "allow"}
                    onClick={() =>
                      void run("allow", async () => {
                        setAgent((await agentsApi.allowAccess(agent.id)).agent);
                        toast.success(`${agent.name} can now use your data when you ask it.`);
                      })
                    }
                    size="sm"
                    startIcon={<ShieldCheck className="size-4" />}
                  >
                    {access.state === "update_needed" ? "Allow updated access" : "Allow access"}
                  </Button>
                ) : null}
                {access.state === "allowed" || access.state === "update_needed" ? (
                  <Button
                    appearance="outline"
                    loading={busy === "revoke"}
                    onClick={() =>
                      void run("revoke", async () => {
                        setAgent((await agentsApi.revokeAccess(agent.id)).agent);
                        toast.success("Access withdrawn");
                      })
                    }
                    size="sm"
                    variant="secondary"
                  >
                    Withdraw access
                  </Button>
                ) : null}
                <p className="min-w-0 flex-1 basis-56 text-xs text-muted-foreground">
                  It acts as you and sees only what you can see. It answers only in the conversation where you ask it.
                </p>
              </div>
            ) : null}
          </Section>
        ) : null}

        {agent.canModerate ? (
          <Section
            description="As an admin you can turn this agent off or remove it. Only its creator can change how it works."
            title="Admin"
          >
            <div className="flex flex-wrap gap-2">
              {published ? (
                <Button
                  appearance="outline"
                  loading={busy === "toggle"}
                  onClick={() =>
                    void run("toggle", async () => {
                      setAgent((await agentsApi.publish(agent.id, false)).agent);
                      toast.success(`${agent.name} is turned off`);
                    })
                  }
                  size="sm"
                  startIcon={<Power className="size-4" />}
                  variant="secondary"
                >
                  Turn off
                </Button>
              ) : null}
              <Button
                appearance="outline"
                onClick={() => setArchiveOpen(true)}
                size="sm"
                startIcon={<Archive className="size-4" />}
                variant="destructive"
              >
                Remove agent
              </Button>
            </div>
          </Section>
        ) : null}
      </div>

      <AddToConversationDialog agent={agent} onInstalled={(next) => setAgent(next)} onOpenChange={setInstallOpen} open={installOpen} />
      <AlertDialog onOpenChange={setArchiveOpen} open={archiveOpen}>
        <AlertDialog.Popup size="sm">
          <AlertDialog.Header>
            <AlertDialog.Title>Remove {agent.name}?</AlertDialog.Title>
            <AlertDialog.Description>
              It leaves every conversation and stops answering. This cannot be undone.
            </AlertDialog.Description>
          </AlertDialog.Header>
          <AlertDialog.Footer>
            <AlertDialog.Cancel appearance="outline" shape="rounded" size="md" variant="secondary">
              Cancel
            </AlertDialog.Cancel>
            <Button
              onClick={() =>
                agentsApi
                  .archive(agent.id)
                  .then(() => {
                    toast.success(`${agent.name} removed`);
                    router.replace("/agents");
                  })
                  .catch((error: Error) => toast.error(error.message))
              }
              variant="destructive"
            >
              Remove
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Popup>
      </AlertDialog>
    </div>
  );
}
