#!/usr/bin/env node
// Builds the static site into apps/site/dist:
//
// - the landing page from src/ (index.html gets the shared header),
// - the docs from docs/**/*.md: one folder with index.html per page
//   (/docs/agents/create-your-first-agent/), the page's Markdown next to it
//   (/docs/agents/create-your-first-agent.md) and a search index,
// - the screenshots the pages use, copied from docs/images,
// - the in-browser demo from demo/ into dist/demo (a Vite build of the real
//   apps/web client components on a mock API; see docs/project/web-demo.md).
//
//   npm ci --ignore-scripts         # the app workspaces the demo bundles
//   npm ci --prefix apps/site       # marked and highlight.js, build-time only
//   npm ci --prefix apps/site/demo  # Vite, build-time only
//   node apps/site/build.mjs
//
// Any static host can serve dist/ (GitHub Pages, an S3 bucket, Caddy). The
// output has no runtime dependencies: plain HTML, CSS and JavaScript.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import hljs from "highlight.js";
import { Marked } from "marked";

// A content hash on each stylesheet and script URL, so a browser never runs
// last deploy's copy against a new page.
const assetVersion = (file) =>
  createHash("sha256").update(readFileSync(new URL(file, import.meta.url))).digest("hex").slice(0, 10);
const ASSET_VERSION = {
  docsCss: assetVersion("./src/docs/docs.css"),
  docsJs: assetVersion("./src/docs/docs.js"),
  siteCss: assetVersion("./src/site.css"),
  siteJs: assetVersion("./src/site.js"),
};

const siteDir = path.dirname(fileURLToPath(import.meta.url));
const repoDir = path.resolve(siteDir, "../..");
const srcDir = path.join(siteDir, "src");
const docsDir = path.join(siteDir, "docs");
const distDir = path.join(siteDir, "dist");
const imagesDir = path.join(repoDir, "docs/images");
const SITE_URL = "https://openmeet.io";
const GITHUB_URL = "https://github.com/Kastarter/openmeet";

// Sidebar sections, in order. A page's folder picks its section.
const SECTIONS = [
  { dir: "", title: "Getting started" },
  { dir: "using", title: "Using OpenMeet" },
  { dir: "agents", title: "Build agents" },
  { dir: "self-hosting", title: "Self-hosting" },
  { dir: "project", title: "Project" },
];

// Links in the docs header (and at the top of the phone sidebar).
const DOCS_LINKS = [
  { href: "/docs/", label: "Guides", match: (url) => !url.startsWith("/docs/agents/") && !url.startsWith("/docs/self-hosting/") },
  { href: "/docs/agents/", label: "Agents", match: (url) => url.startsWith("/docs/agents/") },
  { href: "/docs/self-hosting/install/", label: "Self-hosting", match: (url) => url.startsWith("/docs/self-hosting/") },
  { href: "/", label: "Website", match: () => false },
];

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

const stripTags = (html) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");

const slugify = (text) =>
  stripTags(text)
    .toLowerCase()
    .replace(/[`'"’]/g, "")
    .replace(/[^a-z0-9_]+/g, "-")
    .replace(/^-+|-+$/g, "");

// ---------------------------------------------------------------------------
// Icons and shared header
// ---------------------------------------------------------------------------

const ICONS = {
  arrow: '<svg class="arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>',
  github:
    '<svg viewBox="0 0 24 24" aria-hidden="true" class="gh"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>',
  moon: '<svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>',
  sun: '<svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="menu-open" d="M4 7h16M4 12h16M4 17h16"/><path class="menu-close" d="M6 6l12 12M18 6 6 18"/></svg>',
  copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"/></svg>',
  file: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
  chevron: '<svg class="chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 4 4 4-4 4"/></svg>',
  spark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.5 2.5M15.2 15.2l2.5 2.5M6.3 17.7l2.5-2.5M15.2 8.8l2.5-2.5"/></svg>',
  back: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m10 4-4 4 4 4"/></svg>',
  next: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 4 4 4-4 4"/></svg>',
};

const themeToggle = `<button class="icon-button" type="button" id="theme-toggle" aria-label="Switch to dark theme">
          ${ICONS.moon}
          ${ICONS.sun}
        </button>`;

/**
 * The floating nav shared by the landing page and the docs: the progressive
 * blur, the logo, one translucent pill of links and the actions. `docs` swaps
 * the section links for the docs links and a search field.
 */
function renderHeader({ variant, url = "/" }) {
  const blur = '<div class="nav-blur" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>';
  if (variant === "landing") {
    return `${blur}
  <header class="nav" id="nav">
    <div class="wrap nav-inner">
      <a class="brand" href="#top" aria-label="OpenMeet home">
        <img src="images/logo.svg" width="28" height="28" alt="">
        <span>OpenMeet</span>
      </a>
      <nav class="nav-pill" id="nav-menu" aria-label="Sections">
        <a href="#replaces">Product</a>
        <a href="#day">Tour</a>
        <a href="#agents">Agents</a>
        <a href="#compare">Compare</a>
        <a href="/docs/">Docs</a>
        <a class="nav-stars" href="${GITHUB_URL}" aria-label="OpenMeet on GitHub">
          ${ICONS.github}
          <span class="nav-stars-label">GitHub</span>
          <span class="nav-stars-count" id="star-count"></span>
        </a>
        <a class="nav-menu-only" href="#apps">Apps</a>
      </nav>
      <div class="nav-actions">
        ${themeToggle}
        <a class="button button-primary button-small nav-cta" href="#install">Get started</a>
        <button class="icon-button menu-button" type="button" id="menu-toggle" aria-expanded="false" aria-controls="nav-menu" aria-label="Open menu">
          ${ICONS.menu}
        </button>
      </div>
    </div>
  </header>`;
  }

  const links = DOCS_LINKS.map(
    (link) => `<a href="${link.href}"${link.match(url) ? ' aria-current="true"' : ""}>${link.label}</a>`,
  ).join("\n        ");
  return `${blur}
  <header class="nav nav-docs" id="nav">
    <div class="wrap-docs nav-inner">
      <div class="nav-brand-group">
        <a class="brand" href="/" aria-label="OpenMeet home">
          <img src="/images/logo.svg" width="28" height="28" alt="">
          <span>OpenMeet</span>
        </a>
        <a class="nav-docs-label" href="/docs/">Documentation</a>
      </div>
      <nav class="nav-pill" aria-label="Documentation">
        <button class="search-trigger" type="button" data-search-open aria-haspopup="dialog" aria-controls="search-dialog">
          ${ICONS.search}
          <span>Search</span>
          <kbd class="search-kbd"><span data-mod-key>⌘</span>K</kbd>
        </button>
        ${links}
      </nav>
      <div class="nav-actions">
        <button class="icon-button search-icon-button" type="button" data-search-open aria-haspopup="dialog" aria-controls="search-dialog" aria-label="Search the docs">
          ${ICONS.search}
        </button>
        ${themeToggle}
        <a class="button button-primary button-small nav-cta" href="${GITHUB_URL}">${ICONS.github}<span>GitHub</span></a>
        <button class="icon-button menu-button" type="button" id="sidebar-toggle" aria-expanded="false" aria-controls="docs-sidebar" aria-label="Open navigation">
          ${ICONS.menu}
        </button>
      </div>
    </div>
  </header>`;
}

// ---------------------------------------------------------------------------
// Markdown
// ---------------------------------------------------------------------------

function parseFrontMatter(source, file) {
  const match = /^---\n([\s\S]*?)\n---\n?/.exec(source);
  if (!match) throw new Error(`${file}: missing front matter`);
  const data = {};
  for (const line of match[1].split("\n")) {
    const field = /^([A-Za-z]+):\s*(.*)$/.exec(line);
    if (!field) continue;
    let value = field[2].trim();
    if (/^".*"$/.test(value)) value = value.slice(1, -1);
    data[field[1]] = /^-?\d+(\.\d+)?$/.test(value) ? Number(value) : value;
  }
  if (!data.title || !data.description) throw new Error(`${file}: front matter needs title and description`);
  return { body: source.slice(match[0].length), data };
}

const LANGUAGE_LABELS = {
  bash: "Shell",
  sh: "Shell",
  shell: "Shell",
  js: "JavaScript",
  javascript: "JavaScript",
  mjs: "JavaScript",
  json: "JSON",
  python: "Python",
  py: "Python",
  yaml: "YAML",
  ts: "TypeScript",
  http: "HTTP",
  text: "Text",
  ini: "Env",
  dotenv: "Env",
};

function renderMarkdown(markdown) {
  const headings = [];
  const usedIds = new Map();
  const uniqueId = (text) => {
    const base = slugify(text) || "section";
    const count = usedIds.get(base) ?? 0;
    usedIds.set(base, count + 1);
    return count ? `${base}-${count}` : base;
  };

  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        const id = uniqueId(html);
        if (depth === 2 || depth === 3) headings.push({ depth, id, text: stripTags(html) });
        if (depth === 1) return `<h2 id="${id}">${html}</h2>\n`;
        return `<h${depth} id="${id}"><a class="heading-anchor" href="#${id}" aria-hidden="true" tabindex="-1">#</a>${html}</h${depth}>\n`;
      },
      code({ text, lang = "" }) {
        const [language = "", ...rest] = lang.trim().split(/\s+/);
        const title = /title="([^"]+)"/.exec(rest.join(" "))?.[1];
        const known = language && hljs.getLanguage(language === "dotenv" ? "ini" : language);
        const highlighted = known
          ? hljs.highlight(text, { ignoreIllegals: true, language: language === "dotenv" ? "ini" : language }).value
          : escapeHtml(text);
        const label = title ?? LANGUAGE_LABELS[language] ?? "";
        const head = label ? `<div class="code-head"><span>${escapeHtml(label)}</span></div>` : "";
        return `<div class="code-block${head ? " has-head" : ""}">${head}<button class="code-copy" type="button" aria-label="Copy code">${ICONS.copy}<span class="code-copy-label">Copy</span></button><pre tabindex="0"><code class="hljs${language ? ` language-${escapeHtml(language)}` : ""}">${highlighted}</code></pre></div>\n`;
      },
      blockquote({ tokens }) {
        const body = this.parser.parse(tokens);
        const callout = /^<p>\[!(NOTE|TIP|WARNING)\]\s*/.exec(body);
        if (!callout) return `<blockquote>${body}</blockquote>\n`;
        const kind = callout[1].toLowerCase();
        const label = { note: "Note", tip: "Tip", warning: "Warning" }[kind];
        return `<div class="callout callout-${kind}" role="note"><p class="callout-label">${label}</p><p>${body.slice(callout[0].length)}</div>\n`;
      },
      table(token) {
        const cell = (item, tag) => {
          const align = item.align ? ` style="text-align:${item.align}"` : "";
          return `<${tag}${align}>${this.parser.parseInline(item.tokens)}</${tag}>`;
        };
        const head = `<tr>${token.header.map((item) => cell(item, "th")).join("")}</tr>`;
        const rows = token.rows.map((row) => `<tr>${row.map((item) => cell(item, "td")).join("")}</tr>`).join("");
        return `<div class="table-wrap" tabindex="0"><table><thead>${head}</thead><tbody>${rows}</tbody></table></div>\n`;
      },
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        const external = /^https?:\/\//.test(href) && !href.startsWith(SITE_URL);
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";
        return `<a href="${escapeHtml(href)}"${titleAttr}${external ? ' rel="noreferrer"' : ""}>${text}</a>`;
      },
      image({ href, text }) {
        return `<img src="${escapeHtml(href)}" alt="${escapeHtml(text)}" loading="lazy" decoding="async">`;
      },
    },
  });

  let html = marked.parse(markdown);
  // A list right after <!-- cards --> renders as a grid of link cards.
  html = html.replace(/<!-- cards -->\s*<ul>([\s\S]*?)<\/ul>/g, (_, items) => {
    const cards = [...items.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(([, item]) => {
      const link = /<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>\s*(?:[:.]\s*)?([\s\S]*)/.exec(item.trim());
      if (!link) return `<li>${item}</li>`;
      return `<li class="card"><a href="${link[1]}"><span class="card-title">${link[2]}${ICONS.arrow}</span><span class="card-text">${link[3].trim()}</span></a></li>`;
    });
    return `<ul class="card-grid">${cards.join("")}</ul>`;
  });
  // Tutorial pages number their h2s up to <!-- steps-end -->.
  html = html.replace("<!-- steps-end -->", '<div class="steps-end" hidden></div>');
  return { headings, html };
}

/** Plain text for search: one entry per page section (intro, then each h2/h3). */
function searchSections(markdown) {
  const sections = [{ heading: null, id: null, lines: [] }];
  const used = new Map();
  let inFence = false;
  for (const line of markdown.split("\n")) {
    if (/^```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    const heading = !inFence && /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) {
      const text = heading[2].replace(/`/g, "");
      const base = slugify(text) || "section";
      const count = used.get(base) ?? 0;
      used.set(base, count + 1);
      if (heading[1].length <= 3) {
        sections.push({ heading: text, id: count ? `${base}-${count}` : base, lines: [] });
        continue;
      }
    }
    if (inFence) continue;
    sections.at(-1).lines.push(line);
  }
  return sections
    .map((section) => ({
      heading: section.heading,
      id: section.id,
      text: section.lines
        .join(" ")
        .replace(/<!--[\s\S]*?-->/g, " ")
        .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
        .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
        .replace(/[`*]/g, "")
        .replace(/(^|\s)[-|>#]+(?=\s)/g, " ")
        .replace(/\|/g, " ")
        .replace(/\[!(NOTE|TIP|WARNING)\]/g, " ")
        .replace(/-{3,}/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 700),
    }))
    .filter((section) => section.heading || section.text);
}

// ---------------------------------------------------------------------------
// Tool reference, generated from the agent gateway's OpenAPI document
// ---------------------------------------------------------------------------

const TOOL_GROUPS = [
  { title: "Agent conversations", match: (scope) => scope.startsWith("agent-conversations:") },
  { title: "Meetings and notes", match: (scope) => scope.startsWith("meetings:") || scope === "notes:read" },
  { title: "Calendar and availability", match: (scope) => scope === "calendar:write" || scope === "availability:read" },
  { title: "Messages and channels", match: (scope) => scope.startsWith("messages:") },
  { title: "Action items", match: (scope) => scope.startsWith("action-items:") },
  { title: "People and notifications", match: (scope) => scope === "people:read" || scope === "notifications:read" },
];

function schemaType(schema) {
  if (!schema) return "any";
  if (schema.anyOf) return schema.anyOf.map(schemaType).join(" or ");
  if (schema.enum) return schema.enum.map((value) => (value === null ? "null" : `\`${JSON.stringify(value)}\``)).join(", ");
  if (schema.const !== undefined) return `\`${JSON.stringify(schema.const)}\``;
  const type = Array.isArray(schema.type) ? schema.type.join(" or ") : schema.type;
  if (type === "array") return `array of ${schemaType(schema.items)}`;
  return type ?? "any";
}

const isInstantField = (name) => /(At|Until|InstanceDate)$|^(start|end|from|to)$/.test(name);

function schemaNotes(name, schema) {
  const notes = [];
  const inner = schema.anyOf?.find((item) => item.type !== "null") ?? schema;
  const items = inner.type === "array" ? inner : null;
  const num = (value) => Number(value).toLocaleString("en");
  // Zod's refinements do not survive JSON Schema; instants are ISO strings.
  if (isInstantField(name) && inner.type === "string") {
    notes.push("ISO 8601 instant with an offset or `Z`");
  } else if (inner.minLength !== undefined || inner.maxLength !== undefined) {
    notes.push(
      inner.maxLength === undefined
        ? `at least ${num(inner.minLength)} characters`
        : inner.minLength
          ? `${num(inner.minLength)} to ${num(inner.maxLength)} characters`
          : `up to ${num(inner.maxLength)} characters`,
    );
  }
  const maximum = inner.maximum >= Number.MAX_SAFE_INTEGER ? undefined : inner.maximum;
  if (inner.minimum !== undefined || maximum !== undefined) {
    notes.push(maximum === undefined ? `at least ${num(inner.minimum)}` : `${num(inner.minimum ?? 0)} to ${num(maximum)}`);
  }
  if (items && (items.minItems !== undefined || items.maxItems !== undefined)) {
    notes.push(`up to ${items.maxItems} items${items.minItems ? `, at least ${items.minItems}` : ""}`);
  }
  if (inner.format === "email" || inner.items?.format === "email") notes.push("email addresses");
  if (schema.default !== undefined) notes.push(`default \`${JSON.stringify(schema.default)}\``);
  return notes.join("; ");
}

const WRITE_SAFETY_FIELDS = new Set(["confirm", "confirmationToken", "dryRun", "idempotencyKey"]);

function renderToolReference(openapi) {
  const tools = Object.values(openapi.paths).map(({ post }) => ({
    description: post.description,
    name: post.operationId,
    schema: post.requestBody.content["application/json"].schema,
    title: post.summary,
    write: post.tags.includes("writes"),
  }));
  const scopeOf = (tool) => toolScopes.get(tool.name);
  const lines = [];
  for (const group of TOOL_GROUPS) {
    const members = tools.filter((tool) => group.match(scopeOf(tool))).sort((a, b) => a.name.localeCompare(b.name));
    if (!members.length) continue;
    lines.push(`## ${group.title}`, "");
    for (const tool of members) {
      // Writes that take dryRun need a dry run and a confirmation; the agent
      // conversation writes (post and edit as the agent) do not.
      const confirmed = Boolean(tool.schema.properties?.dryRun);
      lines.push(`### ${tool.name}`, "");
      lines.push(`${tool.description}`, "");
      lines.push(
        `\`POST /api/agent/v1/${tool.name}\` · scope \`${scopeOf(tool)}\` · ${confirmed ? "write, [dry run first](#writes-dry-run-then-confirm)" : tool.write ? "write" : "read"}`,
        "",
      );
      const properties = Object.entries(tool.schema.properties ?? {}).filter(([name]) => !WRITE_SAFETY_FIELDS.has(name));
      const required = new Set(tool.schema.required ?? []);
      if (!properties.length) {
        lines.push("Takes an empty object, `{}`.", "");
        continue;
      }
      lines.push("| Field | Type | Required | Notes |", "| --- | --- | --- | --- |");
      const isRequired = ([name, schema]) => required.has(name) && schema.default === undefined;
      for (const [name, schema] of properties.sort((a, b) => Number(isRequired(b)) - Number(isRequired(a)) || a[0].localeCompare(b[0]))) {
        lines.push(`| \`${name}\` | ${schemaType(schema).replace(/\|/g, "\\|")} | ${isRequired([name, schema]) ? "Yes" : "No"} | ${schemaNotes(name, schema) || " "} |`);
      }
      if (confirmed) lines.push("", "Plus the write fields `dryRun`, `confirm`, `confirmationToken` and `idempotencyKey`.");
      lines.push("");
    }
  }
  const grouped = new Set(tools.filter((tool) => TOOL_GROUPS.some((group) => group.match(scopeOf(tool)))).map((tool) => tool.name));
  const missing = tools.filter((tool) => !grouped.has(tool.name)).map((tool) => tool.name);
  if (missing.length) throw new Error(`Tool reference: no group for ${missing.join(", ")}. Add one to TOOL_GROUPS in build.mjs.`);
  return lines.join("\n");
}

// The OpenAPI snapshot has no scopes, so read them, and check the tool list,
// from the gateway's source. A tool added or removed in the app fails the
// build until the snapshot is refreshed.
const toolScopes = new Map();
async function checkToolSnapshot(openapi) {
  const source = await readFile(path.join(repoDir, "apps/web/lib/agent-gateway/tools.ts"), "utf8");
  const block = source.slice(source.indexOf("export const AGENT_TOOL_DEFINITIONS = {"), source.indexOf("} as const satisfies"));
  for (const match of block.matchAll(/^  ([a-z_]+): \{[\s\S]*?scope: "([^"]+)"/gm)) toolScopes.set(match[1], match[2]);
  const inSource = [...toolScopes.keys()].sort();
  const inSnapshot = Object.values(openapi.paths).map(({ post }) => post.operationId).sort();
  if (inSource.join() !== inSnapshot.join()) {
    throw new Error(
      `apps/site/docs/agents/openapi.json is out of date with apps/web/lib/agent-gateway/tools.ts.\n` +
        `  source:   ${inSource.join(", ")}\n  snapshot: ${inSnapshot.join(", ")}\n` +
        `Refresh it from a running app: curl -s http://localhost:3001/api/agent/v1/openapi.json > apps/site/docs/agents/openapi.json`,
    );
  }
}

// ---------------------------------------------------------------------------
// agents.md: the one-file guide for coding agents, served at /agents.md
// ---------------------------------------------------------------------------

/** Reads one value out of an app source file, or fails the build. */
async function sourceFact(file, pattern, label) {
  const source = await readFile(path.join(repoDir, file), "utf8");
  const match = pattern.exec(source);
  if (!match) throw new Error(`agents.md: could not read ${label} from ${file}. Update the pattern in build.mjs.`);
  return match[1];
}

const parseStringList = (text) => [...text.matchAll(/"([^"]+)"/g)].map((match) => match[1]);

/**
 * Fills apps/site/agents.md from the app's source: the tool list (checked
 * against AGENT_TOOL_DEFINITIONS by checkToolSnapshot), the scopes with their
 * descriptions, and the limits. A placeholder without a value fails the build.
 */
async function renderAgentsGuide(openapi) {
  const scopesFile = "apps/web/lib/agent-gateway/scopes.ts";
  const scopesSource = await readFile(path.join(repoDir, scopesFile), "utf8");
  const listAfter = (name) => {
    const match = new RegExp(`export const ${name}[^=]*= \\[([\\s\\S]*?)\\]`).exec(scopesSource);
    if (!match) throw new Error(`agents.md: ${name} not found in ${scopesFile}`);
    return parseStringList(match[1]);
  };
  const allScopes = listAfter("AGENT_SCOPES");
  const agentBaseScopes = listAfter("AGENT_CONVERSATION_SCOPES");
  const defaultScopes = listAfter("DEFAULT_AGENT_SCOPES");
  const details = new Map();
  for (const match of scopesSource.matchAll(/^  "?([a-z:_-]+)"?: \{\s*description:\s*"([^"]+)",\s*label: "[^"]*",\s*write: (true|false)/gm)) {
    details.set(match[1], { description: match[2], write: match[3] === "true" });
  }
  const undocumented = allScopes.filter((scope) => !details.has(scope));
  if (undocumented.length) throw new Error(`agents.md: no AGENT_SCOPE_DETAILS entry parsed for ${undocumented.join(", ")}`);
  const optionalAgentScopes = parseStringList(
    await sourceFact("apps/web/lib/agents/catalog.ts", /export const AGENT_WEBHOOK_OPTIONAL_SCOPES = \[([\s\S]*?)\]/, "AGENT_WEBHOOK_OPTIONAL_SCOPES"),
  );

  const toolsByScope = new Map();
  for (const [tool, scope] of toolScopes) toolsByScope.set(scope, [...(toolsByScope.get(scope) ?? []), tool].sort());
  const unknownScope = [...toolsByScope.keys()].filter((scope) => !allScopes.includes(scope));
  if (unknownScope.length) throw new Error(`agents.md: tools use scopes missing from AGENT_SCOPES: ${unknownScope.join(", ")}`);
  const code = (value) => `\`${value}\``;
  const scopeRows = allScopes.map((scope) => {
    const { description, write } = details.get(scope);
    const externalAgent = agentBaseScopes.includes(scope) ? "Always" : optionalAgentScopes.includes(scope) ? "Optional" : "No";
    const personal = agentBaseScopes.includes(scope) ? "No" : "Yes";
    const tools = (toolsByScope.get(scope) ?? []).map(code).join(", ") || "None";
    return `| ${code(scope)} | ${description.replace(/\|/g, "\\|")} | ${write ? "Write" : "Read"} | ${personal} | ${externalAgent} | ${tools} |`;
  });
  const scopesTable = [
    "| Scope | Allows | Kind | OAuth and personal tokens | External agent | Tools |",
    "| --- | --- | --- | --- | --- | --- |",
    ...scopeRows,
  ].join("\n");

  const firstSentence = (text) => (/^(.*?[.!?])(\s|$)/.exec(text)?.[1] ?? text).replace(/\|/g, "\\|");
  const toolRows = Object.values(openapi.paths)
    .map(({ post }) => post)
    .sort((a, b) => a.operationId.localeCompare(b.operationId))
    .map((post) => {
      const name = post.operationId;
      const schema = post.requestBody.content["application/json"].schema;
      const kind = !post.tags.includes("writes") ? "Read" : schema.properties?.dryRun ? "Write, dry run first" : "Write, acts at once";
      const agentsOnly = /^Registered agents only \(client-credentials token\)\.\s*/;
      const description = `${agentsOnly.test(post.description) ? "External agents only. " : ""}${firstSentence(post.description.replace(agentsOnly, ""))}`;
      return `| ${code(name)} | ${code(toolScopes.get(name))} | ${kind} | ${description} |`;
    });
  const toolsTable = ["| Tool | Scope | Kind | What it does |", "| --- | --- | --- | --- |", ...toolRows].join("\n");

  const values = {
    defaultScopes: defaultScopes.map(code).join(", "),
    readLimit: await sourceFact("apps/web/lib/agent-gateway/tools.ts", /const READ_LIMIT = \{ limit: (\d+), windowMs: 60_000 \}/, "READ_LIMIT"),
    writeLimit: await sourceFact("apps/web/lib/agent-gateway/tools.ts", /const WRITE_LIMIT = \{ limit: (\d+), windowMs: 60_000 \}/, "WRITE_LIMIT"),
    editLimit: await sourceFact("apps/web/lib/agent-gateway/tools.ts", /const AGENT_EDIT_LIMIT = \{ limit: (\d+), windowMs: 60_000 \}/, "AGENT_EDIT_LIMIT"),
    tokenLimit: await sourceFact("apps/web/app/api/agent/oauth/token/route.ts", /limit: (\d+),\s*scope: "agent-token-exchange",\s*windowMs: 60_000/, "token rate limit"),
    runsPerAgent: await sourceFact("apps/web/lib/agents/triggers.ts", /const AGENT_RUNS_PER_MINUTE = (\d+);/, "AGENT_RUNS_PER_MINUTE"),
    runsPerPerson: await sourceFact("apps/web/lib/agents/triggers.ts", /const AGENT_RUNS_PER_PERSON_PER_MINUTE = (\d+);/, "AGENT_RUNS_PER_PERSON_PER_MINUTE"),
    webhookMaxAttempts: await sourceFact("apps/web/lib/agents/catalog.ts", /export const AGENT_WEBHOOK_MAX_ATTEMPTS = (\d+);/, "AGENT_WEBHOOK_MAX_ATTEMPTS"),
    webhookRetryDelays: (await sourceFact("apps/web/lib/agents/webhook.ts", /const RETRY_DELAYS_SECONDS = \[([\d,\s]+)\];/, "RETRY_DELAYS_SECONDS"))
      .split(",")
      .map((value) => value.trim())
      .join(", "),
  };

  let guide = (await readFile(path.join(siteDir, "agents.md"), "utf8"))
    .replace("<!-- @scopes -->", scopesTable)
    .replace("<!-- @tools -->", toolsTable)
    .replace(/\{\{(\w+)\}\}/g, (_, name) => {
      if (!(name in values)) throw new Error(`agents.md: unknown placeholder {{${name}}}`);
      return values[name];
    });
  if (/<!-- @\w+ -->/.test(guide)) throw new Error("agents.md: a <!-- @... --> placeholder was not filled");
  // Every tool name the prose mentions must exist, so a rename fails here.
  // (Tool names start with a verb; error codes and OAuth fields do not.)
  const toolLike = /`((?:add|book|create|delete|edit|get|list|post|read|rsvp|search|send|update)(?:_[a-z]+)+)`/g;
  const mentioned = new Set([...guide.matchAll(toolLike)].map((match) => match[1]));
  const unknownTools = [...mentioned].filter((name) => !toolScopes.has(name));
  if (unknownTools.length) throw new Error(`agents.md mentions tools that do not exist: ${unknownTools.join(", ")}`);
  return guide;
}

/** /llms.txt (llmstxt.org): what the site is, the agents guide, and every docs page's Markdown. */
function renderLlmsTxt(pages) {
  const lines = [
    "# OpenMeet",
    "",
    "> OpenMeet is a self-hosted, open-source (AGPL-3.0) workspace for chat, video meetings, calendar and AI meeting notes. Each company runs its own server; agents connect to it over MCP (/api/mcp), REST (/api/agent/v1) or signed webhooks.",
    "",
    `Coding agents: read ${SITE_URL}/agents.md first. It covers authentication, MCP setup, webhook agents, REST, scopes, tools, errors and limits in one file. Every docs page below is also available as Markdown.`,
    "",
    "## Agents guide",
    "",
    `- [agents.md](${SITE_URL}/agents.md): One-file guide for coding agents that connect to OpenMeet or build an OpenMeet agent`,
  ];
  for (const section of SECTIONS) {
    const members = pages.filter((page) => page.section === section);
    if (!members.length) continue;
    lines.push("", `## ${section.title}`, "");
    for (const page of members) lines.push(`- [${page.title}](${SITE_URL}${page.mdUrl}): ${page.description}`);
  }
  lines.push("", "## Optional", "", `- [Source code](${GITHUB_URL})`, `- [Agent starters](${GITHUB_URL}/tree/main/examples/agents)`);
  return `${lines.join("\n")}\n`;
}

// ---------------------------------------------------------------------------
// Docs pages
// ---------------------------------------------------------------------------

async function listMarkdown(dir) {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await listMarkdown(full)));
    else if (entry.name.endsWith(".md") && entry.name !== "README.md") files.push(full);
  }
  return files;
}

async function loadPages(openapi) {
  const pages = [];
  for (const file of await listMarkdown(docsDir)) {
    const relative = path.relative(docsDir, file).split(path.sep).join("/");
    const { body, data } = parseFrontMatter(await readFile(file, "utf8"), relative);
    const dir = path.posix.dirname(relative) === "." ? "" : path.posix.dirname(relative);
    const name = path.posix.basename(relative, ".md");
    const section = SECTIONS.find((entry) => entry.dir === dir);
    if (!section) throw new Error(`${relative}: folder "${dir}" is not in SECTIONS`);
    const slug = name === "index" ? dir : dir ? `${dir}/${name}` : name;
    let markdown = body.trim();
    if (markdown.includes("<!-- tool-reference -->")) {
      markdown = markdown.replace("<!-- tool-reference -->", renderToolReference(openapi));
    }
    pages.push({
      ...data,
      file: relative,
      prompt: data.prompt === true || data.prompt === "true" || (data.prompt === undefined && dir === "agents"),
      group: data.group ?? null,
      markdown,
      mdUrl: slug ? `/docs/${slug}.md` : "/docs/index.md",
      order: data.order ?? 100,
      section,
      slug,
      url: slug ? `/docs/${slug}/` : "/docs/",
    });
  }
  pages.sort(
    (a, b) =>
      SECTIONS.indexOf(a.section) - SECTIONS.indexOf(b.section) ||
      a.order - b.order ||
      a.title.localeCompare(b.title),
  );
  return pages;
}

function renderSidebar(pages, current) {
  const sections = SECTIONS.map((section) => {
    const members = pages.filter((page) => page.section === section);
    const items = [];
    const seenGroups = new Set();
    for (const page of members) {
      if (!page.group) {
        items.push(navLink(page, current));
        continue;
      }
      if (seenGroups.has(page.group)) continue;
      seenGroups.add(page.group);
      const groupPages = members.filter((entry) => entry.group === page.group);
      const open = groupPages.includes(current);
      items.push(`<li><details class="nav-group"${open ? " open" : ""}>
            <summary><span>${escapeHtml(page.group)}</span>${ICONS.chevron}</summary>
            <ul>${groupPages.map((entry) => navLink(entry, current)).join("")}</ul>
          </details></li>`);
    }
    return `<div class="sidebar-section">
          <p class="sidebar-heading">${escapeHtml(section.title)}</p>
          <ul>${items.join("")}</ul>
        </div>`;
  });
  // The sheet's footer has the Website link, so the list leaves it out.
  const topLinks = DOCS_LINKS.filter((link) => link.href !== "/").map(
    (link) => `<a href="${link.href}"${link.match(current.url) ? ' aria-current="true"' : ""}>${link.label}</a>`,
  ).join("");
  return `<aside class="docs-sidebar" id="docs-sidebar" aria-label="Documentation pages">
      <div class="sidebar-panel" tabindex="-1">
        <div class="sidebar-sheet-head">
          <button class="icon-button" type="button" data-sidebar-close aria-label="Close navigation"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg></button>
        </div>
        <nav class="sidebar-top-links" aria-label="Documentation areas"><p class="sidebar-heading">Docs</p>${topLinks}</nav>
        <nav aria-label="Pages">
        ${sections.join("\n        ")}
        </nav>
        <div class="sidebar-foot">
          <a href="/">Website</a>
          <a class="button button-primary" href="${GITHUB_URL}">GitHub</a>
        </div>
      </div>
    </aside>
    <div class="sidebar-scrim" data-sidebar-close hidden></div>`;
}

function navLink(page, current) {
  const active = page === current;
  return `<li><a href="${page.url}"${active ? ' aria-current="page"' : ""}>${escapeHtml(page.navTitle ?? page.title)}</a></li>`;
}

function renderToc(headings, extraClass = "") {
  if (headings.length < 2) return "";
  const items = headings
    .map((heading) => `<li class="toc-depth-${heading.depth}"><a href="#${heading.id}">${escapeHtml(heading.text)}</a></li>`)
    .join("");
  return `<ul class="toc-list ${extraClass}">${items}</ul>`;
}

// "Copy prompt": a ready-made request for a coding agent (Claude Code, Cursor,
// Codex...) that links the Markdown of every page it needs to build an agent.
const PROMPT_DOCS = [
  ["Everything in one file: auth, MCP, webhooks, REST, scopes, tools, errors, limits", "/agents.md"],
  ["Tutorial with a complete working example", "/docs/agents/create-your-first-agent.md"],
  ["Webhook events, headers and the signature check", "/docs/agents/webhooks.md"],
  ["Agent API: tokens, replying, streaming, limits and errors", "/docs/agents/api.md"],
  ["Tools reference with every argument", "/docs/agents/tools.md"],
  ["Scopes and approvals", "/docs/agents/scopes.md"],
];

function agentPrompt(page) {
  const docs = PROMPT_DOCS.some(([, url]) => url === page.mdUrl) || page.url === "/docs/"
    ? PROMPT_DOCS
    : [[`This page (${page.title})`, page.mdUrl], ...PROMPT_DOCS];
  return [
    "Build me an OpenMeet agent that [describe what it should do].",
    "",
    "OpenMeet is a self-hosted chat and meetings app. My server is https://[your-openmeet-server].",
    "An external OpenMeet agent is a small web service: OpenMeet POSTs signed JSON events to it when someone @mentions it or messages it, and it replies through OpenMeet's REST API.",
    "",
    "Read these docs (Markdown) before you write code:",
    ...docs.map(([label, url]) => `- ${label}: ${SITE_URL}${url}`),
    `- Starter code in Node and Python: ${GITHUB_URL}/tree/main/examples/agents`,
    "",
    "Requirements:",
    "- Verify X-OpenMeet-Signature against the raw request body and reject timestamps more than 300 seconds old.",
    "- Answer 2xx within 10 seconds, then do the work. Ignore event ids you have already handled.",
    "- Get an access token with the client credentials grant, cache it, and fetch a new one on 401.",
    "- Reply with post_agent_message, and stream long replies by editing that message with edit_agent_message.",
    "- Read OPENMEET_URL, OPENMEET_CLIENT_ID, OPENMEET_CLIENT_SECRET and OPENMEET_SIGNING_SECRET from the environment. Never hardcode secrets.",
    "- Tell me how to register the agent in OpenMeet (Agents & apps > Connect your agent) and how to run it.",
  ].join("\n");
}

function renderPage(page, pages, index) {
  const { headings, html } = renderMarkdown(page.markdown);
  page.headings = headings;
  const previous = pages[index - 1];
  const next = pages[index + 1];
  const pager = `<nav class="pager" aria-label="Previous and next page">
          ${previous ? `<a class="pager-link pager-prev" href="${previous.url}" rel="prev"><span class="pager-dir">${ICONS.back}Previous</span><span class="pager-title">${escapeHtml(previous.title)}</span></a>` : "<span></span>"}
          ${next ? `<a class="pager-link pager-next" href="${next.url}" rel="next"><span class="pager-dir">Next${ICONS.next}</span><span class="pager-title">${escapeHtml(next.title)}</span></a>` : "<span></span>"}
        </nav>`;
  const toc = renderToc(headings);
  const sourcePath = `apps/site/docs/${page.file}`;
  const title = page.url === "/docs/" ? "OpenMeet documentation" : `${page.title} | OpenMeet docs`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(page.description)}">
  <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#0b0b0c" media="(prefers-color-scheme: dark)">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${escapeHtml(page.title)}">
  <meta property="og:description" content="${escapeHtml(page.description)}">
  <meta property="og:url" content="${SITE_URL}${page.url}">
  <meta property="og:image" content="${SITE_URL}/images/hero-chat.png">
  <link rel="canonical" href="${SITE_URL}${page.url}">
  <link rel="alternate" type="text/markdown" href="${page.mdUrl}">
  <link rel="icon" href="/images/logo.svg" type="image/svg+xml">
  <link rel="preload" href="/fonts/switzer-400.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/switzer-600.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/site.css?v=${ASSET_VERSION.siteCss}">
  <link rel="stylesheet" href="/docs/docs.css?v=${ASSET_VERSION.docsCss}">
  <script>
    document.documentElement.classList.add("js");
    try {
      var saved = localStorage.getItem("openmeet-site-theme");
      if (saved === "light" || saved === "dark") document.documentElement.dataset.theme = saved;
    } catch (error) {}
  </script>
</head>
<body class="docs-body">
  <a class="skip" href="#content">Skip to content</a>
  ${renderHeader({ url: page.url, variant: "docs" })}

  <div class="wrap-docs docs-shell">
    ${renderSidebar(pages, page)}

    <main class="docs-main" id="main">
      <article class="docs-article" id="content" tabindex="-1">
        <header class="docs-header">
          <p class="docs-eyebrow">${escapeHtml(page.group ?? page.section.title)}</p>
          <h1>${escapeHtml(page.title)}</h1>
          <p class="docs-lead">${escapeHtml(page.description)}</p>
          <div class="docs-actions">
            <button class="docs-action" type="button" data-copy-markdown="${page.mdUrl}">${ICONS.copy}<span>Copy Markdown</span></button>
            <a class="docs-action" href="${page.mdUrl}">${ICONS.file}<span>View Markdown</span></a>
            ${page.prompt ? `<button class="docs-action docs-action-prompt" type="button" data-copy-prompt="${escapeHtml(agentPrompt(page))}">${ICONS.spark}<span>Copy prompt for a coding agent</span></button>` : ""}
          </div>
        </header>
        ${toc ? `<details class="toc-mobile"><summary>On this page${ICONS.chevron}</summary><nav aria-label="On this page">${renderToc(headings)}</nav></details>` : ""}
        <div class="prose${page.steps ? " prose-steps" : ""}">
${html}
        </div>
        <div class="docs-feedback">
          <span>Help improve this page</span>
          <a href="${GITHUB_URL}/edit/main/${sourcePath}" rel="noreferrer">Edit on GitHub</a>
          <a href="${GITHUB_URL}/issues/new?title=${encodeURIComponent(`Docs: ${page.title}`)}" rel="noreferrer">Report an issue</a>
        </div>
        ${pager}
      </article>
      ${toc ? `<aside class="docs-toc" aria-label="On this page"><p class="toc-title">On this page</p>${toc}</aside>` : ""}
    </main>
  </div>

  <footer class="docs-footer">
    <div class="wrap-docs docs-footer-inner">
      <p>OpenMeet is open source under AGPL-3.0.</p>
      <nav aria-label="Footer">
        <a href="/">Website</a>
        <a href="${GITHUB_URL}">GitHub</a>
        <a href="${GITHUB_URL}/releases">Releases</a>
        <a href="/docs/project/security/">Security</a>
      </nav>
    </div>
  </footer>

  <dialog class="search-dialog" id="search-dialog" aria-label="Search the docs">
    <div class="search-box">
      <div class="search-field">
        ${ICONS.search}
        <input id="search-input" type="search" placeholder="Search the docs" autocomplete="off" spellcheck="false" aria-label="Search the docs" aria-controls="search-results" aria-autocomplete="list" role="combobox" aria-expanded="false">
        <button class="icon-button search-close" type="button" data-search-close aria-label="Close search"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      </div>
      <ul class="search-results" id="search-results" role="listbox" aria-label="Results"></ul>
      <p class="search-empty" id="search-status" role="status"></p>
      <div class="search-foot" aria-hidden="true"><span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span><span><kbd>↵</kbd> Open</span><span><kbd>Esc</kbd> Close</span></div>
    </div>
  </dialog>

  <script src="/docs/docs.js?v=${ASSET_VERSION.docsJs}" defer></script>
</body>
</html>
`;
}

// ---------------------------------------------------------------------------
// Build
// ---------------------------------------------------------------------------

const FONTS = {
  "switzer-300.woff2": "https://cdn.fontshare.com/wf/EW5HJEX6O4L64XUWQA2XU7Q6BZ3B4JA4/ZWUP4SQYHHMMSS5LFHFFBX6DXL7C3DTU/H5EOHLIZH5K7IZK6SGYJI75L4KV6FUO7.woff2",
  "switzer-300-italic.woff2": "https://cdn.fontshare.com/wf/4VXBC3FEORAU76DL5BGHFNI55RKWXZSX/G66T76FX64HG5CN7K5FPYPNZUZ73U2XV/VIBEJS7WAALPI7YO7IOVGRTLMVQJ5RTQ.woff2",
  "switzer-400.woff2": "https://cdn.fontshare.com/wf/BLNB4FAQFNK56DWWNF7PMGTCOTZHOEII/ST3WKSSDMBK2MIQQO3MAVYWLF4FTOLFV/6IN5WOLRCYP4G4MOCOHOMXNON6Q7MDAR.woff2",
  "switzer-500.woff2": "https://cdn.fontshare.com/wf/OYB4CXKJQXKTNSLJMTDQOIVUL2V5EL7S/WYO2P7DQVV5RNXGMCUO2HL4RJP4VFUAS/6XPIMU23OJVRY676OG5YVJMWEHWICATX.woff2",
  "switzer-600.woff2": "https://cdn.fontshare.com/wf/5SZVFDB7V52TI6ULVC6J3WQZQCIZVDV5/ODYPSTCUDMKSTYIPTV4CLQ7URIK7XYBJ/YS3VPNVO4B3TOJMEXDGFZQ4TLZGGSRZC.woff2",
};

async function fetchFonts() {
  const cacheDir = path.join(siteDir, ".cache/fonts");
  const outDir = path.join(distDir, "fonts");
  await mkdir(cacheDir, { recursive: true });
  await mkdir(outDir, { recursive: true });
  for (const [name, url] of Object.entries(FONTS)) {
    const cached = path.join(cacheDir, name);
    try {
      await readFile(cached);
    } catch {
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        await writeFile(cached, Buffer.from(await response.arrayBuffer()));
      } catch (error) {
        process.stderr.write(`Warning: could not fetch ${name} (${error.message}); pages will use the fallback font.\n`);
        continue;
      }
    }
    await cp(cached, path.join(outDir, name));
  }
}

// The demo: a Vite build in demo/ that bundles apps/web's client components.
// Any failure stops the site build; a site without its demo is not shipped.
async function buildDemo() {
  const demoDir = path.join(siteDir, "demo");
  const vite = path.join(demoDir, "node_modules/vite/bin/vite.js");
  if (!existsSync(vite)) {
    throw new Error("The demo needs its build tools: run `npm ci --prefix apps/site/demo` (and `npm ci --ignore-scripts` at the repo root).");
  }
  if (!existsSync(path.join(repoDir, "node_modules/react"))) {
    throw new Error("The demo bundles apps/web: run `npm ci --ignore-scripts` at the repo root first.");
  }
  const outDir = path.join(distDir, "demo");
  const result = spawnSync(process.execPath, [vite, "build", "--outDir", outDir, "--emptyOutDir", "--logLevel", "warn"], {
    cwd: demoDir,
    stdio: "inherit",
  });
  if (result.status !== 0) throw new Error(`The demo build failed (exit ${result.status ?? result.signal}).`);
  if (!existsSync(path.join(outDir, "index.html"))) throw new Error("The demo build wrote no index.html.");
  return directorySize(outDir);
}

async function directorySize(dir) {
  let total = 0;
  let javascript = 0;
  for (const entry of await readdir(dir, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const size = (await stat(path.join(entry.parentPath, entry.name))).size;
    total += size;
    if (entry.name.endsWith(".js")) javascript += size;
  }
  return { javascript, total };
}

const megabytes = (bytes) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

await rm(distDir, { force: true, recursive: true });
await mkdir(path.join(distDir, "images"), { recursive: true });
const demoSize = await buildDemo();

// Landing page: everything in src/, with the shared header in index.html.
for (const name of await readdir(srcDir)) {
  if (name === "docs") continue;
  await cp(path.join(srcDir, name), path.join(distDir, name), { recursive: true });
}
const landing = (await readFile(path.join(srcDir, "index.html"), "utf8")).replace(
  "<!-- @header -->",
  renderHeader({ variant: "landing" }),
);
const landingVersioned = landing
  .replace('href="site.css"', `href="site.css?v=${ASSET_VERSION.siteCss}"`)
  .replace('src="site.js"', `src="site.js?v=${ASSET_VERSION.siteJs}"`);
if (landingVersioned === landing) throw new Error("src/index.html should link site.css and site.js");
if (!landing.includes('id="nav"')) throw new Error("src/index.html needs the <!-- @header --> placeholder");
await writeFile(path.join(distDir, "index.html"), landingVersioned);

// Fonts: Switzer (Indian Type Foundry, ITF Free Font License, fontshare.com).
// The license allows self-hosting on our site but not redistributing the
// files through a repository, so they are not committed: the build fetches
// them from Fontshare into dist/fonts (cached in .cache/fonts). Without
// network the build still succeeds and pages use the metric-matched fallback.
await fetchFonts();

// Docs
const openapi = JSON.parse(await readFile(path.join(docsDir, "agents/openapi.json"), "utf8"));
await checkToolSnapshot(openapi);
const pages = await loadPages(openapi);
const docsOut = path.join(distDir, "docs");
await mkdir(docsOut, { recursive: true });
await cp(path.join(srcDir, "docs"), docsOut, { recursive: true });

const searchIndex = [];
const usedImages = new Set();
const collectImages = (html) => {
  for (const match of html.matchAll(/(?<![a-z0-9.-]\/)images\/([\w.-]+\.(?:png|gif|svg|jpg|webp))/g)) usedImages.add(match[1]);
};
collectImages(landing);
// og:image on every page points here with an absolute URL, which collectImages skips.
usedImages.add("hero-chat.png");

for (const [index, page] of pages.entries()) {
  const html = renderPage(page, pages, index);
  collectImages(html);
  const outDir = page.slug ? path.join(docsOut, page.slug) : docsOut;
  await mkdir(outDir, { recursive: true });
  await writeFile(path.join(outDir, "index.html"), html);
  const markdownFile = `# ${page.title}\n\n${page.description}\n\n${page.markdown.replace(/<!-- (cards|steps-end) -->\n?/g, "")}\n`;
  await writeFile(path.join(docsOut, page.slug ? `${page.slug}.md` : "index.md"), markdownFile);
  for (const section of searchSections(page.markdown)) {
    searchIndex.push({
      h: section.heading ?? undefined,
      s: page.group ?? page.section.title,
      t: page.title,
      u: section.id ? `${page.url}#${section.id}` : page.url,
      x: section.heading ? section.text : `${page.description} ${section.text}`.trim(),
    });
  }
}
await writeFile(path.join(docsOut, "search.json"), JSON.stringify(searchIndex));

// The coding-agent guide and the llms.txt index, served as-is from the root.
await writeFile(path.join(distDir, "agents.md"), await renderAgentsGuide(openapi));
await writeFile(path.join(distDir, "llms.txt"), renderLlmsTxt(pages));

// Check internal links, so a renamed page cannot leave a dead link behind.
const known = new Set(pages.map((page) => page.url));
const broken = [];
for (const page of pages) {
  for (const match of page.markdown.matchAll(/\]\((\/docs\/[^)#\s]*)(#[^)\s]*)?\)/g)) {
    const target = match[1].endsWith("/") ? match[1] : `${match[1]}/`;
    const targetPage = pages.find((entry) => entry.url === target);
    if (!known.has(target)) broken.push(`${page.url} -> ${match[1]}`);
    else if (match[2] && targetPage) {
      const anchor = match[2].slice(1);
      if (!renderMarkdown(targetPage.markdown).headings.some((heading) => heading.id === anchor) && !targetPage.markdown.includes(`id="${anchor}"`)) {
        broken.push(`${page.url} -> ${match[1]}${match[2]} (no such heading)`);
      }
    }
  }
}
for (const match of landing.matchAll(/href="(\/docs\/[^"#]*)"/g)) {
  if (!known.has(match[1])) broken.push(`landing -> ${match[1]}`);
}
if (broken.length) throw new Error(`Broken docs links:\n  ${broken.join("\n  ")}`);

for (const name of usedImages) {
  await cp(path.join(imagesDir, name), path.join(distDir, "images", name));
}

process.stdout.write(
  `Built ${path.relative(process.cwd(), distDir)}: landing page, agents.md, llms.txt, ${pages.length} docs pages, ${searchIndex.length} search entries, ${usedImages.size} images, demo ${megabytes(demoSize.total)} (${megabytes(demoSize.javascript)} JavaScript before compression).\n`,
);
