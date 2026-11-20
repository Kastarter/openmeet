"use client";

import {
  useActionState,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import Link from "next/link";
import {
  Badge,
  Button,
  Card,
  Input,
  Select,
  SelectItem,
  Separator,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  toast,
  useThemeOptional,
} from "@openmeet/ui";
import {
  Bell,
  Check,
  Copy,
  Languages,
  Moon,
  Palette,
  Save,
  Sparkles,
  Sun,
  Video,
} from "lucide-react";
import { ProfileSettingsForm } from "@/components/profile-settings-form";
import { AccountSecurityPanel } from "@/components/settings/account-security-panel";
import {
  AgentConnectionsPanel,
  type AgentToolRow,
} from "@/components/settings/agent-connections-panel";
import { AudioVideoPanel } from "@/components/settings/audio-video-panel";
import { DeviceTestPanel } from "@/components/settings/device-test-panel";
import { NotesTemplatesPanel } from "@/components/settings/notes-templates-panel";
import {
  Field,
  LabelledControl,
  ToggleRow,
} from "@/components/settings/settings-primitives";
import {
  MEDIA_PREFERENCE_KEYS,
  readStoredPreference,
  writeStoredPreference,
} from "@/components/settings/media-preferences";
import { PageChrome } from "@/components/connect/app-layout";
import { absolutePortalUrl, copyText } from "@/lib/clipboard";
import {
  updateUserPreferencesAction,
  type UpdateUserPreferencesState,
} from "@/app/(portal)/settings/actions";
import {
  DEFAULT_NOTES_TEMPLATE,
  buildNotesTemplateOptions,
  resolveNotesTemplateFromOptions,
  type StructuredNotesTemplate,
} from "@/lib/ai/templates";
import {
  DEFAULT_WORKING_HOURS_END_MINUTES,
  defaultWorkingHours,
  isValidIanaTimeZone,
  minutesToTimeInput,
  parseStoredWorkingHours,
  timeInputToMinutes,
  WORKING_HOURS_END_OF_DAY_MINUTES,
  type CalendarWorkingHoursV1,
} from "@/lib/calendar/working-hours";

interface SettingsUser {
  aiNotesDefaultEnabled: boolean;
  calendarWorkingHours: unknown;
  defaultNotesTemplate: string;
  email: string;
  emailNotificationsEnabled: boolean;
  id: string;
  image: string | null;
  name: string;
  personalRoomSlug: string;
  preferredLanguage: string;
  recordingDefaultEnabled: boolean;
}

/**
 * Every value here is derived on the server from the live agent gateway
 * (`getAgentGatewayUrls` + `getAgentToolCatalog`) and threaded down through
 * `app/(portal)/settings/page.tsx`. Never replace it with a hardcoded list —
 * this tab and `/settings/agents` share one panel precisely so the published
 * endpoints and scope catalog cannot drift from the real gateway.
 */
interface AgentConnectionsSettings {
  openApiUrl: string;
  resourceUrl: string;
  restBaseUrl: string;
  tools: AgentToolRow[];
}

interface SettingsShellProps {
  agentConnections: AgentConnectionsSettings;
  customTemplates: StructuredNotesTemplate[];
  user: SettingsUser;
}

type SettingsTab =
  | "agent-connections"
  | "appearance"
  | "audio-video"
  | "device-test"
  | "meeting-defaults"
  | "notifications"
  | "profile"
  | "recording-defaults"
  | "security";

/**
 * Preferences live in one form element that is rendered once, outside the tab
 * panels. Base UI unmounts an inactive panel, so putting the hidden inputs
 * inside a panel would silently drop half the payload on submit. The Save
 * button lives in the sticky footer and targets this form by id.
 */
const PREFERENCES_FORM_ID = "settings-preferences-form";

/**
 * Deep links from elsewhere in the portal (the Meetings page links to
 * `/settings#personal-room`) must still land on the panel that owns the anchor,
 * because tab panels are unmounted until selected.
 */
const HASH_TAB_MAP: Record<string, SettingsTab> = {
  "agent-connections": "agent-connections",
  agents: "agent-connections",
  appearance: "appearance",
  "audio-video": "audio-video",
  "custom-templates": "meeting-defaults",
  "device-test": "device-test",
  "meeting-defaults": "meeting-defaults",
  notifications: "notifications",
  "personal-room": "meeting-defaults",
  profile: "profile",
  "recording-defaults": "recording-defaults",
  security: "security",
  "working-hours": "meeting-defaults",
};

const WORKING_DAY_OPTIONS = [
  { label: "Mon", value: 1 },
  { label: "Tue", value: 2 },
  { label: "Wed", value: 3 },
  { label: "Thu", value: 4 },
  { label: "Fri", value: 5 },
  { label: "Sat", value: 6 },
  { label: "Sun", value: 7 },
] as const;

const NOTIFICATION_SOUNDS = [
  { label: "Default chime", value: "default" },
  { label: "Soft ping", value: "ping" },
  { label: "None", value: "none" },
] as const;

const SOUND_FREQUENCIES: Record<string, number> = {
  default: 660,
  ping: 880,
};

function initialWorkingHours(value: unknown) {
  const parsed = parseStoredWorkingHours(value);
  return parsed.kind === "valid" ? parsed.value : defaultWorkingHours("UTC");
}

function useTimeZoneOptions(current: string) {
  return useMemo(() => {
    const zones = new Set<string>(["UTC"]);
    const supportedValuesOf = (
      Intl as unknown as { supportedValuesOf?: (key: string) => string[] }
    ).supportedValuesOf;

    if (typeof supportedValuesOf === "function") {
      try {
        for (const zone of supportedValuesOf("timeZone")) {
          zones.add(zone);
        }
      } catch {
        // A browser without the IANA list still gets the two zones below.
      }
    }

    try {
      const browserZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (browserZone) {
        zones.add(browserZone);
      }
    } catch {
      // Ignore: the stored zone below is always offered.
    }

    if (current) {
      zones.add(current);
    }

    return [...zones].sort((left, right) => left.localeCompare(right));
  }, [current]);
}

function playPreviewTone(sound: string) {
  const frequency = SOUND_FREQUENCIES[sound];

  if (!frequency || typeof AudioContext === "undefined") {
    return;
  }

  const context = new AudioContext();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const now = context.currentTime;

  oscillator.frequency.value = frequency;
  oscillator.type = "sine";
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.18, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.5);
  window.setTimeout(() => {
    void context.close().catch(() => undefined);
  }, 700);
}

function CopyPersonalRoomButton({ path }: { path: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <Button
      appearance="outline"
      // 44px keeps the copy control inside the audited touch-target floor.
      className="min-h-11"
      onClick={() => {
        void (async () => {
          await copyText(absolutePortalUrl(path));
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1600);
          toast.success("Meeting link copied", { duration: 1600 });
        })();
      }}
      startIcon={copied ? <Check className="size-4" /> : <Copy className="size-4" />}
      variant="secondary"
    >
      {copied ? "Copied" : "Copy personal room link"}
    </Button>
  );
}

export function SettingsShell({
  agentConnections,
  customTemplates: initialCustomTemplates,
  user,
}: SettingsShellProps) {
  const themeContext = useThemeOptional();
  const [tab, setTab] = useState<SettingsTab>("profile");
  const [aiNotesDefaultEnabled, setAiNotesDefaultEnabled] = useState(
    user.aiNotesDefaultEnabled,
  );
  const [recordingDefaultEnabled, setRecordingDefaultEnabled] = useState(
    user.recordingDefaultEnabled,
  );
  const [emailNotificationsEnabled, setEmailNotificationsEnabled] = useState(
    user.emailNotificationsEnabled,
  );
  const [preferredLanguage, setPreferredLanguage] = useState(
    user.preferredLanguage === "ar" ? "ar" : "en",
  );
  const [workingHours, setWorkingHours] = useState<CalendarWorkingHoursV1>(() =>
    initialWorkingHours(user.calendarWorkingHours),
  );
  const [notificationSound, setNotificationSound] = useState("default");
  const [customTemplates, setCustomTemplates] = useState(initialCustomTemplates);
  const [preferencesState, preferencesFormAction, preferencesPending] =
    useActionState(updateUserPreferencesAction, {
      message: "",
      status: "idle",
    } satisfies UpdateUserPreferencesState);

  const templateOptions = useMemo(
    () => buildNotesTemplateOptions(customTemplates),
    [customTemplates],
  );
  const [selectedTemplate, setSelectedTemplate] = useState(() =>
    resolveNotesTemplateFromOptions(user.defaultNotesTemplate, templateOptions).key,
  );
  const timeZoneOptions = useTimeZoneOptions(workingHours.timeZone);
  const personalRoomPath = `/m/${user.personalRoomSlug}`;
  const workingHoursError =
    workingHours.weekdays.length === 0
      ? "Choose at least one working day."
      : workingHours.startMinutes >= workingHours.endMinutes
        ? "Choose an end time after the start time."
        : !isValidIanaTimeZone(workingHours.timeZone)
          ? "Choose a valid IANA time zone for working hours."
          : null;

  useEffect(() => {
    if (parseStoredWorkingHours(user.calendarWorkingHours).kind === "valid") {
      return;
    }

    const browserTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (browserTimeZone) {
      // Reading the browser zone during render would make the server and client
      // markup disagree, so a profile with no stored working hours adopts it
      // once after mount instead.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setWorkingHours((current) => ({ ...current, timeZone: browserTimeZone }));
    }
  }, [user.calendarWorkingHours]);

  useEffect(() => {
    // localStorage is unavailable while rendering on the server; hydrating the
    // stored choice after mount keeps both passes identical.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNotificationSound(
      readStoredPreference(MEDIA_PREFERENCE_KEYS.notificationSound) ?? "default",
    );
  }, []);

  const focusHashTarget = useCallback(() => {
    const hash = window.location.hash.replace("#", "");
    const target = HASH_TAB_MAP[hash];

    if (!target) {
      return;
    }

    setTab(target);
    // The panel mounts on the next paint, so the scroll has to wait for it.
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        document.getElementById(hash)?.scrollIntoView({ block: "start" });
      });
    });
  }, []);

  useEffect(() => {
    // The hash is only readable in the browser, so the deep-link tab is chosen
    // after mount and then kept in sync with later hash changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    focusHashTarget();
    window.addEventListener("hashchange", focusHashTarget);

    return () => window.removeEventListener("hashchange", focusHashTarget);
  }, [focusHashTarget]);

  useEffect(() => {
    if (preferencesState.status === "success" && preferencesState.message) {
      toast.success(preferencesState.message);
    }
  }, [preferencesState.message, preferencesState.status]);

  function selectNotificationSound(value: string) {
    setNotificationSound(value);
    writeStoredPreference(MEDIA_PREFERENCE_KEYS.notificationSound, value);
  }

  const theme = themeContext?.theme ?? "light";

  return (
    <>
      <PageChrome
        bodyClassName="overflow-y-auto"
        header={
          <div>
            <h1 className="text-display-xs font-semibold tracking-tight text-foreground">
              Settings
            </h1>
            <p className="mt-1 text-sm text-secondary-foreground">
              Manage your profile, devices, meeting defaults, and account
              security.
            </p>
          </div>
        }
        pageTitle="Settings"
      />

      {/*
        Hidden preference inputs are always mounted so a submit carries the whole
        preference payload no matter which tab happens to be open.
      */}
      <form action={preferencesFormAction} id={PREFERENCES_FORM_ID}>
        <input
          name="aiNotesDefaultEnabled"
          type="hidden"
          value={aiNotesDefaultEnabled ? "true" : "false"}
        />
        <input name="defaultNotesTemplate" type="hidden" value={selectedTemplate} />
        <input
          name="emailNotificationsEnabled"
          type="hidden"
          value={emailNotificationsEnabled ? "true" : "false"}
        />
        <input name="preferredLanguage" type="hidden" value={preferredLanguage} />
        <input
          name="recordingDefaultEnabled"
          type="hidden"
          value={recordingDefaultEnabled ? "true" : "false"}
        />
        <input
          name="workingHoursEndMinutes"
          type="hidden"
          value={String(workingHours.endMinutes)}
        />
        <input
          name="workingHoursStartMinutes"
          type="hidden"
          value={String(workingHours.startMinutes)}
        />
        <input
          name="workingHoursTimeZone"
          type="hidden"
          value={workingHours.timeZone}
        />
        <input
          name="workingHoursWeekdays"
          type="hidden"
          value={JSON.stringify(workingHours.weekdays)}
        />
      </form>

      <Tabs
        onValueChange={(value) => setTab(value as SettingsTab)}
        value={tab}
      >
        <div className="max-w-full overflow-x-auto">
          <TabsList className="flex-nowrap" variant="bordered">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="audio-video">Audio &amp; Video</TabsTrigger>
            <TabsTrigger value="device-test">Device Test</TabsTrigger>
            <TabsTrigger value="meeting-defaults">Meeting Defaults</TabsTrigger>
            <TabsTrigger value="recording-defaults">
              Recording Defaults
            </TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="appearance">Appearance</TabsTrigger>
            <TabsTrigger value="security">Account &amp; Security</TabsTrigger>
            <TabsTrigger value="agent-connections">Agent Connections</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent className="pt-5" value="profile">
          <Card aria-labelledby="profile-heading" id="profile" padding="md">
            <Card.Header>
              <Card.Title id="profile-heading">Profile</Card.Title>
              <Card.Description>
                How you appear across meetings, messaging, and administration.
              </Card.Description>
            </Card.Header>
            <Card.Content>
              <ProfileSettingsForm
                initialAvatarUrl={user.image}
                initialName={user.name}
              />
            </Card.Content>
          </Card>
        </TabsContent>

        <TabsContent className="pt-5" value="audio-video">
          <AudioVideoPanel />
        </TabsContent>

        <TabsContent className="pt-5" value="device-test">
          <DeviceTestPanel />
        </TabsContent>

        <TabsContent className="flex flex-col gap-6 pt-5" value="meeting-defaults">
          <Card aria-labelledby="personal-room-heading" id="personal-room" padding="md">
            <Card.Header>
              <Card.Title id="personal-room-heading">Personal room</Card.Title>
              <Card.Description>
                A reusable room for quick recurring conversations. The link never
                changes.
              </Card.Description>
            </Card.Header>
            <Card.Content className="grid gap-4">
              <div className="flex items-start gap-3 rounded-xl border border-border bg-surface-2 p-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-card text-secondary-foreground">
                  <Video aria-hidden="true" className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">
                    {user.name}&apos;s room
                  </p>
                  <code className="mt-2 block break-all rounded-lg border border-border bg-card px-3 py-2 font-mono text-sm text-secondary-foreground">
                    {personalRoomPath}
                  </code>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <CopyPersonalRoomButton path={personalRoomPath} />
                <Button
                  className="min-h-11"
                  render={<Link href={personalRoomPath} />}
                  startIcon={<Video className="size-4" />}
                >
                  Open room
                </Button>
              </div>
            </Card.Content>
          </Card>

          <Card aria-labelledby="working-hours-heading" id="working-hours" padding="md">
            <Card.Header>
              <Card.Title id="working-hours-heading">Working hours</Card.Title>
              <Card.Description>
                Suggest a time uses these hours to recommend slots that fit every
                organization attendee. Existing profiles default to Monday–Friday,
                09:00–17:00 until you save a preference.
              </Card.Description>
            </Card.Header>
            <Card.Content className="grid gap-5">
              <LabelledControl label="Time zone">
                {(labelId) => (
                  <Select
                    aria-labelledby={labelId}
                    onValueChange={(timeZone) =>
                      setWorkingHours((current) => ({ ...current, timeZone }))
                    }
                    value={workingHours.timeZone}
                  >
                    {timeZoneOptions.map((zone) => (
                      <SelectItem key={zone} value={zone}>
                        {zone}
                      </SelectItem>
                    ))}
                  </Select>
                )}
              </LabelledControl>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field htmlFor="settings-working-hours-start" label="Start">
                  <Input
                    id="settings-working-hours-start"
                    max={minutesToTimeInput(
                      Math.max(0, workingHours.endMinutes - 1),
                    )}
                    onChange={(event) => {
                      const minutes = timeInputToMinutes(event.currentTarget.value);
                      if (minutes != null) {
                        setWorkingHours((current) => ({
                          ...current,
                          startMinutes: minutes,
                        }));
                      }
                    }}
                    type="time"
                    value={minutesToTimeInput(workingHours.startMinutes)}
                  />
                </Field>
                <div className="grid gap-3">
                  <Field htmlFor="settings-working-hours-end" label="End">
                    {workingHours.endMinutes === WORKING_HOURS_END_OF_DAY_MINUTES ? (
                      <Input
                        id="settings-working-hours-end"
                        readOnly
                        type="text"
                        value="24:00 (end of day)"
                      />
                    ) : (
                      <Input
                        id="settings-working-hours-end"
                        min={minutesToTimeInput(
                          Math.min(
                            WORKING_HOURS_END_OF_DAY_MINUTES - 1,
                            workingHours.startMinutes + 1,
                          ),
                        )}
                        onChange={(event) => {
                          const minutes = timeInputToMinutes(
                            event.currentTarget.value,
                          );
                          if (minutes != null) {
                            setWorkingHours((current) => ({
                              ...current,
                              endMinutes: minutes,
                            }));
                          }
                        }}
                        type="time"
                        value={minutesToTimeInput(workingHours.endMinutes)}
                      />
                    )}
                  </Field>
                  <Switch
                    aria-label="Working hours end at end of day"
                    checked={
                      workingHours.endMinutes === WORKING_HOURS_END_OF_DAY_MINUTES
                    }
                    disabled={
                      workingHours.endMinutes === WORKING_HOURS_END_OF_DAY_MINUTES &&
                      workingHours.startMinutes >=
                        WORKING_HOURS_END_OF_DAY_MINUTES - 1
                    }
                    label="End of day (24:00)"
                    onCheckedChange={(endsAtEndOfDay: boolean) =>
                      setWorkingHours((current) => ({
                        ...current,
                        endMinutes: endsAtEndOfDay
                          ? WORKING_HOURS_END_OF_DAY_MINUTES
                          : Math.max(
                              current.startMinutes + 1,
                              DEFAULT_WORKING_HOURS_END_MINUTES,
                            ),
                      }))
                    }
                  />
                </div>
              </div>

              <fieldset className="grid gap-2">
                <legend className="text-sm font-medium text-secondary-foreground">
                  Working days
                </legend>
                <div className="flex flex-wrap gap-2">
                  {WORKING_DAY_OPTIONS.map((day) => {
                    const selected = workingHours.weekdays.includes(day.value);

                    return (
                      <Button
                        appearance={selected ? "solid" : "outline"}
                        aria-pressed={selected}
                        className="min-h-11 min-w-16"
                        key={day.value}
                        onClick={() =>
                          setWorkingHours((current) => {
                            const weekdays = selected
                              ? current.weekdays.filter(
                                  (weekday) => weekday !== day.value,
                                )
                              : [...current.weekdays, day.value];

                            return {
                              ...current,
                              weekdays: weekdays.sort(
                                (left, right) => left - right,
                              ),
                            };
                          })
                        }
                        size="sm"
                        type="button"
                        variant={selected ? "primary" : "secondary"}
                      >
                        {day.label}
                      </Button>
                    );
                  })}
                </div>
              </fieldset>

              {workingHoursError ? (
                <p className="text-sm text-destructive" role="alert">
                  {workingHoursError}
                </p>
              ) : null}
            </Card.Content>
          </Card>

          <Card aria-labelledby="default-template-heading" padding="md">
            <Card.Header>
              <Card.Title id="default-template-heading">
                Default note template
              </Card.Title>
              <Card.Description>
                New meetings start with this AI notes format.
              </Card.Description>
            </Card.Header>
            <Card.Content>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {templateOptions.map((template) => {
                  const isSelected = selectedTemplate === template.key;

                  return (
                    <button
                      aria-pressed={isSelected}
                      className={`flex min-h-24 flex-col gap-2 rounded-xl border p-4 text-start transition-colors ${
                        isSelected
                          ? "border-primary bg-primary/5"
                          : "border-border bg-surface-2 hover:bg-surface-3"
                      } disabled:cursor-not-allowed disabled:opacity-60`}
                      disabled={!template.selectable}
                      key={template.key}
                      onClick={() => setSelectedTemplate(template.key)}
                      type="button"
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {template.label}
                        </span>
                        {isSelected ? (
                          <Badge color="primary" size="sm" variant="soft">
                            Active
                          </Badge>
                        ) : template.builtIn ? (
                          <Badge color="gray" size="sm" variant="soft">
                            Built-in
                          </Badge>
                        ) : null}
                      </span>
                      <span className="text-sm text-secondary-foreground">
                        {template.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </Card.Content>
          </Card>

          <div id="custom-templates">
            <NotesTemplatesPanel
              onTemplateDeleted={(templateId) => {
                if (selectedTemplate === templateId) {
                  setSelectedTemplate(DEFAULT_NOTES_TEMPLATE);
                }
              }}
              onTemplatesChange={setCustomTemplates}
              templates={customTemplates}
            />
          </div>
        </TabsContent>

        <TabsContent
          className="flex flex-col gap-6 pt-5"
          value="recording-defaults"
        >
          <Card
            aria-labelledby="recording-defaults-heading"
            id="recording-defaults"
            padding="md"
          >
            <Card.Header>
              <Card.Title id="recording-defaults-heading">
                Recording and AI defaults
              </Card.Title>
              <Card.Description>
                Applied to newly created meetings where recording is available.
              </Card.Description>
            </Card.Header>
            <Card.Content className="grid gap-5">
              <ToggleRow
                checked={recordingDefaultEnabled}
                description="Prepare meetings for recording capture by default."
                icon={<Video className="size-5" />}
                onCheckedChange={setRecordingDefaultEnabled}
                title="Recording default"
              />
              <Separator />
              <ToggleRow
                checked={aiNotesDefaultEnabled}
                description="Generate AI notes automatically after eligible recordings."
                icon={<Sparkles className="size-5" />}
                onCheckedChange={setAiNotesDefaultEnabled}
                title="AI notes default"
              />
              <Separator />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    AI notes language
                  </p>
                  <p className="text-sm text-secondary-foreground">
                    Currently {preferredLanguage === "ar" ? "العربية" : "English"}.
                    This is the same preference as the interface language.
                  </p>
                </div>
                <Button
                  appearance="outline"
                  onClick={() => setTab("appearance")}
                  size="sm"
                  startIcon={<Languages className="size-4" />}
                  variant="secondary"
                >
                  Change in Appearance
                </Button>
              </div>
            </Card.Content>
          </Card>

          <Card aria-labelledby="recording-storage-heading" padding="md">
            <Card.Header>
              <Card.Title id="recording-storage-heading">
                Storage and retention
              </Card.Title>
              <Card.Description>
                These are workspace-level settings today. OpenMeet shows them
                read-only rather than offering a control that would not be
                enforced.
              </Card.Description>
            </Card.Header>
            <Card.Content className="grid gap-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <LabelledControl
                  hint="Recordings upload to the object store configured by your administrator."
                  label="Storage location"
                >
                  {(labelId) => (
                    <Select aria-labelledby={labelId} disabled value="managed">
                      <SelectItem value="managed">
                        Server storage
                      </SelectItem>
                    </Select>
                  )}
                </LabelledControl>
                <LabelledControl
                  hint="Recordings capture the composited meeting view. Per-user layout selection is not available."
                  label="Default layout"
                >
                  {(labelId) => (
                    <Select aria-labelledby={labelId} disabled value="composited">
                      <SelectItem value="composited">
                        Composited meeting view
                      </SelectItem>
                    </Select>
                  )}
                </LabelledControl>
              </div>
              <LabelledControl
                hint="Recordings are kept until an administrator deletes them. Automatic retention is not enforced yet."
                label="Keep recordings for"
              >
                {(labelId) => (
                  <Select aria-labelledby={labelId} disabled value="until-deleted">
                    <SelectItem value="until-deleted">
                      Until an administrator deletes them
                    </SelectItem>
                  </Select>
                )}
              </LabelledControl>
            </Card.Content>
          </Card>
        </TabsContent>

        <TabsContent className="pt-5" value="notifications">
          <Card aria-labelledby="notifications-heading" id="notifications" padding="md">
            <Card.Header>
              <Card.Title id="notifications-heading">Notifications</Card.Title>
              <Card.Description>
                Control optional email copies of important portal updates.
                Invitations and cancellations always use calendar email.
              </Card.Description>
            </Card.Header>
            <Card.Content className="grid gap-5">
              <ToggleRow
                checked={emailNotificationsEnabled}
                description="Email me when AI notes are ready or a scheduled meeting is about to begin."
                icon={<Bell className="size-5" />}
                onCheckedChange={setEmailNotificationsEnabled}
                title="Email notifications"
              />
              <Separator />
              <div className="flex flex-wrap items-end justify-between gap-3">
                <LabelledControl
                  hint="Saved on this device and previewed here. In-app sound playback is not enabled yet."
                  label="Notification sound"
                >
                  {(labelId) => (
                    <Select
                      aria-labelledby={labelId}
                      className="min-w-56"
                      onValueChange={selectNotificationSound}
                      value={notificationSound}
                    >
                      {NOTIFICATION_SOUNDS.map((sound) => (
                        <SelectItem key={sound.value} value={sound.value}>
                          {sound.label}
                        </SelectItem>
                      ))}
                    </Select>
                  )}
                </LabelledControl>
                <Button
                  appearance="outline"
                  className="min-h-11"
                  disabled={notificationSound === "none"}
                  onClick={() => playPreviewTone(notificationSound)}
                  size="sm"
                  variant="secondary"
                >
                  Preview sound
                </Button>
              </div>
            </Card.Content>
          </Card>
        </TabsContent>

        <TabsContent className="pt-5" value="appearance">
          <Card aria-labelledby="appearance-heading" id="appearance" padding="md">
            <Card.Header>
              <Card.Title id="appearance-heading">Appearance</Card.Title>
              <Card.Description>
                Personalize how OpenMeet looks and which language it uses.
              </Card.Description>
            </Card.Header>
            <Card.Content className="grid gap-5">
              <div className="grid gap-2">
                <span className="flex items-center gap-2 text-sm font-medium text-secondary-foreground">
                  <Palette aria-hidden="true" className="size-4" />
                  Theme
                </span>
                <div className="flex flex-wrap gap-2">
                  <Button
                    appearance={theme === "light" ? "solid" : "outline"}
                    aria-pressed={theme === "light"}
                    className="min-h-11"
                    disabled={themeContext == null}
                    onClick={() => themeContext?.setTheme("light")}
                    size="sm"
                    startIcon={<Sun className="size-4" />}
                    variant={theme === "light" ? "primary" : "secondary"}
                  >
                    Light
                  </Button>
                  <Button
                    appearance={theme === "dark" ? "solid" : "outline"}
                    aria-pressed={theme === "dark"}
                    className="min-h-11"
                    disabled={themeContext == null}
                    onClick={() => themeContext?.setTheme("dark")}
                    size="sm"
                    startIcon={<Moon className="size-4" />}
                    variant={theme === "dark" ? "primary" : "secondary"}
                  >
                    Dark
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Saved on this device.
                </p>
              </div>

              <Separator />

              <LabelledControl
                hint="Sets the Arabic/RTL interface in Messages and the language OpenMeet writes AI meeting notes in. Saved with your preferences."
                label="Language"
              >
                {(labelId) => (
                  <Select
                    aria-labelledby={labelId}
                    className="max-w-sm"
                    onValueChange={setPreferredLanguage}
                    value={preferredLanguage}
                  >
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="ar">العربية</SelectItem>
                  </Select>
                )}
              </LabelledControl>
            </Card.Content>
          </Card>
        </TabsContent>

        <TabsContent className="pt-5" value="security">
          {/* The anchor lives on a wrapper so Base UI keeps owning the panel id
              that links it back to its tab. */}
          <div id="security">
            <AccountSecurityPanel email={user.email} name={user.name} />
          </div>
        </TabsContent>

        <TabsContent
          className="flex flex-col gap-4 pt-5"
          value="agent-connections"
        >
          {/* The anchor lives on a wrapper so Base UI keeps owning the panel id
              that links it back to its tab. */}
          <div className="flex flex-col gap-4" id="agent-connections">
            <AgentConnectionsPanel
              openApiUrl={agentConnections.openApiUrl}
              resourceUrl={agentConnections.resourceUrl}
              restBaseUrl={agentConnections.restBaseUrl}
              tools={agentConnections.tools}
            />

            <Card padding="md">
              <Card.Content className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    Delegated grants and audit trail
                  </p>
                  <p className="text-sm text-secondary-foreground">
                    Register OAuth clients, review the agents you have consented
                    to, revoke access, and inspect every attributed call.
                  </p>
                </div>
                <Button
                  appearance="outline"
                  className="min-h-11"
                  render={<Link href="/settings/agents" />}
                  variant="secondary"
                >
                  Manage agents
                </Button>
              </Card.Content>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <div className="sticky bottom-0 z-10 mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card/95 py-4 backdrop-blur">
        <div className="min-w-0">
          <p className="text-sm text-secondary-foreground">
            Profile, device, and theme changes save on their own. Everything else
            saves with this button.
          </p>
          {preferencesState.status === "error" && preferencesState.message ? (
            <p className="text-sm text-destructive" role="alert">
              {preferencesState.message}
            </p>
          ) : null}
        </div>
        <Button
          className="min-h-11"
          disabled={Boolean(workingHoursError) || preferencesPending}
          form={PREFERENCES_FORM_ID}
          startIcon={<Save className="size-4" />}
          type="submit"
        >
          {preferencesPending ? "Saving…" : "Save preferences"}
        </Button>
      </div>
    </>
  );
}
