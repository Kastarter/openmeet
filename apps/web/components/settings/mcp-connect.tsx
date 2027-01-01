"use client";

import { WorkspaceContext } from "@/components/connect/team-session";
import { useContext, useMemo, useState, useTransition } from "react";
import {
  Badge,
  Button,
  Checkbox,
  CodeBlock,
  CopyField,
  Input,
  SegmentedControl,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  toast,
} from "@openmeet/ui";
import { ExternalLink, KeyRound } from "lucide-react";
import {
  createPersonalTokenAction,
  type CreatePersonalTokenResult,
} from "@/app/(portal)/settings/agents/actions";
import {
  MCP_TOKEN_ENV,
  mcpClientGuides,
  type McpAuthMode,
  type McpClientGuide,
} from "@/components/agents/agent-snippets";
import {
  DEFAULT_PERSONAL_TOKEN_DAYS,
  DEFAULT_PERSONAL_TOKEN_SCOPES,
  PERSONAL_TOKEN_LIFETIME_DAYS,
  PERSONAL_TOKEN_SCOPES,
} from "@/lib/agent-gateway/personal-token-options";
import { AGENT_SCOPE_DETAILS } from "@/lib/agent-gateway/scopes";

function ClientGuide({ guide }: { guide: McpClientGuide }) {
  return (
    <div className="flex flex-col gap-3 pt-3">
      <ol className="flex list-decimal flex-col gap-1 ps-5 text-sm text-secondary-foreground marker:text-muted-foreground">
        {guide.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      {guide.install ? (
        <div>
          <Button
            appearance="outline"
            className="min-h-11"
            nativeButton={false}
            render={<a href={guide.install.href} />}
            size="sm"
            startIcon={<ExternalLink aria-hidden="true" className="size-4" />}
            variant="secondary"
          >
            {guide.install.label}
          </Button>
        </div>
      ) : null}
      {guide.blocks.map((block) => (
        <CodeBlock
          key={block.title}
          samples={[{ code: block.code, id: block.title, label: block.title }]}
          title={block.title}
        />
      ))}
    </div>
  );
}

/**
 * Per-client connection steps with the server's real URL. OAuth is the
 * default; "Personal token" switches every snippet to read $OPENMEET_TOKEN.
 */
export function McpClientConnect({
  canCreateTokens,
  resourceUrl,
}: {
  canCreateTokens: boolean;
  resourceUrl: string;
}) {
  const [mode, setMode] = useState<McpAuthMode>("oauth");
  const [client, setClient] = useState<McpClientGuide["id"]>("claude-code");
  const guides = useMemo(() => mcpClientGuides(resourceUrl, mode), [mode, resourceUrl]);

  return (
    <div className="flex flex-col gap-3" dir="ltr">
      <SegmentedControl<McpAuthMode>
        aria-label="How the client signs in"
        fullWidth
        onValueChange={setMode}
        options={[
          { label: "Sign in with OAuth", value: "oauth" },
          { label: "Personal token", value: "token" },
        ]}
        value={mode}
      />
      <p className="text-sm text-secondary-foreground">
        {mode === "oauth"
          ? "Recommended. The client opens a browser, you approve exactly what it may do, and it stays signed in."
          : canCreateTokens
            ? `For CI, scripts and clients without a browser. Create a token under Personal access tokens below and export it as ${MCP_TOKEN_ENV}.`
            : `For CI, scripts and clients without a browser. Create a token in Settings > Agent connections and export it as ${MCP_TOKEN_ENV}.`}
      </p>
      <Tabs onValueChange={(value) => setClient(value as McpClientGuide["id"])} value={client}>
        <div className="min-w-0 overflow-x-auto">
          <TabsList aria-label="MCP client" className="gap-4" size="sm" variant="bordered">
            {guides.map((guide) => (
              <TabsTrigger key={guide.id} value={guide.id}>
                {guide.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {guides.map((guide) => (
          <TabsContent key={guide.id} value={guide.id}>
            <ClientGuide guide={guide} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

type CreatedToken = Extract<CreatePersonalTokenResult, { ok: true }>;

/** Create a personal access token; the raw token is shown once. */
export function PersonalTokenForm() {
  const expected = useContext(WorkspaceContext);
  const [name, setName] = useState("");
  const [days, setDays] = useState<string>(String(DEFAULT_PERSONAL_TOKEN_DAYS));
  const [scopes, setScopes] = useState<Set<string>>(() => new Set(DEFAULT_PERSONAL_TOKEN_SCOPES));
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<CreatedToken | null>(null);
  const [pending, startTransition] = useTransition();

  if (created) {
    return (
      <div className="flex flex-col gap-3" dir="ltr">
        <p className="rounded-xl border border-warning/30 bg-warning/15 px-4 py-3 text-sm text-foreground" role="status">
          Copy <strong>{created.name}</strong> now. It is not shown again. It expires{" "}
          {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(created.expiresAt))}.
        </p>
        <CopyField label="Personal token" value={created.token} />
        <CodeBlock
          samples={[{ code: `export ${MCP_TOKEN_ENV}=${created.token}`, id: "export", label: "Shell" }]}
          title="Shell"
        />
        <div>
          <Button appearance="outline" className="min-h-11" onClick={() => setCreated(null)} size="sm" variant="secondary">
            Done
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setError(null);
        startTransition(async () => {
          const result = await createPersonalTokenAction({ days: Number(days), expected, name, scopes: [...scopes] });
          if (result.ok) {
            setCreated(result);
            setName("");
            toast.success("Token created");
          } else {
            setError(result.message);
          }
        });
      }}
    >
      <Input
        autoComplete="off"
        label="Name"
        maxLength={60}
        onChange={(event) => setName(event.currentTarget.value)}
        placeholder="Claude Code on my laptop"
        required
        value={name}
      />
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium text-foreground">Permissions</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {PERSONAL_TOKEN_SCOPES.map((scope) => {
            const detail = AGENT_SCOPE_DETAILS[scope];
            return (
              <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg px-1 py-1.5" key={scope}>
                <Checkbox
                  checked={scopes.has(scope)}
                  className="mt-0.5"
                  onCheckedChange={(checked: boolean) =>
                    setScopes((current) => {
                      const next = new Set(current);
                      if (checked) next.add(scope);
                      else next.delete(scope);
                      return next;
                    })
                  }
                />
                <span className="min-w-0 text-sm text-foreground">
                  {detail.label}
                  {detail.write ? (
                    <Badge className="ms-2 align-middle" color="warning" size="sm" variant="soft">
                      Write
                    </Badge>
                  ) : null}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-foreground" id="personal-token-lifetime">
          Expires after
        </span>
        <SegmentedControl<string>
          aria-labelledby="personal-token-lifetime"
          onValueChange={setDays}
          options={PERSONAL_TOKEN_LIFETIME_DAYS.map((value) => ({ label: `${value} days`, value: String(value) }))}
          value={days}
        />
      </div>
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <div>
        <Button
          className="min-h-11"
          disabled={!name.trim() || scopes.size === 0}
          loading={pending}
          size="sm"
          startIcon={<KeyRound aria-hidden="true" className="size-4" />}
          type="submit"
          variant="primary"
        >
          Create token
        </Button>
      </div>
    </form>
  );
}
