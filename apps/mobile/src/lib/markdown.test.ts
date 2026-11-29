import { inlineText, parseInline, parseMarkdown, safeLinkUrl } from "./markdown";

describe("markdown blocks", () => {
  it("parses headings, paragraphs, rules and quotes", () => {
    expect(parseMarkdown("# Title\n\nFirst line\nsecond line\n\n---\n> quoted\n> more")).toEqual([
      { level: 1, text: "Title", type: "heading" },
      { text: "First line\nsecond line", type: "paragraph" },
      { type: "rule" },
      { text: "quoted\nmore", type: "quote" },
    ]);
  });

  it("parses bullet, numbered, nested and task lists", () => {
    const [bullets, numbered] = parseMarkdown("- one\n  - nested\n- [x] done\n- [ ] todo\n\n3. three\n4. four");
    expect(bullets).toEqual({
      items: [
        { checked: null, depth: 0, text: "one" },
        { checked: null, depth: 1, text: "nested" },
        { checked: true, depth: 0, text: "done" },
        { checked: false, depth: 0, text: "todo" },
      ],
      ordered: false,
      start: 1,
      type: "list",
    });
    expect(numbered).toMatchObject({ ordered: true, start: 3 });
  });

  it("keeps fenced code verbatim, including an unterminated fence while streaming", () => {
    expect(parseMarkdown("```ts\nconst a = **1**;\n```\nafter")).toEqual([
      { language: "ts", text: "const a = **1**;", type: "code" },
      { text: "after", type: "paragraph" },
    ]);
    expect(parseMarkdown("```\npartial")).toEqual([{ language: "", text: "partial", type: "code" }]);
  });

  it("parses tables and pads short rows", () => {
    expect(parseMarkdown("| Owner | Due |\n| --- | :-: |\n| Maya | Fri |\n| Sam |")).toEqual([
      { header: ["Owner", "Due"], rows: [["Maya", "Fri"], ["Sam", ""]], type: "table" },
    ]);
  });
});

describe("markdown inline", () => {
  it("parses emphasis, code and links", () => {
    expect(parseInline("a **bold** and *it* `x*y` ~~gone~~")).toEqual([
      { text: "a ", type: "text" },
      { children: [{ text: "bold", type: "text" }], type: "strong" },
      { text: " and ", type: "text" },
      { children: [{ text: "it", type: "text" }], type: "em" },
      { text: " ", type: "text" },
      { text: "x*y", type: "code" },
      { text: " ", type: "text" },
      { children: [{ text: "gone", type: "text" }], type: "strike" },
    ]);
    expect(parseInline("[site](https://openmeet.io) and https://x.io/a.")).toEqual([
      { children: [{ text: "site", type: "text" }], type: "link", url: "https://openmeet.io" },
      { text: " and ", type: "text" },
      { children: [{ text: "https://x.io/a", type: "text" }], type: "link", url: "https://x.io/a" },
      { text: ".", type: "text" },
    ]);
  });

  it("never makes unsafe links live and leaves snake_case and unclosed markers alone", () => {
    expect(parseInline("[x](javascript:alert(1))")[0]).toEqual({ text: "x", type: "text" });
    expect(safeLinkUrl("mailto:a@b.c")).toBe("mailto:a@b.c");
    expect(inlineText(parseInline("snake_case_name and **open"))).toBe("snake_case_name and **open");
  });
});
