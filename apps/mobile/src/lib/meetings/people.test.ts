import type { DirectoryPerson } from "../api/meeting-types";
import { matchPeople } from "./people";

const person = (name: string, email: string): DirectoryPerson => ({ email, id: email, name, presence: "offline", username: `om_${email.split("@")[0]}` });

describe("people picker matching", () => {
  const people = [person("Alex Morgan", "alex@example.com"), person("Omar Haddad", "omar@example.com"), person("Priya Nair", "priya@example.com"), person("Tom Omari", "tom@example.com")];

  it("drops matches that only hit the generated username", () => {
    expect(matchPeople(people, "om").map((item) => item.name)).toEqual(["Omar Haddad", "Tom Omari"]);
  });

  it("ranks name starts before email and substring matches", () => {
    expect(matchPeople(people, "a").map((item) => item.name)).toEqual(["Alex Morgan", "Omar Haddad", "Priya Nair", "Tom Omari"]);
    expect(matchPeople(people, "priya@").map((item) => item.name)).toEqual(["Priya Nair"]);
    expect(matchPeople(people, "nair").map((item) => item.name)).toEqual(["Priya Nair"]);
  });

  it("returns everyone for an empty query", () => {
    expect(matchPeople(people, " ")).toHaveLength(4);
  });
});
