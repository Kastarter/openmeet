#!/usr/bin/env node
// Compares packages/ui/src with the vendored library it replaced, which is kept
// in git history at REF. Prints three overlap measures:
//   1. CSS custom property declarations (`--name: value;`) found in both.
//   2. String literals of MIN_LEN or more characters found in both.
//   3. Private identifiers (non-exported function and const names) found in both.
// Usage: node scripts/check-ui-overlap.mjs [--ref <commit>] [--min <n>] [--list] [--strict]
// --strict exits 1 when any string literal or private identifier overlaps.

import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name, fallback) => {
  const at = args.indexOf(name);
  return at >= 0 && args[at + 1] ? args[at + 1] : fallback;
};

const REF = option("--ref", "880717f");
const MIN_LEN = Number(option("--min", "45"));
const ROOT = new URL("..", import.meta.url).pathname;
const SRC = join(ROOT, "packages/ui/src");

function git(...cmd) {
  return execFileSync("git", ["-C", ROOT, ...cmd], { encoding: "utf8", maxBuffer: 1 << 30 });
}

function oldFiles(pattern) {
  return git("ls-tree", "-r", "--name-only", REF, "packages/ui")
    .split("\n")
    .filter((path) => pattern.test(path));
}

function oldText(pattern) {
  return oldFiles(pattern)
    .map((path) => git("show", `${REF}:${path}`))
    .join("\n");
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const sourceFiles = walk(SRC);
const tsFiles = sourceFiles.filter((file) => /\.(ts|tsx)$/.test(file));
const cssFiles = sourceFiles.filter((file) => file.endsWith(".css"));

// 1. CSS declarations
const declPattern = /(--[\w-]+)\s*:\s*([^;{}]+);/g;
function declarations(text) {
  const out = new Set();
  for (const match of text.matchAll(declPattern)) out.add(`${match[1]}: ${match[2].trim()}`);
  return out;
}
function propertyNames(text) {
  const out = new Set();
  for (const match of text.matchAll(declPattern)) out.add(match[1]);
  return out;
}

const oldCss = oldText(/\.css$/);
const newCss = cssFiles.map((file) => readFileSync(file, "utf8")).join("\n");
const oldDecls = declarations(oldCss);
const newDecls = declarations(newCss);
const sharedDecls = [...newDecls].filter((decl) => oldDecls.has(decl));
const oldNames = propertyNames(oldCss);
const newNames = propertyNames(newCss);
const sharedNames = [...newNames].filter((name) => oldNames.has(name));

// 2. Long string literals
const oldJs = oldText(/\.js$/);
const literalPattern = /"((?:[^"\\\n]|\\.){1,})"|'((?:[^'\\\n]|\\.){1,})'|`((?:[^`\\$]|\\.){1,})`/g;
const sharedStrings = [];
for (const file of tsFiles) {
  const text = readFileSync(file, "utf8");
  for (const match of text.matchAll(literalPattern)) {
    const value = match[1] ?? match[2] ?? match[3];
    if (value.length >= MIN_LEN && oldJs.includes(value)) {
      sharedStrings.push({ file: relative(ROOT, file), value });
    }
  }
}

// 3. Private identifiers
const exported = new Set();
const declared = [];
const declPatternTs = /^(export\s+)?(?:async\s+)?(?:function\s+|const\s+|let\s+)([A-Za-z_$][\w$]*)/gm;
for (const file of tsFiles) {
  const text = readFileSync(file, "utf8");
  for (const match of text.matchAll(/export\s*\{([^}]*)\}/g)) {
    for (const part of match[1].split(",")) {
      const name = part.trim().split(/\s+as\s+/)[0].replace(/^type\s+/, "");
      if (name) exported.add(name);
    }
  }
  for (const match of text.matchAll(declPatternTs)) {
    if (match[1]) exported.add(match[2]);
    else declared.push({ file: relative(ROOT, file), name: match[2] });
  }
}
const sharedIdentifiers = declared.filter(
  ({ name }) =>
    !exported.has(name) &&
    name.length >= 6 &&
    new RegExp(`\\b(?:function|const|let|var)\\s+${name.replace(/\$/g, "\\$")}\\b`).test(oldJs),
);

console.log(`Reference: ${REF}`);
console.log(`CSS declarations shared: ${sharedDecls.length} of ${newDecls.size}`);
console.log(`CSS property names shared: ${sharedNames.length} of ${newNames.size}`);
console.log(`String literals (>= ${MIN_LEN} chars) shared: ${sharedStrings.length}`);
console.log(`Private identifiers shared: ${sharedIdentifiers.length}`);

if (flag("--list")) {
  if (sharedNames.length) console.log(`\nShared property names:\n  ${sharedNames.join("\n  ")}`);
  for (const { file, value } of sharedStrings) console.log(`\n[string] ${file}\n  ${value}`);
  for (const { file, name } of sharedIdentifiers) console.log(`[identifier] ${file}: ${name}`);
}

if (flag("--strict") && (sharedStrings.length > 0 || sharedIdentifiers.length > 0)) process.exit(1);
