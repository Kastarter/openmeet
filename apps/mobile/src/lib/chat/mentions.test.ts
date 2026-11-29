import { activeMentionQuery, applyMention, humanizeMentions, liveTokens, rankCandidates, serializeMentions } from "./mentions";

const omar = { kind: "person" as const, name: "Omar Haddad", username: "om_omar_ce9aadfbae" };

describe("activeMentionQuery", () => {
  it("finds the @word at the cursor", () => {
    expect(activeMentionQuery("hi @om", 6)).toEqual({ query: "om", start: 3 });
    expect(activeMentionQuery("@", 1)).toEqual({ query: "", start: 0 });
    expect(activeMentionQuery("(@ma", 4)).toEqual({ query: "ma", start: 1 });
  });

  it("ignores emails, finished words and text after a space", () => {
    expect(activeMentionQuery("maya@exa", 8)).toBeNull();
    expect(activeMentionQuery("hi @omar there", 14)).toBeNull();
    expect(activeMentionQuery("no mention", 10)).toBeNull();
  });

  it("only looks before the cursor", () => {
    expect(activeMentionQuery("@om rest", 3)).toEqual({ query: "om", start: 0 });
  });
});

describe("applyMention", () => {
  it("inserts the name with a trailing space and returns a token", () => {
    const result = applyMention("hi @om", { query: "om", start: 3 }, omar);
    expect(result.text).toBe("hi @Omar Haddad ");
    expect(result.cursor).toBe(16);
    expect(result.token).toEqual({ label: "@Omar Haddad", username: "om_omar_ce9aadfbae" });
  });

  it("does not double the space before following text", () => {
    expect(applyMention("@o thanks", { query: "o", start: 0 }, omar).text).toBe("@Omar Haddad thanks");
  });

  it("uses the username for @all and @here", () => {
    expect(applyMention("@a", { query: "a", start: 0 }, { kind: "special", name: "Everyone", username: "all" }).text).toBe("@all ");
  });
});

describe("serializeMentions", () => {
  it("swaps labels for usernames", () => {
    const tokens = [{ label: "@Omar Haddad", username: "om_omar_ce9aadfbae" }];
    expect(serializeMentions("hey @Omar Haddad, ok?", tokens)).toBe("hey @om_omar_ce9aadfbae, ok?");
  });

  it("prefers the longest label and leaves near matches alone", () => {
    const tokens = [
      { label: "@Omar", username: "om_omar_1" },
      { label: "@Omar Haddad", username: "om_omar_2" },
    ];
    expect(serializeMentions("@Omar Haddad and @Omar but not @Omarion", tokens)).toBe("@om_omar_2 and @om_omar_1 but not @Omarion");
  });

  it("drops tokens whose label was edited away", () => {
    const tokens = [{ label: "@Omar Haddad", username: "om_omar_ce9aadfbae" }];
    expect(liveTokens("hey @Omar Hadd", tokens)).toEqual([]);
    expect(serializeMentions("hey @Omar Hadd", tokens)).toBe("hey @Omar Hadd");
  });

  it("round-trips through humanizeMentions for editing", () => {
    const original = "ping @om_omar_ce9aadfbae and @all";
    const human = humanizeMentions(original);
    expect(human.text).toBe("ping @Omar and @all");
    expect(serializeMentions(human.text, human.tokens)).toBe(original);
  });
});

describe("rankCandidates", () => {
  const people = [
    { kind: "person" as const, name: "Priya Nair", username: "om_priya_1" },
    { kind: "person" as const, name: "Omar Haddad", username: "om_omar_1" },
    { kind: "person" as const, name: "Sam Romero", username: "om_sam_1" },
  ];

  it("ranks prefix matches before word and substring matches", () => {
    expect(rankCandidates(people, "om").map((person) => person.name)).toEqual(["Omar Haddad", "Sam Romero"]);
    expect(rankCandidates(people, "rom").map((person) => person.name)).toEqual(["Sam Romero"]);
    expect(rankCandidates(people, "ha").map((person) => person.name)).toEqual(["Omar Haddad"]);
  });

  it("ignores the generated om_ prefix every username shares", () => {
    const named = [
      { kind: "person" as const, name: "Alex Morgan", username: "om_alex_1" },
      { kind: "person" as const, name: "Omar Haddad", username: "om_omar_1" },
    ];
    expect(rankCandidates(named, "om").map((person) => person.name)).toEqual(["Omar Haddad"]);
  });

  it("returns the first few for an empty query", () => {
    expect(rankCandidates(people, "", 2)).toHaveLength(2);
  });
});
