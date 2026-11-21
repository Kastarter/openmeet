"use client";

import {
  AgentAvatar,
  AgentCard,
  AppBadge,
  Badge,
  BrandIcon,
  Button,
  Input,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  toast,
} from "@openmeet/ui";
import { Bot, Hash, Info, MessageSquare, Plug, Plus, Search, Settings2, Webhook } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AddToConversationDialog } from "@/components/agents/add-to-conversation-dialog";
import { agentAvatarUrl, agentsApi } from "@/components/agents/agents-api";
import { PageChrome } from "@/components/connect/app-layout";
import type { AgentSummaryDto } from "@/lib/agents/catalog";

type Filter = "all" | "mine" | "workspace";

export function AgentsDirectory() {
  const router = useRouter();
  const [agents, setAgents] = useState<AgentSummaryDto[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [installing, setInstalling] = useState<AgentSummaryDto | null>(null);
  const [opening, setOpening] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setAgents((await agentsApi.list()).agents);
      setError(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Agents could not be loaded.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return (agents ?? []).filter(
      (agent) =>
        !needle ||
        agent.name.toLocaleLowerCase().includes(needle) ||
        agent.description.toLocaleLowerCase().includes(needle),
    );
  }, [agents, query]);

  const message = async (agent: AgentSummaryDto) => {
    setOpening(agent.id);
    try {
      const { roomId } = await agentsApi.openConversation(agent.id);
      router.push(`/chat?room=${encodeURIComponent(roomId)}`);
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Could not open the conversation.");
      setOpening(null);
    }
  };

  const renderCard = (agent: AgentSummaryDto) => {
    const published = agent.status === "published";
    const channels = agent.installs.filter((install) => install.roomKind !== "direct");
    return (
      <AgentCard
        actions={
          <>
            {published ? (
              <>
                <Button
                  className="min-h-9"
                  loading={opening === agent.id}
                  onClick={() => void message(agent)}
                  size="sm"
                  startIcon={<MessageSquare className="size-4" />}
                >
                  Message
                </Button>
                <Button
                  appearance="outline"
                  className="min-h-9"
                  onClick={() => setInstalling(agent)}
                  size="sm"
                  startIcon={<Hash className="size-4" />}
                  variant="secondary"
                >
                  Add to channel
                </Button>
              </>
            ) : null}
            {agent.canEdit ? (
              <Button
                appearance={published ? "ghost" : "outline"}
                className="min-h-9 text-foreground"
                nativeButton={false}
                render={<Link href={`/agents/${agent.id}`} />}
                size="sm"
                startIcon={<Settings2 className="size-4" />}
                variant="secondary"
              >
                {published ? "Edit" : "Finish setup"}
              </Button>
            ) : (
              <Button
                appearance="ghost"
                className="min-h-9 text-foreground"
                nativeButton={false}
                render={<Link href={`/agents/${agent.id}`} />}
                size="sm"
                startIcon={<Info className="size-4" />}
                variant="secondary"
              >
                Details
              </Button>
            )}
          </>
        }
        avatar={
          <AgentAvatar color={agent.avatarColor} name={agent.name} size="lg" src={agentAvatarUrl(agent)} />
        }
        badges={
          <>
            <AppBadge>{agent.kind === "webhook" ? "External" : "Agent"}</AppBadge>
            {!published ? (
              <Badge color="warning" size="sm" variant="soft">
                Draft
              </Badge>
            ) : null}
            {agent.visibility === "private" ? (
              <Badge color="secondary" size="sm" variant="soft">
                Only you
              </Badge>
            ) : null}
          </>
        }
        description={agent.description || (agent.kind === "webhook" ? "External agent reached through a webhook." : "No description yet.")}
        key={agent.id}
        meta={[
          agent.createdByName ? `By ${agent.createdByName}` : null,
          channels.length ? `In ${channels.map((install) => `#${install.roomName}`).slice(0, 2).join(", ")}${channels.length > 2 ? ` and ${channels.length - 2} more` : ""}` : null,
        ]
          .filter(Boolean)
          .join(" · ")}
        title={agent.name}
      />
    );
  };

  const builtIn = (
    <AgentCard
      actions={
        <Button
          className="min-h-9"
          nativeButton={false}
          render={<Link href="/chat" />}
          size="sm"
          startIcon={<MessageSquare className="size-4" />}
        >
          Open
        </Button>
      }
      avatar={
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-soft-primary">
          <BrandIcon className="text-primary" icon="mark" size="md" />
        </span>
      }
      badges={<AppBadge>Built in</AppBadge>}
      description="Searches your messages, meetings and notes, drafts replies and emails, and finds meeting times. Asks before it sends anything."
      meta="Included with OpenMeet"
      title="OpenMeet AI"
    />
  );

  const grid = (filter: Filter) => {
    const list = visible.filter((agent) =>
      filter === "mine" ? agent.canEdit : filter === "workspace" ? agent.visibility === "workspace" && agent.status === "published" : true,
    );
    return (
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {filter === "all" && !query ? builtIn : null}
        {list.map(renderCard)}
        {agents && list.length === 0 && (filter !== "all" || query) ? (
          <div className="col-span-full rounded-2xl border border-dashed border-border px-4 py-10 text-center">
            <p className="text-sm font-medium text-foreground">
              {query ? "No agents match your search" : filter === "mine" ? "You have not built an agent yet" : "No shared agents yet"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Create an agent with instructions and tools, or connect one you already run.
            </p>
          </div>
        ) : null}
      </div>
    );
  };

  const headerButtons = (
  <div className="flex flex-wrap items-center gap-2">
    <Button
      appearance="outline"
      className="text-foreground"
      nativeButton={false}
      render={<Link href="/agents/new?kind=webhook" />}
      size="sm"
      startIcon={<Webhook className="size-4" />}
      variant="secondary"
    >
      Connect external agent
    </Button>
    <Button
      nativeButton={false}
      render={<Link href="/agents/new" />}
      size="sm"
      startIcon={<Plus className="size-4" />}
    >
      Create agent
    </Button>
  </div>
  );

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <PageChrome
        header={
          <div>
            <h1 className="text-display-xs font-semibold tracking-tight text-foreground">Agents & apps</h1>
            <p className="mt-1 text-sm text-secondary-foreground">
              Build agents that help in channels and direct messages, or connect agents you run yourself.
            </p>
          </div>
        }
        headerActions={<div className="hidden md:block">{headerButtons}</div>}
        pageTitle="Agents & apps"
      />

      {/* Under md the shell header is too narrow for these, so they sit in the page. */}
      <div className="md:hidden">{headerButtons}</div>

      {error ? (
        <div className="rounded-xl border border-destructive/30 bg-soft-destructive px-4 py-3 text-sm text-destructive" role="alert">
          {error}
        </div>
      ) : null}

      <Tabs defaultValue="all">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 max-w-full overflow-x-auto">
            <TabsList variant="boxed">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="mine">Built by you</TabsTrigger>
              <TabsTrigger value="workspace">Shared in workspace</TabsTrigger>
            </TabsList>
          </div>
          <div className="w-full sm:max-w-xs">
            <Input
              aria-label="Search agents"
              onChange={(event) => setQuery(event.currentTarget.value)}
              placeholder="Search agents"
              startIcon={<Search />}
              value={query}
            />
          </div>
        </div>
        {agents === null && !error ? (
          <p className="mt-6 text-sm text-muted-foreground">Loading agents…</p>
        ) : (
          <>
            <TabsContent className="mt-4" value="all">{grid("all")}</TabsContent>
            <TabsContent className="mt-4" value="mine">{grid("mine")}</TabsContent>
            <TabsContent className="mt-4" value="workspace">{grid("workspace")}</TabsContent>
          </>
        )}
      </Tabs>

      <section className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <Link
          className="flex min-h-11 items-start gap-3 rounded-2xl border border-border p-4 transition-colors hover:bg-surface-2"
          href="/agents/new"
        >
          <Bot aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
          <span>
            <span className="block text-sm font-semibold">Build without code</span>
            <span className="mt-0.5 block text-sm text-secondary-foreground">
              Write instructions, pick tools, add files and test it before you publish.
            </span>
          </span>
        </Link>
        <Link
          className="flex min-h-11 items-start gap-3 rounded-2xl border border-border p-4 transition-colors hover:bg-surface-2"
          href="/agents/new?kind=webhook"
        >
          <Webhook aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
          <span>
            <span className="block text-sm font-semibold">Bring your own agent</span>
            <span className="mt-0.5 block text-sm text-secondary-foreground">
              OpenMeet sends signed events to your endpoint. Your agent replies through the API.
            </span>
          </span>
        </Link>
        <Link
          className="flex min-h-11 items-start gap-3 rounded-2xl border border-border p-4 transition-colors hover:bg-surface-2"
          href="/settings/agents"
        >
          <Plug aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
          <span>
            <span className="block text-sm font-semibold">Use OpenMeet from AI clients</span>
            <span className="mt-0.5 block text-sm text-secondary-foreground">
              OpenMeet is an MCP server. Connect a desktop AI client with OAuth.
            </span>
          </span>
        </Link>
      </section>

      {installing ? (
        <AddToConversationDialog
          agent={installing}
          onInstalled={() => void load()}
          onOpenChange={(open) => !open && setInstalling(null)}
          open
        />
      ) : null}
    </div>
  );
}
