import { parseInline, parseNotes } from "./notes-markdown";

describe("notes markdown", () => {
  it("parses headings, paragraphs and lists", () => {
    const blocks = parseNotes("# Summary\nWe agreed\nto ship.\n\n## Decisions\n- Ship Friday\n- Keep **beta** flag\n1. First\n2. Second\n");
    expect(blocks).toEqual([
      { level: 1, text: "Summary", type: "heading" },
      { text: "We agreed to ship.", type: "paragraph" },
      { level: 2, text: "Decisions", type: "heading" },
      { items: [{ checked: null, text: "Ship Friday" }, { checked: null, text: "Keep **beta** flag" }], ordered: false, type: "list" },
      { items: [{ checked: null, text: "First" }, { checked: null, text: "Second" }], ordered: true, type: "list" },
    ]);
  });

  it("reads task items, quotes, rules and deep headings", () => {
    const blocks = parseNotes("- [x] Done\n- [ ] Todo\n\n> Quoted\n---\n#### Small");
    expect(blocks).toEqual([
      { items: [{ checked: true, text: "Done" }, { checked: false, text: "Todo" }], ordered: false, type: "list" },
      { text: "Quoted", type: "quote" },
      { type: "rule" },
      { level: 3, text: "Small", type: "heading" },
    ]);
  });

  it("turns tables into bullet rows", () => {
    const blocks = parseNotes("| Owner | Task |\n|---|---|\n| Omar | Ship |");
    expect(blocks).toEqual([{ items: [{ checked: null, text: "Owner · Task" }, { checked: null, text: "Omar · Ship" }], ordered: false, type: "list" }]);
  });

  it("joins indented continuation lines into the item", () => {
    expect(parseNotes("- Long item\n  continues here")).toEqual([
      { items: [{ checked: null, text: "Long item continues here" }], ordered: false, type: "list" },
    ]);
  });

  it("parses inline marks", () => {
    expect(parseInline("A **bold** and *soft* `code` [link](https://x.y) end")).toEqual([
      { text: "A " },
      { bold: true, text: "bold" },
      { text: " and " },
      { italic: true, text: "soft" },
      { text: " " },
      { code: true, text: "code" },
      { text: " " },
      { text: "link" },
      { text: " end" },
    ]);
  });
});
