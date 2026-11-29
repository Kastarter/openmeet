import { isSafeUrl, mentionLabel, parseInline, parseMarkdown, plainText } from "./markdown";

describe("parseInline", () => {
  it("parses bold, italic, strike and code", () => {
    expect(parseInline("a **b** *c* ~~d~~ `e`")).toEqual([
      { text: "a ", type: "text" },
      { children: [{ text: "b", type: "text" }], type: "bold" },
      { text: " ", type: "text" },
      { children: [{ text: "c", type: "text" }], type: "italic" },
      { text: " ", type: "text" },
      { children: [{ text: "d", type: "text" }], type: "strike" },
      { text: " ", type: "text" },
      { text: "e", type: "code" },
    ]);
  });

  it("nests italic inside bold", () => {
    expect(parseInline("**very _much_**")).toEqual([
      {
        children: [
          { text: "very ", type: "text" },
          { children: [{ text: "much", type: "text" }], type: "italic" },
        ],
        type: "bold",
      },
    ]);
  });

  it("parses markdown links and bare urls without trailing punctuation", () => {
    expect(parseInline("[Docs](https://openmeet.io/docs) and https://example.com/a.")).toEqual([
      { label: "Docs", type: "link", url: "https://openmeet.io/docs" },
      { text: " and ", type: "text" },
      { label: "https://example.com/a", type: "link", url: "https://example.com/a" },
      { text: ".", type: "text" },
    ]);
  });

  it("keeps the label of an unsafe link as text", () => {
    expect(parseInline("[x](javascript:alert(1))")).toEqual([{ text: "x)", type: "text" }]);
    expect(parseInline("[x](javascript:void)")).toEqual([{ text: "x", type: "text" }]);
  });

  it("parses mentions with readable labels", () => {
    expect(parseInline("hi @om_maya_8dfc3a70ca and @all")).toEqual([
      { text: "hi ", type: "text" },
      { label: "@Maya", type: "mention", username: "om_maya_8dfc3a70ca" },
      { text: " and ", type: "text" },
      { label: "@all", type: "mention", username: "all" },
    ]);
  });

  it("does not treat emails or snake_case as markup", () => {
    expect(parseInline("mail maya@example.com about snake_case_name")).toEqual([
      { text: "mail maya@example.com about snake_case_name", type: "text" },
    ]);
  });
});

describe("parseMarkdown", () => {
  it("splits paragraphs, code fences, quotes and lists", () => {
    const blocks = parseMarkdown("Hello\nworld\n\n```js\nconst a = 1;\n```\n> quoted\n- one\n- two");
    expect(blocks.map((block) => block.type)).toEqual(["paragraph", "code", "quote", "list"]);
    expect(blocks[1]).toEqual({ text: "const a = 1;", type: "code" });
    expect(blocks[3]).toEqual({ items: [[{ text: "one", type: "text" }], [{ text: "two", type: "text" }]], type: "list" });
  });

  it("reads a one-line fence and strips heading marks", () => {
    expect(parseMarkdown("```x = 1```")).toEqual([{ text: "x = 1", type: "code" }]);
    expect(parseMarkdown("## Title")).toEqual([{ children: [{ text: "Title", type: "text" }], type: "paragraph" }]);
  });
});

describe("helpers", () => {
  it("labels generated usernames by first name", () => {
    expect(mentionLabel("om_omar_ce9aadfbae")).toBe("Omar");
    expect(mentionLabel("om_alex_iwczgdatx1")).toBe("Alex");
    expect(mentionLabel("agent")).toBe("agent");
  });

  it("allows only safe link targets", () => {
    expect(isSafeUrl("https://a.b")).toBe(true);
    expect(isSafeUrl("mailto:a@b.c")).toBe(true);
    expect(isSafeUrl("/m/slug")).toBe(true);
    expect(isSafeUrl("//evil.com")).toBe(false);
    expect(isSafeUrl("javascript:alert(1)")).toBe(false);
  });

  it("flattens to plain text", () => {
    expect(plainText("**Hi** @om_maya_8dfc3a70ca, see [docs](https://x.y)")).toBe("Hi @Maya, see docs");
  });
});
