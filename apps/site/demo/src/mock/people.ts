// The Fieldstone team, the same people apps/web/scripts/seed-demo.mjs creates,
// so the demo, the docs screenshots and the mobile app tell one story.
// The visitor is signed in as Maya Chen.

import { call } from "./services";

export interface DemoPerson {
  department: string;
  email: string;
  /** Portal user id. */
  id: string;
  jobTitle: string;
  key: PersonKey;
  language: "ar" | "en";
  name: string;
  /** The Rocket.Chat-side id and username, used by messaging DTOs. */
  chatId: string;
  username: string;
  timeZone: string;
}

export type PersonKey = "alex" | "daniel" | "jordan" | "lena" | "maya" | "omar" | "priya" | "sam";

function person(
  key: PersonKey,
  name: string,
  email: string,
  department: string,
  jobTitle: string,
  language: "ar" | "en" = "en",
  timeZone = "America/New_York",
): DemoPerson {
  return {
    chatId: `rc-${key}`,
    department,
    email,
    id: `user-${key}`,
    jobTitle,
    key,
    language,
    name,
    timeZone,
    username: key,
  };
}

export const people: Record<PersonKey, DemoPerson> = {
  alex: person("alex", "Alex Morgan", "alex@example.com", "Engineering", "Software engineer"),
  daniel: person("daniel", "Daniel Brooks", "daniel@example.com", "Sales", "Account executive", "en", "America/Chicago"),
  jordan: person("jordan", "Jordan Park", "jordan@example.com", "Engineering", "Software engineer", "en", "America/Los_Angeles"),
  lena: person("lena", "Lena Fischer", "lena@example.com", "Marketing", "Product marketing", "en", "Europe/Berlin"),
  maya: person("maya", "Maya Chen", "maya@example.com", "Product", "Head of product"),
  omar: person("omar", "Omar Haddad", "omar@example.com", "Engineering", "Engineering lead", "ar", "Asia/Dubai"),
  priya: person("priya", "Priya Nair", "priya@example.com", "Design", "Product designer", "en", "Europe/London"),
  sam: person("sam", "Sam Rivera", "sam@example.com", "Support", "Support lead"),
};

export const PEOPLE_KEYS = Object.keys(people) as PersonKey[];
export const viewer = people.maya;

/** The built-in meeting and chat assistant (username "agent"). */
export const assistant = {
  chatId: "rc-agent",
  email: "openmeet-ai@agents.openmeet.local",
  id: "user-openmeet-ai",
  name: "OpenMeet AI",
  username: "agent",
};

export const ORGANIZATION = { id: "openmeet-default-organization", name: "Fieldstone", slug: "fieldstone" };

export function personById(id: string | null | undefined): DemoPerson | null {
  if (!id) return null;
  return Object.values(people).find((entry) => entry.id === id || entry.chatId === id || entry.username === id || entry.email === id) ?? null;
}

export function firstName(person: Pick<DemoPerson, "name">) {
  return person.name.split(" ")[0];
}

/** The signed-in user as `requireCurrentUser()` returns it (lib/auth.ts CurrentUser). */
export function currentUser() {
  // Settings and Profile saves (src/mock/domains/profile.ts) override these.
  const overrides = call<Partial<ReturnType<typeof baseCurrentUser>>>("account.userOverrides") ?? {};
  return { ...baseCurrentUser(), ...overrides };
}

function baseCurrentUser() {
  return {
    aiNotesDefaultEnabled: true,
    defaultNotesTemplate: "general",
    email: viewer.email,
    emailNotificationsEnabled: true,
    id: viewer.id,
    image: null as string | null,
    name: viewer.name,
    organizationId: call<{ id: string }>("teams.active")?.id ?? ORGANIZATION.id,
    personalRoomSlug: "maya-chen",
    preferredLanguage: "en",
    recordingDefaultEnabled: false,
    sessionScope: "full" as const,
  };
}
