import type { DirectoryPerson } from "../api/meeting-types";

/**
 * The directory also matches generated chat usernames (`om_…`), so a short
 * query like "om" returns everyone. Keep people whose name or email matches,
 * names starting with the query first.
 */
export function matchPeople(people: DirectoryPerson[], query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return people;
  const score = (person: DirectoryPerson) => {
    const name = person.name.toLowerCase();
    if (name.startsWith(needle) || name.split(/\s+/).some((word) => word.startsWith(needle))) return 0;
    const email = person.email.toLowerCase();
    if (email.startsWith(needle)) return 1;
    // The address part only: every "….com" would match "om".
    if (name.includes(needle) || email.split("@")[0]!.includes(needle)) return 2;
    return 3;
  };
  return people
    .map((person) => ({ person, rank: score(person) }))
    .filter((entry) => entry.rank < 3)
    .sort((a, b) => a.rank - b.rank || a.person.name.localeCompare(b.person.name))
    .map((entry) => entry.person);
}
