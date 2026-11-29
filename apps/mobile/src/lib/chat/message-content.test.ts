import { fileDetail, messageMedia, parseCallInvite, proxyFileId, reactionChips, reactionEmoji, searchEmoji } from "./message-content";

const base = "/api/messaging/rooms/R1/messages/M1/files";

describe("messageMedia", () => {
  it("shows an uploaded image once, with its thumbnail, full file and size", () => {
    const media = messageMedia({
      attachments: [
        {
          authorName: null,
          description: null,
          imageUrl: `${base}/thumb1?name=flow.png`,
          link: null,
          metadata: { image_dimensions: { height: 300, width: 480 }, image_preview: "abc" },
          text: null,
          title: "flow.png",
          titleLink: `${base}/full1?name=flow.png`,
          type: "file",
        },
      ],
      files: [
        { id: "full1", name: "flow.png", size: 89095, type: "image/png", url: `${base}/full1?name=flow.png` },
        { id: "thumb1", metadata: { typeGroup: "thumb" }, name: "thumb-flow.png", size: 100, type: "image/png", url: `${base}/thumb1?name=flow.png` },
      ],
    });
    expect(media).toEqual([
      {
        height: 300,
        key: "image-thumb1-0",
        kind: "image",
        name: "flow.png",
        preview: "abc",
        size: 89095,
        thumbnailUrl: `${base}/thumb1?name=flow.png`,
        type: "image/png",
        url: `${base}/full1?name=flow.png`,
        width: 480,
      },
    ]);
  });

  it("lists plain files and skips anything that is not a portal proxy URL", () => {
    const media = messageMedia({
      attachments: [],
      files: [
        { id: "f1", name: "brief.pdf", size: 36061, type: "application/pdf", url: `${base}/f1?name=brief.pdf` },
        { id: "f2", name: "evil.pdf", url: "https://evil.example/x.pdf" },
      ],
    });
    expect(media).toEqual([{ key: "f1", kind: "file", name: "brief.pdf", size: 36061, type: "application/pdf", url: `${base}/f1?name=brief.pdf` }]);
  });

  it("reads file ids from proxy paths", () => {
    expect(proxyFileId(`${base}/abc%20d?name=x`)).toBe("abc d");
    expect(proxyFileId("/other/path")).toBeNull();
  });

  it("accepts only root-relative proxy paths (the session cookie goes with them)", () => {
    expect(proxyFileId(`https://evil.example${base}/f1`)).toBeNull();
    expect(proxyFileId(`@evil.example${base}/f1`)).toBeNull();
    expect(proxyFileId(`//evil.example${base}/f1`)).toBeNull();
    expect(proxyFileId(`/x${base}/f1`)).toBeNull();
    expect(proxyFileId("/api/messaging/rooms/r@evil/messages/m/files/f")).toBeNull();
  });

  it("describes files", () => {
    expect(fileDetail("dispatch-2-launch-brief.pdf", 36061)).toBe("PDF · 35 KB");
    expect(fileDetail("notes", 3 * 1024 * 1024)).toBe("3.0 MB");
    expect(fileDetail("a.TXT", null)).toBe("TXT");
  });
});

describe("parseCallInvite", () => {
  it("recognizes the call message the server posts", () => {
    expect(parseCallInvite("[Join video call](/m/bright-sync-JLmXSX_zGej-dzbC52N68g)")).toEqual({
      mode: "video",
      path: "/m/bright-sync-JLmXSX_zGej-dzbC52N68g",
      slug: "bright-sync-JLmXSX_zGej-dzbC52N68g",
    });
    expect(parseCallInvite("[Join audio call](/m/abc?audio=1)")).toEqual({ mode: "audio", path: "/m/abc?audio=1", slug: "abc" });
  });

  it("accepts absolute links only on the same server", () => {
    expect(parseCallInvite("[Join video call](http://localhost:3001/m/abc)", "http://localhost:3001")?.slug).toBe("abc");
    expect(parseCallInvite("[Join video call](https://evil.example/m/abc)", "http://localhost:3001")).toBeNull();
    expect(parseCallInvite("[Join video call](https://evil.example/m/abc)")).toBeNull();
  });

  it("ignores other text and other paths", () => {
    expect(parseCallInvite("Join video call at /m/abc")).toBeNull();
    expect(parseCallInvite("[Join video call](/m/abc/notes)")).toBeNull();
    expect(parseCallInvite("see [Join video call](/m/abc) now")).toBeNull();
  });
});

describe("reactions", () => {
  it("maps shortnames to emoji", () => {
    expect(reactionEmoji(":thumbsup:")).toBe("👍");
    expect(reactionEmoji(":heart:")).toBe("❤️");
    expect(reactionEmoji(":+1:")).toBe("👍");
    expect(reactionEmoji(":made_up:")).toBe(":made_up:");
  });

  it("builds chips with counts and whether I reacted", () => {
    const chips = reactionChips(
      {
        reactions: {
          ":eyes:": { count: 2, mineReacted: false, usernames: ["a", "b"] },
          ":tada:": { usernames: ["me"] },
          ":zero:": { count: 0, usernames: [] },
        },
      },
      "me",
    );
    expect(chips.map((chip) => [chip.emoji, chip.count, chip.mine])).toEqual([
      ["👀", 2, false],
      ["🎉", 1, true],
    ]);
  });

  it("searches the picker", () => {
    expect(searchEmoji("rocket").map((entry) => entry.shortname)).toContain("rocket");
    expect(searchEmoji("").length).toBeGreaterThan(1000);
  });
});
