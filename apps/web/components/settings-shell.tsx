"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Button,
  Input,
  SegmentedControl,
  Select,
  SelectItem,
  SettingsRow,
  SettingsSection,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  toast,
  useThemeOptional,
} from "@openmeet/ui";
import { Check, Copy, Moon, Sun, Video } from "lucide-react";
import { ProfileEditor } from "@/components/profile/profile-editor";
import { notifySaved } from "@/components/profile/profile-parts";
import { AccountSecurityPanel } from "@/components/settings/account-security-panel";
import {
  AgentConnectionsPanel,
  type AgentConnectionsPanelProps,
} from "@/components/settings/agent-connections-panel";
import { AudioVideoPanel } from "@/components/settings/audio-video-panel";
import { DeviceTestPanel } from "@/components/settings/device-test-panel";
import { NotesTemplatesPanel } from "@/components/settings/notes-templates-panel";
import { PageChrome } from "@/components/connect/app-layout";
import { absolutePortalUrl, copyText } from "@/lib/clipboard";
import { updateUserPreferencesAction } from "@/app/(portal)/settings/actions";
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
 * `app/(portal)/settings/page.tsx`. Never replace it with a hardcoded list:
 * this tab and `/settings/agents` share one panel so the published endpoints
 * and scope catalog cannot drift from the real gateway.
 */
type AgentConnectionsSettings = AgentConnectionsPanelProps;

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
  | "security";

const SETTINGS_SECTIONS: Array<{ label: string; value: SettingsTab }> = [
  { label: "Profile", value: "profile" },
  { label: "Audio and video", value: "audio-video" },
  { label: "Device test", value: "device-test" },
  { label: "Meetings", value: "meeting-defaults" },
  { label: "Notifications", value: "notifications" },
  { label: "Appearance", value: "appearance" },
  { label: "Account & security", value: "security" },
  { label: "Agent connections", value: "agent-connections" },
];

/**
 * Deep links from elsewhere in the portal (the Meetings page links to
 * `/settings#personal-room`) must still land on the panel that owns the anchor,
 * because tab panels are unmounted until selected.
 */
const HASH_TAB_MAP: Record<string, SettingsTab> = {
  "agent-connections": "agent-connections",
  agents: "agent-connections",
  "connected-apps": "agent-connections",
  "ai-notes": "meeting-defaults",
  appearance: "appearance",
  "audio-video": "audio-video",
  "custom-templates": "meeting-defaults",
  "device-test": "device-test",
  "meeting-defaults": "meeting-defaults",
  notifications: "notifications",
  "personal-room": "meeting-defaults",
  profile: "profile",
  "recording-defaults": "meeting-defaults",
  security: "security",
  "working-hours": "meeting-defaults",
};

/** Every tab except Agent connections shares one readable column. */
const PANEL_CLASS = "w-full max-w-[720px] pt-6 pb-10";

const WORKING_DAY_OPTIONS = [
  { label: "Mon", name: "Monday", value: 1 },
  { label: "Tue", name: "Tuesday", value: 2 },
  { label: "Wed", name: "Wednesday", value: 3 },
  { label: "Thu", name: "Thursday", value: 4 },
  { label: "Fri", name: "Friday", value: 5 },
  { label: "Sat", name: "Saturday", value: 6 },
  { label: "Sun", name: "Sunday", value: 7 },
] as const;

function initialWorkingHours(value: unknown) {
  const parsed = parseStoredWorkingHours(value);
  return parsed.kind === "valid" ? parsed.value : defaultWorkingHours("UTC");
}

function workingHoursError(hours: CalendarWorkingHoursV1) {
  if (hours.weekdays.length === 0) return "Choose at least one working day.";
  if (hours.startMinutes >= hours.endMinutes) return "Choose an end time after the start time.";
  if (!isValidIanaTimeZone(hours.timeZone)) return "Choose a valid time zone.";
  return null;
}

function useTimeZoneOptions(current: string) {
  return useMemo(() => {
    const zones = new Set<string>(["UTC"]);
    const supportedValuesOf = (
      Intl as unknown as { supportedValuesOf?: (key: string) => string[] }
    ).supportedValuesOf;

    if (typeof supportedValuesOf === "function") {
      try {
        for (const zone of supportedValuesOf("timeZone")) zones.add(zone);
      } catch {
        // A browser without the IANA list still gets the zones below.
      }
    }
    try {
      const browserZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (browserZone) zones.add(browserZone);
    } catch {
      // Ignore: the stored zone below is always offered.
    }
    if (current) zones.add(current);
    return [...zones].sort((left, right) => left.localeCompare(right));
  }, [current]);
}

/**
 * Saves one or more preference fields right away. The server action keeps any
 * field that is not sent, so each control writes only its own value.
 */
async function savePreferences(fields: Record<string, string>) {
  const formData = new FormData();
  for (const [key, value] of Object.entries(fields)) formData.set(key, value);
  const result = await updateUserPreferencesAction({ message: "", status: "idle" }, formData);
  if (result.status === "error") throw new Error(result.message);
}

function workingHoursFields(hours: CalendarWorkingHoursV1) {
  return {
    workingHoursEndMinutes: String(hours.endMinutes),
    workingHoursStartMinutes: String(hours.startMinutes),
    workingHoursTimeZone: hours.timeZone,
    workingHoursWeekdays: JSON.stringify(hours.weekdays),
  };
}

function CopyRoomLinkButton({ path }: { path: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      appearance="outline"
      className="max-sm:min-h-11"
      onClick={() => {
        void (async () => {
          await copyText(absolutePortalUrl(path));
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1600);
        })();
      }}
      size="sm"
      startIcon={copied ? <Check className="size-4" /> : <Copy className="size-4" />}
      variant="secondary"
    >
      {copied ? "Copied" : "Copy link"}
    </Button>
  );
}

export function SettingsShell({
  agentConnections,
  customTemplates: initialCustomTemplates,
  user,
}: SettingsShellProps) {
  const router = useRouter();
  const themeContext = useThemeOptional();
  const [tab, setTab] = useState<SettingsTab>("profile");
  const [aiNotesDefaultEnabled, setAiNotesDefaultEnabled] = useState(user.aiNotesDefaultEnabled);
  const [emailNotificationsEnabled, setEmailNotificationsEnabled] = useState(
    user.emailNotificationsEnabled,
  );
  const [preferredLanguage, setPreferredLanguage] = useState(
    user.preferredLanguage === "ar" ? "ar" : "en",
  );
  const [workingHours, setWorkingHours] = useState<CalendarWorkingHoursV1>(() =>
    initialWorkingHours(user.calendarWorkingHours),
  );
  const [customTemplates, setCustomTemplates] = useState(initialCustomTemplates);
  const templateOptions = useMemo(
    () => buildNotesTemplateOptions(customTemplates),
    [customTemplates],
  );
  const [selectedTemplate, setSelectedTemplate] = useState(
    () => resolveNotesTemplateFromOptions(user.defaultNotesTemplate, templateOptions).key,
  );
  const timeZoneOptions = useTimeZoneOptions(workingHours.timeZone);
  const personalRoomPath = `/m/${user.personalRoomSlug}`;
  const hoursError = workingHoursError(workingHours);
  const workingHoursTimer = useRef<number | null>(null);
  const aiNotesId = useId();
  const emailId = useId();
  const endId = useId();
  const endOfDayId = useId();
  const languageId = useId();
  const startId = useId();
  const templateId = useId();
  const themeId = useId();
  const timeZoneId = useId();

  useEffect(() => {
    if (parseStoredWorkingHours(user.calendarWorkingHours).kind === "valid") return;
    const browserTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (browserTimeZone) {
      // Reading the browser zone during render would make the server and client
      // markup disagree, so a profile with no stored hours adopts it after mount.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setWorkingHours((current) => ({ ...current, timeZone: browserTimeZone }));
    }
  }, [user.calendarWorkingHours]);

  const focusHashTarget = useCallback(() => {
    const hash = window.location.hash.replace("#", "");
    const target = HASH_TAB_MAP[hash];
    if (!target) return;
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

  useEffect(
    () => () => {
      if (workingHoursTimer.current) window.clearTimeout(workingHoursTimer.current);
    },
    [],
  );

  /** Applies a change at once, saves it, and puts the old value back if the save fails. */
  async function persist<T>(
    next: T,
    previous: T,
    apply: (value: T) => void,
    fields: Record<string, string>,
  ) {
    apply(next);
    try {
      await savePreferences(fields);
      notifySaved();
    } catch (error) {
      apply(previous);
      toast.error(error instanceof Error ? error.message : "Could not save that setting.");
    }
  }

  function updateWorkingHours(update: (current: CalendarWorkingHoursV1) => CalendarWorkingHoursV1) {
    const next = update(workingHours);
    setWorkingHours(next);
    if (workingHoursTimer.current) window.clearTimeout(workingHoursTimer.current);
    if (workingHoursError(next)) return;
    // Time fields fire on every keystroke; wait for a pause before saving.
    workingHoursTimer.current = window.setTimeout(() => {
      void savePreferences(workingHoursFields(next))
        .then(() => notifySaved())
        .catch((error: unknown) =>
          toast.error(error instanceof Error ? error.message : "Could not save working hours."),
        );
    }, 600);
  }

  const theme = themeContext?.theme ?? "light";
  const endsAtEndOfDay = workingHours.endMinutes === WORKING_HOURS_END_OF_DAY_MINUTES;

  return (
    <>
      <PageChrome
        bodyClassName="overflow-y-auto"
        header={<h1 className="text-display-xs font-semibold tracking-tight text-foreground">Settings</h1>}
        pageTitle="Settings"
      />

      <Tabs onValueChange={(value) => setTab(value as SettingsTab)} value={tab}>
        {/* Phones: a section picker instead of eight tabs cut off in a
            sideways scroll. */}
        <Select
          aria-label="Settings section"
          className="w-full sm:hidden"
          onValueChange={(value) => setTab(value as SettingsTab)}
          value={tab}
        >
          {SETTINGS_SECTIONS.map((section) => (
            <SelectItem key={section.value} value={section.value}>
              {section.label}
            </SelectItem>
          ))}
        </Select>
        <div className="max-w-full overflow-x-auto [scrollbar-width:none] max-sm:hidden">
          <TabsList className="flex-nowrap" variant="bordered">
            {SETTINGS_SECTIONS.map((section) => (
              <TabsTrigger key={section.value} value={section.value}>
                {section.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent className={PANEL_CLASS} value="profile">
          <div id="profile">
            <ProfileEditor initialAvatarUrl={user.image} initialName={user.name} />
          </div>
        </TabsContent>

        <TabsContent className={PANEL_CLASS} value="audio-video">
          <div id="audio-video">
            <AudioVideoPanel />
          </div>
        </TabsContent>

        <TabsContent className={PANEL_CLASS} value="device-test">
          <div id="device-test">
            <DeviceTestPanel />
          </div>
        </TabsContent>

        <TabsContent className={`${PANEL_CLASS} flex flex-col gap-8`} value="meeting-defaults">
          <SettingsSection
            description="A reusable room for quick calls. The link never changes."
            id="personal-room"
            title="Personal room"
          >
            <SettingsRow
              description={<code className="font-mono text-[13px] break-all">{personalRoomPath}</code>}
              icon={<Video />}
              label={`${user.name}'s room`}
              stackOnMobile
            >
              <CopyRoomLinkButton path={personalRoomPath} />
              <Button
                appearance="outline"
                className="max-sm:min-h-11"
                onClick={() => router.push(personalRoomPath)}
                size="sm"
                variant="secondary"
              >
                Open
              </Button>
            </SettingsRow>
          </SettingsSection>

          <SettingsSection
            description="Suggest a time uses these to find slots that work for everyone."
            id="working-hours"
            title="Working hours"
          >
            <SettingsRow label="Time zone" labelId={timeZoneId} stackOnMobile>
              <Select
                aria-labelledby={timeZoneId}
                className="@lg:w-64"
                onValueChange={(timeZone) =>
                  updateWorkingHours((current) => ({ ...current, timeZone }))
                }
                value={workingHours.timeZone}
              >
                {timeZoneOptions.map((zone) => (
                  <SelectItem key={zone} value={zone}>
                    {zone.replace(/_/g, " ")}
                  </SelectItem>
                ))}
              </Select>
            </SettingsRow>
            <SettingsRow
              description={hoursError ? <span className="text-destructive">{hoursError}</span> : undefined}
              htmlFor={startId}
              label="Hours"
              stackOnMobile
            >
              <div className="flex items-center gap-2">
                <Input
                  aria-label="Start time"
                  className="w-28"
                  id={startId}
                  max={minutesToTimeInput(Math.max(0, workingHours.endMinutes - 1))}
                  onChange={(event) => {
                    const minutes = timeInputToMinutes(event.currentTarget.value);
                    if (minutes != null) {
                      updateWorkingHours((current) => ({ ...current, startMinutes: minutes }));
                    }
                  }}
                  type="time"
                  value={minutesToTimeInput(workingHours.startMinutes)}
                />
                <span className="text-[13px] text-muted-foreground">to</span>
                {endsAtEndOfDay ? (
                  <Input aria-label="End time" className="w-28" id={endId} readOnly value="24:00" />
                ) : (
                  <Input
                    aria-label="End time"
                    className="w-28"
                    id={endId}
                    min={minutesToTimeInput(
                      Math.min(WORKING_HOURS_END_OF_DAY_MINUTES - 1, workingHours.startMinutes + 1),
                    )}
                    onChange={(event) => {
                      const minutes = timeInputToMinutes(event.currentTarget.value);
                      if (minutes != null) {
                        updateWorkingHours((current) => ({ ...current, endMinutes: minutes }));
                      }
                    }}
                    type="time"
                    value={minutesToTimeInput(workingHours.endMinutes)}
                  />
                )}
              </div>
            </SettingsRow>
            <SettingsRow htmlFor={endOfDayId} label="Work until midnight">
              <Switch
                checked={endsAtEndOfDay}
                disabled={
                  endsAtEndOfDay && workingHours.startMinutes >= WORKING_HOURS_END_OF_DAY_MINUTES - 1
                }
                id={endOfDayId}
                onCheckedChange={(checked: boolean) =>
                  updateWorkingHours((current) => ({
                    ...current,
                    endMinutes: checked
                      ? WORKING_HOURS_END_OF_DAY_MINUTES
                      : Math.max(current.startMinutes + 1, DEFAULT_WORKING_HOURS_END_MINUTES),
                  }))
                }
              />
            </SettingsRow>
            <SettingsRow label="Days" stackOnMobile>
              <div aria-label="Working days" className="flex flex-wrap gap-1" role="group">
                {WORKING_DAY_OPTIONS.map((day) => {
                  const selected = workingHours.weekdays.includes(day.value);
                  return (
                    <button
                      aria-label={day.name}
                      aria-pressed={selected}
                      className={`h-8 min-w-11 rounded-lg border px-2 text-[13px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring max-sm:h-11 ${
                        selected
                          ? "border-transparent bg-foreground/10 text-foreground"
                          : "border-border-subtle text-muted-foreground hover:bg-accent hover:text-foreground"
                      }`}
                      key={day.value}
                      onClick={() =>
                        updateWorkingHours((current) => ({
                          ...current,
                          weekdays: (selected
                            ? current.weekdays.filter((weekday) => weekday !== day.value)
                            : [...current.weekdays, day.value]
                          ).sort((left, right) => left - right),
                        }))
                      }
                      type="button"
                    >
                      {day.label}
                    </button>
                  );
                })}
              </div>
            </SettingsRow>
          </SettingsSection>

          <SettingsSection id="ai-notes" title="AI notes">
            <SettingsRow
              description="OpenMeet AI joins new meetings to take notes and captions."
              htmlFor={aiNotesId}
              label="Take notes by default"
            >
              <Switch
                checked={aiNotesDefaultEnabled}
                id={aiNotesId}
                onCheckedChange={(checked: boolean) =>
                  void persist(checked, aiNotesDefaultEnabled, setAiNotesDefaultEnabled, {
                    aiNotesDefaultEnabled: String(checked),
                  })
                }
              />
            </SettingsRow>
            <SettingsRow
              description="The format new meetings start with."
              label="Default template"
              labelId={templateId}
              stackOnMobile
            >
              <Select
                aria-labelledby={templateId}
                className="@lg:w-64"
                onValueChange={(value) =>
                  void persist(value, selectedTemplate, setSelectedTemplate, {
                    defaultNotesTemplate: value,
                  })
                }
                value={selectedTemplate}
              >
                {templateOptions
                  .filter((template) => template.selectable)
                  .map((template) => (
                    <SelectItem key={template.key} value={template.key}>
                      {template.label}
                    </SelectItem>
                  ))}
              </Select>
            </SettingsRow>
          </SettingsSection>

          <div id="custom-templates">
            <NotesTemplatesPanel
              onTemplateDeleted={(deletedId) => {
                if (selectedTemplate === deletedId) setSelectedTemplate(DEFAULT_NOTES_TEMPLATE);
              }}
              onTemplatesChange={setCustomTemplates}
              templates={customTemplates}
            />
          </div>
        </TabsContent>

        <TabsContent className={PANEL_CLASS} value="notifications">
          <SettingsSection
            description="Activity always shows in the sidebar. Invitations and cancellations always arrive by calendar email."
            id="notifications"
            title="Email"
          >
            <SettingsRow
              description="When AI notes are ready or a meeting is about to start."
              htmlFor={emailId}
              label="Email me about activity"
            >
              <Switch
                checked={emailNotificationsEnabled}
                id={emailId}
                onCheckedChange={(checked: boolean) =>
                  void persist(checked, emailNotificationsEnabled, setEmailNotificationsEnabled, {
                    emailNotificationsEnabled: String(checked),
                  })
                }
              />
            </SettingsRow>
          </SettingsSection>
        </TabsContent>

        <TabsContent className={PANEL_CLASS} value="appearance">
          <SettingsSection id="appearance" title="Appearance">
            <SettingsRow description="Saved on this device." label="Theme" labelId={themeId} stackOnMobile>
              <SegmentedControl
                aria-labelledby={themeId}
                disabled={themeContext == null}
                onValueChange={(value) => themeContext?.setTheme(value)}
                options={[
                  { icon: <Sun />, label: "Light", value: "light" as const },
                  { icon: <Moon />, label: "Dark", value: "dark" as const },
                ]}
                value={theme}
              />
            </SettingsRow>
            <SettingsRow
              description="Also the language OpenMeet writes your AI notes in."
              label="Language"
              labelId={languageId}
              stackOnMobile
            >
              <Select
                aria-labelledby={languageId}
                className="@lg:w-48"
                onValueChange={(value) =>
                  void persist(value, preferredLanguage, setPreferredLanguage, {
                    preferredLanguage: value,
                  })
                }
                value={preferredLanguage}
              >
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="ar">العربية</SelectItem>
              </Select>
            </SettingsRow>
          </SettingsSection>
        </TabsContent>

        <TabsContent className={PANEL_CLASS} value="security">
          {/* The anchor lives on a wrapper so Base UI keeps owning the panel id. */}
          <div id="security">
            <AccountSecurityPanel email={user.email} name={user.name} />
          </div>
        </TabsContent>

        <TabsContent className={`${PANEL_CLASS} flex flex-col gap-4`} value="agent-connections">
          {/* The anchor lives on a wrapper so Base UI keeps owning the panel id
              that links it back to its tab. */}
          <div className="flex flex-col gap-4" id="agent-connections">
            <AgentConnectionsPanel {...agentConnections} />
            <p className="text-sm text-secondary-foreground">
              Register your own OAuth client or read the full audit log in{" "}
              <Link className="text-foreground underline underline-offset-4" href="/settings/agents">
                advanced agent settings
              </Link>
              .
            </p>
          </div>
        </TabsContent>
      </Tabs>
    </>
  );
}
