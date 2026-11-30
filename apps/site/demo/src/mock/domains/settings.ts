// Settings: preferences, notes templates, account security, and the agent
// gateway lists (apps you approved, personal tokens, OAuth clients, audit).
// Server actions from app/(portal)/settings/actions.ts and
// settings/agents/actions.ts run here against the store.

import {
  normalizeCustomNotesTemplateInput,
  type CustomNotesTemplateInput,
  type StructuredNotesTemplate,
} from "@/lib/ai/templates";
import { AGENT_SCOPE_DETAILS, type AgentScope } from "@/lib/agent-gateway/scopes";
import type { AgentToolRow } from "./settings-tools";
import { db, newId } from "../db";
import { formValue, serverAction } from "../actions";
import { provide } from "../services";
import { navigate, refreshPage } from "../../router";
import { account } from "./profile";
import { DAY, HOUR, MINUTE } from "../story";

/** The example origin the docs use; the demo has no real gateway. */
export const GATEWAY_ORIGIN = "https://openmeet.example.com";

interface StoredTemplate {
  createdAt: number;
  description: string;
  id: string;
  sections: { heading: string; instructions: string; style: "bullets" | "prose" }[];
  slug: string;
  title: string;
}

interface DeviceSession {
  createdAt: number;
  device: string;
  id: string;
  ipAddress: string | null;
  isCurrent: boolean;
  lastActiveAt: number;
  platform: "desktop" | "mobile" | "tablet" | "unknown";
}

interface AuthorizedApp {
  grantId: string;
  grantedAt: number;
  lastUsedAt: number | null;
  name: string;
  personalToken: { expiresAt: number } | null;
  scopes: string[];
}

interface OAuthClient {
  clientId: string;
  id: string;
  name: string;
  redirectUris: string[];
  revoked: boolean;
}

interface AuditRow {
  agentName: string;
  argsHash: string;
  createdAt: number;
  id: string;
  outcome: string;
  tool: string;
  transport: string;
}

interface SettingsSlice {
  apps: AuthorizedApp[];
  audits: AuditRow[];
  clients: OAuthClient[];
  sessions: DeviceSession[];
  templates: StoredTemplate[];
}

function hex(length: number) {
  let out = "";
  for (let index = 0; index < length; index += 1) out += Math.floor(Math.random() * 16).toString(16);
  return out;
}

export const settings = db.define<SettingsSlice>("settings", ({ now }) => ({
  apps: [
    {
      grantId: "grant-claude-code",
      grantedAt: now - 12 * DAY,
      lastUsedAt: now - 3 * HOUR,
      name: "Claude Code",
      personalToken: null,
      scopes: ["meetings:read", "action-items:read", "action-items:write", "messages:read", "calendar:read", "offline_access"],
    },
    {
      grantId: "grant-release-notes",
      grantedAt: now - 9 * DAY,
      lastUsedAt: now - 26 * HOUR,
      name: "Release notes script",
      personalToken: { expiresAt: now + 21 * DAY },
      scopes: ["meetings:read", "messages:read"],
    },
  ],
  audits: [
    { agentName: "Claude Code", argsHash: hex(64), createdAt: now - 3 * HOUR, id: "audit-1", outcome: "succeeded", tool: "list_action_items", transport: "mcp" },
    { agentName: "Claude Code", argsHash: hex(64), createdAt: now - 3 * HOUR - 4 * MINUTE, id: "audit-2", outcome: "succeeded", tool: "get_meeting_notes", transport: "mcp" },
    { agentName: "Release notes script", argsHash: hex(64), createdAt: now - 26 * HOUR, id: "audit-3", outcome: "succeeded", tool: "search_messages", transport: "rest" },
    { agentName: "Claude Code", argsHash: hex(64), createdAt: now - 2 * DAY, id: "audit-4", outcome: "failed", tool: "create_action_item", transport: "mcp" },
  ],
  clients: [
    {
      clientId: "om_client_7f3a9c21d8e44b6a",
      id: "client-launch-dashboard",
      name: "Launch dashboard",
      redirectUris: ["https://dashboard.fieldstone.example/oauth/callback"],
      revoked: false,
    },
  ],
  sessions: [
    { createdAt: now - 6 * DAY, device: "Chrome on macOS", id: "sess-current", ipAddress: "203.0.113.24", isCurrent: true, lastActiveAt: now, platform: "desktop" },
    { createdAt: now - 4 * DAY, device: "OpenMeet on iPhone", id: "sess-iphone", ipAddress: "198.51.100.7", isCurrent: false, lastActiveAt: now - 2 * HOUR, platform: "mobile" },
    { createdAt: now - 19 * DAY, device: "Edge on Windows", id: "sess-windows", ipAddress: "192.0.2.61", isCurrent: false, lastActiveAt: now - 5 * DAY, platform: "desktop" },
  ],
  templates: [
    {
      createdAt: now - 30 * DAY,
      description: "For launch reviews: what is ready, what blocks GA, and who owns each open item.",
      id: "tpl-launch-review",
      sections: [
        { heading: "Readiness", instructions: "Summarize which launch checklist items are done and which are open.", style: "bullets" },
        { heading: "Blockers", instructions: "List anything that blocks general availability, with the owner.", style: "bullets" },
        { heading: "Decision", instructions: "State the go or no-go decision and why, in two sentences.", style: "prose" },
      ],
      slug: "launch-review",
      title: "Launch review",
    },
  ],
}));

// ------------------------------------------------------------------ helpers

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium" });
const dateTimeFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" });

function serializeTemplate(template: StoredTemplate): StructuredNotesTemplate {
  return {
    builtIn: false,
    description: template.description,
    key: template.id,
    label: template.title,
    sections: template.sections,
    selectable: true,
    slug: template.slug,
  };
}

export function customTemplates() {
  return [...settings().templates].sort((a, b) => b.createdAt - a.createdAt).map(serializeTemplate);
}

provide("settings.customTemplates", customTemplates);

function slugify(title: string) {
  const base = title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "template";
  const taken = new Set(settings().templates.map((template) => template.slug));
  for (let index = 0; ; index += 1) {
    const slug = index === 0 ? base : `${base}-${index + 1}`;
    if (!taken.has(slug)) return slug;
  }
}

export function gatewayUrls() {
  return {
    openApiUrl: `${GATEWAY_ORIGIN}/api/agent/v1/openapi.json`,
    resourceUrl: `${GATEWAY_ORIGIN}/api/mcp`,
    restBaseUrl: `${GATEWAY_ORIGIN}/api/agent/v1`,
  };
}

function authorizedApps() {
  const now = Date.now();
  return settings().apps.map((app) => ({
    grantId: app.grantId,
    grantedLabel: dateFormat.format(app.grantedAt),
    lastUsedLabel: app.lastUsedAt ? dateFormat.format(app.lastUsedAt) : "never",
    name: app.name,
    personalToken: app.personalToken
      ? { expired: app.personalToken.expiresAt <= now, expiresLabel: dateFormat.format(app.personalToken.expiresAt) }
      : null,
    scopes: app.scopes,
  }));
}

/** Props for the Settings page (app/(portal)/settings/page.tsx). */
export function settingsPageProps(user: Record<string, unknown>, tools: AgentToolRow[]) {
  return {
    agentConnections: { ...gatewayUrls(), authorizedApps: authorizedApps(), tools },
    customTemplates: customTemplates(),
    user: { ...user, calendarWorkingHours: account().calendarWorkingHours },
  };
}

/** Props for /settings/agents (app/(portal)/settings/agents/page.tsx). */
export function agentSettingsProps(searchParams: URLSearchParams, tools: AgentToolRow[]) {
  const slice = settings();
  const scopeLabel = (scope: string) => AGENT_SCOPE_DETAILS[scope as AgentScope]?.label ?? scope;
  return {
    audits: slice.audits.map((audit) => ({
      agentName: audit.agentName,
      argsHashPrefix: `${audit.argsHash.slice(0, 12)}…`,
      createdAtLabel: dateTimeFormat.format(audit.createdAt),
      id: audit.id,
      outcome: audit.outcome,
      tool: audit.tool,
      transport: audit.transport.toUpperCase(),
    })),
    clients: slice.clients.map((client) => ({ ...client })),
    eligibilityError: null,
    errorCode: searchParams.get("error"),
    grants: slice.apps.map((app) => ({
      active: true,
      clientName: app.name,
      grantedLabel: dateTimeFormat.format(app.grantedAt),
      id: app.grantId,
      lastUsedLabel: app.lastUsedAt ? dateTimeFormat.format(app.lastUsedAt) : "Never",
      scopeLabels: app.scopes.map(scopeLabel),
    })),
    ...gatewayUrls(),
    status: searchParams.get("status"),
    tools,
  };
}

function securitySnapshot() {
  return {
    hasIdentitySession: true,
    identityProviders: ["microsoft"],
    passwordChangeSupported: false,
    sessions: settings().sessions.map((session) => ({
      createdAt: new Date(session.createdAt).toISOString(),
      device: session.device,
      id: session.id,
      ipAddress: session.ipAddress,
      isCurrent: session.isCurrent,
      lastActiveAt: new Date(session.lastActiveAt).toISOString(),
      platform: session.platform,
    })),
    twoFactorSupported: false,
  };
}

// ------------------------------------------------------- settings actions

const SETTINGS = "app/(portal)/settings/actions.ts";

serverAction(`${SETTINGS}#updateDefaultNotesTemplateAction`, (formData) => {
  const value = formValue(formData, "defaultNotesTemplate");
  if (value) {
    account().defaultNotesTemplate = value;
    db.commit();
    refreshPage();
  refreshPage();
  }
});

serverAction(`${SETTINGS}#updateUserPreferencesAction`, (_previous, formData) => {
  const slice = account();
  const bool = (key: string, fallback: boolean) => {
    const value = formValue(formData, key);
    return value === "true" ? true : value === "false" ? false : fallback;
  };
  const template = formValue(formData, "defaultNotesTemplate");
  const language = formValue(formData, "preferredLanguage");
  if (template) slice.defaultNotesTemplate = template;
  if (language === "en" || language === "ar") slice.preferredLanguage = language;
  slice.aiNotesDefaultEnabled = bool("aiNotesDefaultEnabled", slice.aiNotesDefaultEnabled);
  slice.emailNotificationsEnabled = bool("emailNotificationsEnabled", slice.emailNotificationsEnabled);
  slice.recordingDefaultEnabled = bool("recordingDefaultEnabled", slice.recordingDefaultEnabled);

  const timeZone = formValue(formData, "workingHoursTimeZone");
  const start = formValue(formData, "workingHoursStartMinutes");
  const end = formValue(formData, "workingHoursEndMinutes");
  const weekdays = formValue(formData, "workingHoursWeekdays");
  if (timeZone && start && end && weekdays) {
    const startMinutes = Number(start);
    const endMinutes = Number(end);
    let days: number[] = [];
    try {
      days = (JSON.parse(weekdays) as number[]).filter((day) => Number.isInteger(day) && day >= 1 && day <= 7);
    } catch {
      return { message: "Working days are invalid.", status: "error" };
    }
    if (!days.length) return { message: "Choose at least one valid working day.", status: "error" };
    if (!(startMinutes >= 0 && startMinutes < endMinutes && endMinutes <= 1440)) {
      return { message: "Working hours must start before they end on the same day.", status: "error" };
    }
    slice.calendarWorkingHours = { endMinutes, startMinutes, timeZone, version: 1, weekdays: [...days].sort((a, b) => a - b) };
  }
  db.commit();
  refreshPage();
  return { message: "Preferences saved.", status: "success" };
});

serverAction(`${SETTINGS}#loadAccountSecurityAction`, () => securitySnapshot());

serverAction(`${SETTINGS}#revokeAccountSessionAction`, (sessionId) => {
  const slice = settings();
  const target = slice.sessions.find((session) => session.id === sessionId);
  if (!target) throw new Error("That session is no longer active.");
  if (target.isCurrent) throw new Error("Use Sign out to end the session on this device.");
  slice.sessions = slice.sessions.filter((session) => session.id !== sessionId);
  db.commit();
  refreshPage();
  return securitySnapshot();
});

serverAction(`${SETTINGS}#revokeOtherAccountSessionsAction`, () => {
  const slice = settings();
  slice.sessions = slice.sessions.filter((session) => session.isCurrent);
  db.commit();
  refreshPage();
  return securitySnapshot();
});

serverAction(`${SETTINGS}#createCustomNotesTemplateAction`, (input) => {
  const normalized = normalizeCustomNotesTemplateInput(input as CustomNotesTemplateInput);
  const template: StoredTemplate = {
    createdAt: Date.now(),
    description: normalized.description,
    id: newId("tpl"),
    sections: normalized.sections as StoredTemplate["sections"],
    slug: slugify(normalized.title),
    title: normalized.title,
  };
  settings().templates.push(template);
  db.commit();
  refreshPage();
  return serializeTemplate(template);
});

serverAction(`${SETTINGS}#updateCustomNotesTemplateAction`, (templateId, input) => {
  const template = settings().templates.find((entry) => entry.id === templateId);
  if (!template) throw new Error("Template not found.");
  const normalized = normalizeCustomNotesTemplateInput(input as CustomNotesTemplateInput);
  template.title = normalized.title;
  template.description = normalized.description;
  template.sections = normalized.sections as StoredTemplate["sections"];
  db.commit();
  refreshPage();
  return serializeTemplate(template);
});

serverAction(`${SETTINGS}#deleteCustomNotesTemplateAction`, (templateId) => {
  const slice = settings();
  slice.templates = slice.templates.filter((template) => template.id !== templateId);
  if (account().defaultNotesTemplate === templateId) account().defaultNotesTemplate = "general";
  db.commit();
  refreshPage();
  return { id: templateId };
});

// -------------------------------------------------- agent gateway actions

const AGENTS = "app/(portal)/settings/agents/actions.ts";

serverAction(`${AGENTS}#createPersonalTokenAction`, (input) => {
  const { days, name, scopes } = input as { days: number; name: string; scopes: string[] };
  const trimmed = String(name ?? "").trim();
  if (!trimmed) return { message: "Give the token a name.", ok: false };
  if (!Array.isArray(scopes) || scopes.length === 0) return { message: "Choose at least one permission.", ok: false };
  const expiresAt = Date.now() + (Number(days) || 30) * DAY;
  settings().apps.unshift({
    grantId: newId("grant"),
    grantedAt: Date.now(),
    lastUsedAt: null,
    name: trimmed,
    personalToken: { expiresAt },
    scopes,
  });
  db.commit();
  refreshPage();
  // A made-up token: it opens nothing, there is no gateway in the demo.
  return { expiresAt: new Date(expiresAt).toISOString(), name: trimmed, ok: true, scopes, token: `om_pat_demo_${hex(40)}` };
});

serverAction(`${AGENTS}#createAgentClientAction`, (formData) => {
  const name = (formValue(formData, "name") ?? "").trim();
  const redirectUris = (formValue(formData, "redirectUris") ?? "")
    .split(/[\s,]+/)
    .map((uri) => uri.trim())
    .filter(Boolean);
  if (!name || redirectUris.length === 0) {
    navigate("/settings/agents?error=invalid-client", { replace: true });
    return;
  }
  settings().clients.unshift({ clientId: `om_client_${hex(16)}`, id: newId("client"), name, redirectUris, revoked: false });
  db.commit();
  refreshPage();
  navigate("/settings/agents?status=client-created", { replace: true });
});

serverAction(`${AGENTS}#revokeAgentClientAction`, (clientId) => {
  const client = settings().clients.find((entry) => entry.id === clientId);
  if (client) client.revoked = true;
  db.commit();
  refreshPage();
  navigate("/settings/agents?status=client-revoked", { replace: true });
});

function revokeGrant(grantId: unknown) {
  const slice = settings();
  slice.apps = slice.apps.filter((app) => app.grantId !== grantId);
  db.commit();
  refreshPage();
}

serverAction(`${AGENTS}#revokeAgentGrantAction`, (grantId) => {
  revokeGrant(grantId);
  navigate("/settings/agents?status=grant-revoked", { replace: true });
});

serverAction(`${AGENTS}#revokeAuthorizedAppAction`, (grantId) => {
  revokeGrant(grantId);
});

