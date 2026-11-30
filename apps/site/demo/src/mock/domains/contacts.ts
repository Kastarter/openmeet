// Contacts: the org directory (app/(portal)/contacts/data.ts) and favorites
// (/api/contacts/favorites). Chat and "Meet now" from a contact go through the
// messaging and meetings domains' own routes.

import { db } from "../db";
import { httpError, route } from "../http";
import { people, PEOPLE_KEYS, viewer } from "../people";

interface ContactsSlice {
  favorites: string[];
}

const contacts = db.define<ContactsSlice>("contacts", () => ({
  favorites: [people.omar.id, people.priya.id],
}));

/** Same shape and order as getContactsDirectory(). */
export function contactsDirectory() {
  const favorites = new Set(contacts().favorites);
  return PEOPLE_KEYS.map((key) => people[key])
    .filter((person) => person.id !== viewer.id)
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((person) => ({
      department: person.department,
      email: person.email,
      favorite: favorites.has(person.id),
      hasAvatar: false,
      id: person.id,
      jobTitle: person.jobTitle,
      name: person.name,
    }));
}

route("GET", "/api/contacts/favorites", () => ({ favoriteContactIds: [...contacts().favorites] }));

route("POST", "/api/contacts/favorites", ({ body }) => {
  const input = (body ?? {}) as { contactUserId?: unknown; favorite?: unknown };
  const id = typeof input.contactUserId === "string" ? input.contactUserId : "";
  if (!id || typeof input.favorite !== "boolean") httpError(400, { error: "contactUserId and favorite are required." });
  if (!Object.values(people).some((person) => person.id === id && person.id !== viewer.id)) {
    httpError(404, { error: "That person is not in your organization." });
  }
  const slice = contacts();
  slice.favorites = slice.favorites.filter((entry) => entry !== id);
  if (input.favorite) slice.favorites.push(id);
  db.commit();
  return { favorite: input.favorite, favoriteContactIds: [...slice.favorites] };
});
