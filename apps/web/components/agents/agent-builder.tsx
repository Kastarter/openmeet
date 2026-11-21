"use client";

import {
  AgentAvatar,
  AlertDialog,
  AppBadge,
  Badge,
  Button,
  FileDropzone,
  Input,
  OptionCard,
  SecretValue,
  SegmentedControl,
  Textarea,
  toast,
} from "@openmeet/ui";
import {
  Archive,
  ArrowLeft,
  CalendarClock,
  CheckSquare,
  FileText,
  Hash,
  ListChecks,
  MessageSquare,
  NotebookText,
  Plug,
  RefreshCw,
  Search,
  Send,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AddToConversationDialog } from "@/components/agents/add-to-conversation-dialog";
import { agentAvatarUrl, agentsApi } from "@/components/agents/agents-api";
import { AgentOverview } from "@/components/agents/agent-overview";
import { AgentTestChat } from "@/components/agents/agent-test-chat";
import { McpConnectionDialog } from "@/components/agents/mcp-connection-dialog";
import { SecretsDialog } from "@/components/agents/secrets-dialog";
import { PageChrome } from "@/components/connect/app-layout";
import {
  AGENT_AVATAR_COLORS,
  AGENT_LIMITS,
  AGENT_TOOL_IDS,
  AGENT_TOOL_INFO,
  type AgentAvatarColor,
  type AgentDetailDto,
  type AgentIssuedSecretsDto,
  type AgentModelTier,
  type AgentToolId,
  type AgentVisibility,
} from "@/lib/agents/catalog";

const TOOL_ICONS: Record<AgentToolId, ReactNode> = {
  calendar: <CalendarClock />,
  meetings: <ListChecks />,
  notes: <NotebookText />,
  post_message: <Send />,
  search_messages: <Search />,
  todos: <CheckSquare />,
};

const KNOWLEDGE_ACCEPT = ".txt,.md,.markdown,.csv,.json,.tsv,.yaml,.yml,.html,.pdf,.docx,.doc,.odt,.rtf,.pptx,.xlsx";

function Section({
  children,
  description,
  title,
  trailing,
}: {
  children: ReactNode;
  description?: ReactNode;
  title: string;
  trailing?: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1 basis-60">
          <h2 className="text-[15px] font-semibold text-foreground">{title}</h2>
          {description ? <p className="mt-0.5 text-sm text-secondary-foreground">{description}</p> : null}
        </div>
        {trailing}
      </div>
      {children}
    </section>
  );
}

type Draft = {
  avatarColor: AgentAvatarColor;
  avatarDataUri?: string | null;
  description: string;
  instructions: string;
  modelTier: AgentModelTier;
  name: string;
  tools: AgentToolId[];
  visibility: AgentVisibility;
  webhookUrl: string;
};

function draftFrom(agent: AgentDetailDto): Draft {
  return {
    avatarColor: agent.avatarColor,
    description: agent.description,
    instructions: agent.instructions,
    modelTier: agent.modelTier,
    name: agent.name,
    tools: agent.tools,
    visibility: agent.visibility,
    webhookUrl: agent.webhook?.url ?? "",
  };
}

function readImage(file: File) {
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

/* ------------------------------------------------------------------ create */

export function AgentCreateForm({ initialKind }: { initialKind: "nocode" | "webhook" }) {
  const router = useRouter();
  const [kind, setKind] = useState(initialKind);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [webhookUrl, setWebhookUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<{ id: string; secrets: AgentIssuedSecretsDto } | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const result = await agentsApi.create({
        description,
        kind,
        name,
        ...(kind === "nocode"
          ? { instructions: "", tools: ["search_messages", "meetings"] }
          : { webhookUrl }),
      });
      if (kind === "webhook") setCreated({ id: result.agent.id, secrets: result.secrets });
      else router.replace(`/agents/${result.agent.id}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The agent could not be created.");
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl min-w-0 flex-col gap-4">
      <PageChrome
        header={
          <div>
            <h1 className="text-display-xs font-semibold tracking-tight text-foreground">
              {kind === "webhook" ? "Connect an external agent" : "Create an agent"}
            </h1>
            <p className="mt-1 text-sm text-secondary-foreground">
              {kind === "webhook"
                ? "OpenMeet sends your endpoint a signed event when someone mentions or messages the agent."
                : "Start with a name. You add instructions, tools and files next, and test it before you publish."}
            </p>
          </div>
        }
        headerActions={
          <Button
            appearance="ghost"
            className="hidden text-foreground md:inline-flex"
            nativeButton={false}
            render={<Link href="/agents" />}
            size="sm"
            startIcon={<ArrowLeft className="size-4" />}
            variant="secondary"
          >
            Agents & apps
          </Button>
        }
        pageTitle="Agents & apps"
      />
      <form className="flex flex-col gap-4" onSubmit={(event) => void submit(event)}>
        <Section title="Type">
          <SegmentedControl
            aria-label="Agent type"
            onValueChange={setKind}
            options={[
              { description: "Instructions, OpenMeet tools, MCP servers and files. Runs in OpenMeet.", label: "Build without code", value: "nocode" },
              { description: "Your own service. Gets signed webhooks and replies through the API.", label: "External agent", value: "webhook" },
            ]}
            value={kind}
            variant="cards"
          />
        </Section>
        <Section title="Details">
          <div className="flex flex-col gap-4">
            <Input
              label="Name"
              maxLength={AGENT_LIMITS.nameMax}
              onChange={(event) => setName(event.currentTarget.value)}
              placeholder={kind === "webhook" ? "Release bot" : "Standup helper"}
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
            {kind === "webhook" ? (
              <Input
                description="OpenMeet POSTs JSON events here. Use https in production."
                label="Event URL"
                onChange={(event) => setWebhookUrl(event.currentTarget.value)}
                placeholder="https://agent.example.com/openmeet/events"
                required
                type="url"
                value={webhookUrl}
              />
            ) : null}
            {error ? <p className="text-sm text-destructive" role="alert">{error}</p> : null}
          </div>
        </Section>
        <div className="flex justify-end gap-2">
          <Button appearance="ghost" className="text-foreground" nativeButton={false} render={<Link href="/agents" />} variant="secondary">
            Cancel
          </Button>
          <Button loading={submitting} type="submit">
            {kind === "webhook" ? "Register agent" : "Create agent"}
          </Button>
        </div>
      </form>
      <SecretsDialog
        onClose={() => created && router.replace(`/agents/${created.id}`)}
        secrets={created?.secrets ?? null}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ edit */

export function AgentEditor({ agentId }: { agentId: string }) {
  const router = useRouter();
  const [agent, setAgent] = useState<AgentDetailDto | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [installOpen, setInstallOpen] = useState(false);
  const [mcpOpen, setMcpOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [secrets, setSecrets] = useState<AgentIssuedSecretsDto | null>(null);
  const [uploading, setUploading] = useState(false);
  const [busyConnection, setBusyConnection] = useState<string | null>(null);
  const avatarInput = useRef<HTMLInputElement>(null);

  const apply = useCallback((next: AgentDetailDto, resetDraft = false) => {
    setAgent(next);
    setDraft((current) => (resetDraft || !current ? draftFrom(next) : current));
  }, []);

  useEffect(() => {
    let cancelled = false;
    agentsApi
      .get(agentId)
      .then(({ agent: loaded }) => !cancelled && apply(loaded, true))
      .catch((error) => !cancelled && setLoadError(error instanceof Error ? error.message : "Agent not found."));
    return () => {
      cancelled = true;
    };
  }, [agentId, apply]);

  const dirty = useMemo(() => {
    if (!agent || !draft) return false;
    const saved = draftFrom(agent);
    return (
      draft.avatarDataUri !== undefined ||
      (Object.keys(saved) as Array<keyof Draft>).some(
        (key) => JSON.stringify(saved[key]) !== JSON.stringify(draft[key]),
      )
    );
  }, [agent, draft]);

  const save = useCallback(async () => {
    if (!agent || !draft) return false;
    if (!dirty) return true;
    setSaving(true);
    try {
      const { webhookUrl, avatarDataUri, ...rest } = draft;
      const body: Record<string, unknown> = {
        avatarColor: rest.avatarColor,
        description: rest.description,
        name: rest.name,
        visibility: rest.visibility,
        ...(agent.kind === "nocode"
          ? { instructions: rest.instructions, modelTier: rest.modelTier, tools: rest.tools }
          : { webhookUrl }),
        ...(avatarDataUri !== undefined ? { avatarDataUri } : {}),
      };
      const result = await agentsApi.update(agent.id, body);
      apply(result.agent, true);
      return true;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Changes could not be saved.");
      return false;
    } finally {
      setSaving(false);
    }
  }, [agent, apply, dirty, draft]);

  if (loadError) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <p className="text-sm font-medium">{loadError}</p>
        <Button className="mt-4 text-foreground" nativeButton={false} render={<Link href="/agents" />} variant="secondary">
          Back to agents
        </Button>
      </div>
    );
  }
  if (!agent || !draft) {
    return <p className="py-10 text-sm text-muted-foreground">Loading agent…</p>;
  }
  if (!agent.canEdit) return <AgentOverview agent={agent} />;

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((current) => (current ? { ...current, [key]: value } : current));
  const published = agent.status === "published";
  const avatarUrl =
    draft.avatarDataUri !== undefined ? draft.avatarDataUri : agentAvatarUrl(agent);
  const channels = agent.installs.filter((install) => install.roomKind !== "direct");

  const togglePublish = async () => {
    if (!(await save())) return;
    setPublishing(true);
    try {
      apply((await agentsApi.publish(agent.id, !published)).agent);
      toast.success(published ? "Agent unpublished" : `${agent.name} is live. Add it to a channel or message it.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update the agent.");
    } finally {
      setPublishing(false);
    }
  };

  const messageAgent = async () => {
    try {
      const { roomId } = await agentsApi.openConversation(agent.id);
      router.push(`/chat?room=${encodeURIComponent(roomId)}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not open the conversation.");
    }
  };

  const upload = async (files: File[]) => {
    if (!files.length) return;
    setUploading(true);
    try {
      let latest = agent;
      for (const file of files) {
        latest = (await agentsApi.uploadFile(agent.id, file)).agent;
      }
      apply(latest);
      toast.success(files.length === 1 ? `${files[0].name} added` : `${files.length} files added`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The file could not be added.");
    } finally {
      setUploading(false);
    }
  };

  const nocode = agent.kind === "nocode";
  const headerButtons = (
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
      <Button
        appearance="outline"
        disabled={!dirty}
        loading={saving}
        onClick={() => void save().then((ok) => ok && toast.success("Changes saved"))}
        size="sm"
        variant="secondary"
      >
        {dirty ? "Save changes" : "Saved"}
      </Button>
      <Button
        appearance={published ? "outline" : "solid"}
        loading={publishing}
        onClick={() => void togglePublish()}
        size="sm"
        variant={published ? "secondary" : "primary"}
      >
        {published ? "Unpublish" : "Publish"}
      </Button>
    </div>
  );

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <PageChrome
        header={
          <div className="flex min-w-0 items-center gap-3">
            <AgentAvatar color={draft.avatarColor} name={draft.name || agent.name} size="lg" src={avatarUrl} />
            <div className="min-w-0">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <h1 className="truncate text-display-xs font-semibold tracking-tight text-foreground">{agent.name}</h1>
                <AppBadge>{nocode ? "Agent" : "External"}</AppBadge>
                <Badge color={published ? "success" : "warning"} size="sm" variant="soft">
                  {published ? "Published" : "Draft"}
                </Badge>
              </div>
              <p className="mt-0.5 truncate text-sm text-secondary-foreground">
                {agent.botUsername ? `@${agent.botUsername}` : "Publish to give it a chat account"}
              </p>
            </div>
          </div>
        }
        headerActions={<div className="hidden md:block">{headerButtons}</div>}
        pageTitle="Agents & apps"
      />

      <div className="md:hidden">{headerButtons}</div>

      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex min-w-0 flex-col gap-4">
          <Section title="Profile">
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-4">
                <AgentAvatar color={draft.avatarColor} name={draft.name || "Agent"} size="xl" src={avatarUrl} />
                <div className="flex min-w-0 flex-col gap-2">
                  <div className="flex flex-wrap gap-2">
                    <Button
                      appearance="outline"
                      className="min-h-9"
                      onClick={() => avatarInput.current?.click()}
                      size="sm"
                      startIcon={<Upload className="size-4" />}
                      variant="secondary"
                    >
                      Upload image
                    </Button>
                    {avatarUrl ? (
                      <Button appearance="ghost" className="min-h-9" onClick={() => set("avatarDataUri", null)} size="sm" variant="secondary">
                        Remove image
                      </Button>
                    ) : null}
                  </div>
                  <div aria-label="Avatar color" className="flex flex-wrap gap-1" role="radiogroup">
                    {AGENT_AVATAR_COLORS.map((color) => (
                      <button
                        aria-checked={draft.avatarColor === color}
                        aria-label={color}
                        className="flex size-9 items-center justify-center rounded-lg hover:bg-surface-2"
                        key={color}
                        onClick={() => set("avatarColor", color)}
                        role="radio"
                        type="button"
                      >
                        <span
                          className="size-5 rounded-md ring-offset-2 ring-offset-card data-[on=true]:ring-2 data-[on=true]:ring-foreground/60"
                          data-on={draft.avatarColor === color}
                          style={{ backgroundColor: `var(--agent-${color})` }}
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
                    readImage(file)
                      .then((uri) => set("avatarDataUri", uri))
                      .catch((error: Error) => toast.error(error.message));
                  }}
                  ref={avatarInput}
                  tabIndex={-1}
                  type="file"
                />
              </div>
              <Input label="Name" maxLength={AGENT_LIMITS.nameMax} onChange={(event) => set("name", event.currentTarget.value)} required value={draft.name} />
              <Textarea
                bottomRight={`${draft.description.length}/${AGENT_LIMITS.descriptionMax}`}
                description="Shown in the directory and to the model."
                label="Description"
                maxLength={AGENT_LIMITS.descriptionMax}
                onChange={(event) => set("description", event.currentTarget.value)}
                rows={2}
                value={draft.description}
              />
            </div>
          </Section>

          {nocode ? (
            <>
              <Section
                description="Tell the agent what it is for, how to answer, and what to avoid. Write it like a brief for a new teammate."
                title="Instructions"
              >
                <Textarea
                  aria-label="Instructions"
                  bottomRight={`${draft.instructions.length}/${AGENT_LIMITS.instructionsMax}`}
                  maxLength={AGENT_LIMITS.instructionsMax}
                  onChange={(event) => set("instructions", event.currentTarget.value)}
                  placeholder={"You help the team run daily standups.\n- Ask each person for yesterday, today and blockers.\n- Summarize in three bullets."}
                  rows={9}
                  value={draft.instructions}
                />
              </Section>

              <Section title="Model">
                <SegmentedControl
                  aria-label="Model"
                  onValueChange={(value) => set("modelTier", value)}
                  options={[
                    { description: "Better reasoning and tool use. A little slower.", label: "Best quality", value: "quality" },
                    { description: "Quick answers for simple requests.", label: "Fastest", value: "fast" },
                  ]}
                  value={draft.modelTier}
                  variant="cards"
                />
              </Section>

              <Section
                description="OpenMeet tools run as the person who asked, so the agent sees only what they can see. Every call is in the audit log."
                title="Tools"
              >
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {AGENT_TOOL_IDS.map((tool) => (
                    <OptionCard
                      checked={draft.tools.includes(tool)}
                      description={AGENT_TOOL_INFO[tool].description}
                      icon={TOOL_ICONS[tool]}
                      key={tool}
                      onCheckedChange={(checked) =>
                        set("tools", checked ? [...draft.tools, tool] : draft.tools.filter((entry) => entry !== tool))
                      }
                      title={AGENT_TOOL_INFO[tool].label}
                    />
                  ))}
                </div>
              </Section>

              <Section
                description="Connect remote MCP servers to give the agent more tools."
                title="MCP servers"
                trailing={
                  <Button
                    appearance="outline"
                    className="min-h-9 shrink-0"
                    disabled={agent.mcpConnections.length >= AGENT_LIMITS.mcpConnections}
                    onClick={() => setMcpOpen(true)}
                    size="sm"
                    startIcon={<Plug className="size-4" />}
                    variant="secondary"
                  >
                    Connect
                  </Button>
                }
              >
                {agent.mcpConnections.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">
                    No servers connected.
                  </p>
                ) : (
                  <ul className="flex flex-col gap-2">
                    {agent.mcpConnections.map((connection) => (
                      <li className="rounded-xl border border-border p-3" key={connection.id}>
                        <div className="flex items-start gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                              {connection.name}
                              <Badge color={connection.lastError ? "destructive" : "success"} size="sm" variant="soft">
                                {connection.lastError ? "Error" : `${connection.tools.length} ${connection.tools.length === 1 ? "tool" : "tools"}`}
                              </Badge>
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                              {connection.url} · {connection.transport === "sse" ? "SSE" : "Streamable HTTP"}
                              {connection.authType !== "none" ? ` · ${connection.authType === "bearer" ? "Bearer token" : "OAuth"}` : ""}
                            </p>
                          </div>
                          <Button
                            appearance="ghost"
                            aria-label={`Refresh tools from ${connection.name}`}
                            className="min-h-9 min-w-9"
                            loading={busyConnection === connection.id}
                            onClick={() => {
                              setBusyConnection(connection.id);
                              agentsApi
                                .refreshMcp(agent.id, connection.id)
                                .then((result) => {
                                  apply(result.agent);
                                  if (result.error) toast.error(result.error);
                                  else toast.success("Tools refreshed");
                                })
                                .catch((error: Error) => toast.error(error.message))
                                .finally(() => setBusyConnection(null));
                            }}
                            size="sm"
                            variant="secondary"
                          >
                            <RefreshCw className="size-4" />
                          </Button>
                          <Button
                            appearance="ghost"
                            aria-label={`Disconnect ${connection.name}`}
                            className="min-h-9 min-w-9"
                            onClick={() =>
                              agentsApi
                                .removeMcp(agent.id, connection.id)
                                .then((result) => apply(result.agent))
                                .catch((error: Error) => toast.error(error.message))
                            }
                            size="sm"
                            variant="secondary"
                          >
                            <X className="size-4" />
                          </Button>
                        </div>
                        {connection.lastError ? (
                          <p className="mt-2 text-xs text-destructive">{connection.lastError}</p>
                        ) : connection.tools.length ? (
                          <ul className="mt-2 flex flex-wrap gap-1.5">
                            {connection.tools.map((tool) => (
                              <li className="rounded-full bg-surface-2 px-2 py-0.5 font-mono text-[11px] text-secondary-foreground" key={tool.name} title={tool.description}>
                                {tool.name}
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                )}
              </Section>

              <Section
                description="Files the agent can quote from. Text is extracted on upload; the most relevant passages are added to each request."
                title="Knowledge"
              >
                <div className="flex flex-col gap-3">
                  <FileDropzone
                    accept={KNOWLEDGE_ACCEPT}
                    disabled={uploading || agent.knowledgeFiles.length >= AGENT_LIMITS.knowledgeFiles}
                    files={[]}
                    hint={uploading ? "Reading the file…" : "Text, Markdown, CSV, JSON, PDF or Office documents, up to 5 MB each"}
                    maxSize={AGENT_LIMITS.knowledgeFileBytes}
                    multiple
                    onFilesChange={(files) => void upload(files)}
                    onReject={(rejections) =>
                      toast.error(rejections[0]?.reason === "size" ? "Files can be up to 5 MB." : "That file type is not supported.")
                    }
                    title="Drop files or browse"
                  />
                  {agent.knowledgeFiles.length ? (
                    <ul className="flex flex-col">
                      {agent.knowledgeFiles.map((file) => (
                        <li className="flex min-h-11 items-center gap-3 border-b border-border-subtle last:border-b-0" key={file.id}>
                          <FileText aria-hidden="true" className="size-4 shrink-0 text-secondary-foreground" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm">{file.fileName}</span>
                            <span className="block text-xs text-muted-foreground">
                              {file.textChars.toLocaleString()} characters of text
                            </span>
                          </span>
                          <Button
                            appearance="ghost"
                            aria-label={`Remove ${file.fileName}`}
                            className="min-h-9 min-w-9"
                            onClick={() =>
                              agentsApi
                                .removeFile(agent.id, file.id)
                                .then((result) => apply(result.agent))
                                .catch((error: Error) => toast.error(error.message))
                            }
                            size="sm"
                            variant="secondary"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </Section>
            </>
          ) : (
            <>
              <Section description="Where OpenMeet sends events for this agent." title="Endpoint">
                <div className="flex flex-col gap-3">
                  <Input
                    label="Event URL"
                    onChange={(event) => set("webhookUrl", event.currentTarget.value)}
                    type="url"
                    value={draft.webhookUrl}
                  />
                  {agent.webhook?.lastDeliveryAt ? (
                    <p className="text-sm text-secondary-foreground">
                      Last delivery {new Date(agent.webhook.lastDeliveryAt).toLocaleString()}:{" "}
                      <span className={agent.webhook.lastError ? "text-destructive" : "text-success"}>
                        {agent.webhook.lastError ?? `HTTP ${agent.webhook.lastStatus}`}
                      </span>
                    </p>
                  ) : (
                    <p className="text-sm text-muted-foreground">No events sent yet.</p>
                  )}
                </div>
              </Section>
              <Section
                description="Your agent exchanges these for an access token with the client credentials grant."
                title="API credentials"
                trailing={
                  <Button
                    appearance="outline"
                    className="min-h-9 shrink-0"
                    onClick={() =>
                      agentsApi
                        .rotate(agent.id)
                        .then((result) => setSecrets(result.secrets))
                        .catch((error: Error) => toast.error(error.message))
                    }
                    size="sm"
                    startIcon={<RefreshCw className="size-4" />}
                    variant="secondary"
                  >
                    Rotate secrets
                  </Button>
                }
              >
                <div className="flex flex-col gap-3">
                  {agent.oauthClientId ? <SecretValue label="Client ID" value={agent.oauthClientId} /> : null}
                  <p className="text-sm text-secondary-foreground">
                    Scopes: <code className="font-mono text-[13px]">agent-conversations:read agent-conversations:write</code>.
                    The client secret and signing secret were shown once. Rotating them stops the old ones right away.
                  </p>
                </div>
              </Section>
            </>
          )}

          <Section title="Who can use it">
            <SegmentedControl
              aria-label="Who can use it"
              onValueChange={(value) => set("visibility", value)}
              options={[
                { description: "Only you can message it or add it to conversations.", label: "Only you", value: "private" },
                { description: "Everyone in the workspace can find and add it.", label: "Workspace", value: "workspace" },
              ]}
              value={draft.visibility}
              variant="cards"
            />
          </Section>

          <Section
            description={published ? "Mention the agent in these conversations to ask it something." : "Publish the agent to add it to conversations."}
            title="Conversations"
            trailing={
              <div className="flex shrink-0 flex-wrap gap-2">
                <Button
                  appearance="outline"
                  className="min-h-9"
                  disabled={!published}
                  onClick={() => void messageAgent()}
                  size="sm"
                  startIcon={<MessageSquare className="size-4" />}
                  variant="secondary"
                >
                  Message
                </Button>
                <Button
                  className="min-h-9"
                  disabled={!published}
                  onClick={() => setInstallOpen(true)}
                  size="sm"
                  startIcon={<Hash className="size-4" />}
                >
                  Add to channel
                </Button>
              </div>
            }
          >
            {channels.length ? (
              <ul className="flex flex-col">
                {channels.map((install) => (
                  <li className="flex min-h-11 items-center gap-3 border-b border-border-subtle last:border-b-0" key={install.roomId}>
                    <Hash aria-hidden="true" className="size-4 shrink-0 text-secondary-foreground" />
                    <Link className="min-w-0 flex-1 truncate text-sm hover:underline" href={`/chat?room=${encodeURIComponent(install.roomId)}`}>
                      {install.roomName}
                    </Link>
                    <Button
                      appearance="ghost"
                      className="min-h-9"
                      onClick={() =>
                        agentsApi
                          .uninstall(agent.id, install.roomId)
                          .then((result) => apply(result.agent))
                          .catch((error: Error) => toast.error(error.message))
                      }
                      size="sm"
                      variant="secondary"
                    >
                      Remove
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-xl border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">
                Not in any channel yet.
              </p>
            )}
          </Section>

          <Section title="Archive">
            <div className="flex flex-wrap items-center gap-3">
              <p className="min-w-0 flex-1 basis-60 text-sm text-secondary-foreground">
                Removes the agent from every conversation and revokes its credentials. Messages it already posted stay.
              </p>
              <Button
                appearance="outline"
                className="min-h-9"
                onClick={() => setArchiveOpen(true)}
                size="sm"
                startIcon={<Archive className="size-4" />}
                variant="destructive"
              >
                Archive agent
              </Button>
            </div>
          </Section>
        </div>

        <div className="min-w-0 lg:sticky lg:top-0 lg:self-start">
          {nocode ? (
            <AgentTestChat
              agent={{ avatarColor: draft.avatarColor, avatarUrl, id: agent.id, name: draft.name || agent.name }}
              beforeSend={save}
            />
          ) : (
            <WebhookGuide agent={agent} />
          )}
        </div>
      </div>

      <AddToConversationDialog agent={agent} onInstalled={(next) => apply(next)} onOpenChange={setInstallOpen} open={installOpen} />
      {nocode ? <McpConnectionDialog agentId={agent.id} onAdded={(next) => apply(next)} onOpenChange={setMcpOpen} open={mcpOpen} /> : null}
      <SecretsDialog onClose={() => setSecrets(null)} secrets={secrets} />
      <AlertDialog onOpenChange={setArchiveOpen} open={archiveOpen}>
        <AlertDialog.Popup size="sm">
          <AlertDialog.Header>
            <AlertDialog.Title>Archive {agent.name}?</AlertDialog.Title>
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
                    toast.success(`${agent.name} archived`);
                    router.replace("/agents");
                  })
                  .catch((error: Error) => toast.error(error.message))
              }
              variant="destructive"
            >
              Archive
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Popup>
      </AlertDialog>
    </div>
  );
}

function WebhookGuide({ agent }: { agent: AgentDetailDto }) {
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const sample = JSON.stringify(
    {
      agent: { id: agent.id, name: agent.name, username: agent.botUsername },
      api: {
        baseUrl: `${origin}/api/agent/v1`,
        replyTool: "post_agent_message",
        tokenUrl: `${origin}/api/agent/oauth/token`,
      },
      conversation: { kind: "channel", name: "general", roomId: "…", threadId: null },
      message: { id: "…", sender: { name: "Alex Morgan" }, text: `@${agent.botUsername ?? "agent"} hello` },
      type: "agent.mention",
    },
    null,
    2,
  );
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
      <h2 className="text-[15px] font-semibold">How it works</h2>
      <ol className="flex list-decimal flex-col gap-2 ps-5 text-sm text-secondary-foreground">
        <li>Someone @mentions the agent in a channel, or sends it a direct message.</li>
        <li>
          OpenMeet POSTs the event to your URL with <code className="font-mono text-[12px]">X-OpenMeet-Signature: v1=…</code>, an
          HMAC-SHA256 of <code className="font-mono text-[12px]">timestamp + &quot;.&quot; + body</code> with your signing secret.
          Reject events older than five minutes.
        </li>
        <li>Your agent gets a token with the client credentials grant and calls <code className="font-mono text-[12px]">post_agent_message</code>.</li>
      </ol>
      <div>
        <p className="mb-1 text-xs font-medium text-secondary-foreground">Event</p>
        <pre className="max-h-64 overflow-auto rounded-xl bg-surface-2 p-3 font-mono text-[12px] leading-5">{sample}</pre>
      </div>
      <div>
        <p className="mb-1 text-xs font-medium text-secondary-foreground">Reply</p>
        <pre className="overflow-auto rounded-xl bg-surface-2 p-3 font-mono text-[12px] leading-5">{`POST ${origin}/api/agent/oauth/token
grant_type=client_credentials&client_id=…&client_secret=…

POST ${origin}/api/agent/v1/post_agent_message
Authorization: Bearer <access_token>
{"roomId": "…", "text": "Hi!", "threadId": null}`}</pre>
      </div>
    </section>
  );
}
