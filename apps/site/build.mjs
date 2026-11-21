#!/usr/bin/env node
// Builds the static site into apps/site/dist: the files in src/ plus the
// screenshots it uses from docs/images, so the images live in one place.
//
//   node apps/site/build.mjs
//
// Any static host can serve dist/ (GitHub Pages, an S3 bucket, Caddy).

import { cp, mkdir, readFile, readdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const siteDir = path.dirname(fileURLToPath(import.meta.url));
const srcDir = path.join(siteDir, "src");
const distDir = path.join(siteDir, "dist");
const imagesDir = path.resolve(siteDir, "../../docs/images");

await rm(distDir, { force: true, recursive: true });
await mkdir(path.join(distDir, "images"), { recursive: true });

for (const name of await readdir(srcDir)) {
  await cp(path.join(srcDir, name), path.join(distDir, name), { recursive: true });
}

// Copy only the images the page references.
const html = await readFile(path.join(srcDir, "index.html"), "utf8");
const used = new Set([...html.matchAll(/images\/([\w.-]+)/g)].map((match) => match[1]));
for (const name of used) {
  await cp(path.join(imagesDir, name), path.join(distDir, "images", name));
}

process.stdout.write(`Built ${path.relative(process.cwd(), distDir)} with ${used.size} images.\n`);
