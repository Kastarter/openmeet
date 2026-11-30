// A small Markdown to ProseMirror JSON converter for the demo's seeded docs
// and canned OpenMeet AI drafts, in the Space doc schema (lib/spaces/doc-schema.ts:
// StarterKit, task lists, tables). Covers what the demo writes: headings,
// paragraphs, bullet, numbered and task lists, block quotes, and **bold**,
// *italic* and `code` inline. The real server uses marked plus the Tiptap
// HTML parser; this keeps that weight out of the demo.

export interface PmJson {
  attrs?: Record<string, unknown>;
  content?: PmJson[];
  marks?: Array<{ type: string }>;
  text?: string;
  type: string;
}

export function inline(text: string): PmJson[] {
  const nodes: PmJson[] = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > last) nodes.push({ text: text.slice(last, index), type: "text" });
    const token = match[0];
    if (token.startsWith("**")) nodes.push({ marks: [{ type: "bold" }], text: token.slice(2, -2), type: "text" });
    else if (token.startsWith("`")) nodes.push({ marks: [{ type: "code" }], text: token.slice(1, -1), type: "text" });
    else nodes.push({ marks: [{ type: "italic" }], text: token.slice(1, -1), type: "text" });
    last = index + token.length;
  }
  if (last < text.length) nodes.push({ text: text.slice(last), type: "text" });
  return nodes.filter((node) => node.text);
}

function paragraph(text: string): PmJson {
  const content = inline(text);
  return content.length ? { content, type: "paragraph" } : { type: "paragraph" };
}

/** Block nodes for a Markdown string. */
export function markdownToBlocks(markdown: string): PmJson[] {
  const blocks: PmJson[] = [];
  const lines = markdown.replace(/\r/g, "").split("\n");
  let index = 0;
  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      index += 1;
      continue;
    }
    const heading = /^(#{1,3})\s+(.*)$/.exec(line);
    if (heading) {
      blocks.push({ attrs: { level: heading[1].length }, content: inline(heading[2]), type: "heading" });
      index += 1;
      continue;
    }
    if (/^- \[( |x)\] /i.test(line)) {
      const items: PmJson[] = [];
      while (index < lines.length && /^- \[( |x)\] /i.test(lines[index])) {
        const checked = /^- \[x\]/i.test(lines[index]);
        items.push({ attrs: { checked }, content: [paragraph(lines[index].slice(6))], type: "taskItem" });
        index += 1;
      }
      blocks.push({ content: items, type: "taskList" });
      continue;
    }
    if (/^[-*] /.test(line)) {
      const items: PmJson[] = [];
      while (index < lines.length && /^[-*] /.test(lines[index])) {
        items.push({ content: [paragraph(lines[index].slice(2))], type: "listItem" });
        index += 1;
      }
      blocks.push({ content: items, type: "bulletList" });
      continue;
    }
    if (/^\d+\. /.test(line)) {
      const items: PmJson[] = [];
      while (index < lines.length && /^\d+\. /.test(lines[index])) {
        items.push({ content: [paragraph(lines[index].replace(/^\d+\. /, ""))], type: "listItem" });
        index += 1;
      }
      blocks.push({ attrs: { start: 1 }, content: items, type: "orderedList" });
      continue;
    }
    if (line.startsWith("> ")) {
      const quoted: string[] = [];
      while (index < lines.length && lines[index].startsWith("> ")) {
        quoted.push(lines[index].slice(2));
        index += 1;
      }
      blocks.push({ content: [paragraph(quoted.join(" "))], type: "blockquote" });
      continue;
    }
    // One line, one paragraph: the demo's text is written line by line.
    blocks.push(paragraph(line));
    index += 1;
  }
  return blocks;
}

export function markdownToDoc(markdown: string): PmJson {
  const content = markdownToBlocks(markdown);
  return { content: content.length ? content : [{ type: "paragraph" }], type: "doc" };
}

/** Plain text of a block list, for read views and summaries. */
export function blocksToMarkdown(blocks: PmJson[]): string {
  const textOf = (node: PmJson): string =>
    node.text ?? (node.content ?? []).map(textOf).join(node.type === "doc" ? "\n\n" : "");
  return blocks
    .map((block) => {
      if (block.type === "heading") return `${"#".repeat(Number(block.attrs?.level ?? 2))} ${textOf(block)}`;
      if (block.type === "bulletList") return (block.content ?? []).map((item) => `- ${textOf(item)}`).join("\n");
      if (block.type === "orderedList") return (block.content ?? []).map((item, i) => `${i + 1}. ${textOf(item)}`).join("\n");
      if (block.type === "taskList") {
        return (block.content ?? []).map((item) => `- [${item.attrs?.checked ? "x" : " "}] ${textOf(item)}`).join("\n");
      }
      if (block.type === "blockquote") return `> ${textOf(block)}`;
      return textOf(block);
    })
    .join("\n\n");
}
