// Writes src/lib/licenses.json: name, version and license of every direct
// runtime dependency, for About > Open source licenses. Run after changing
// dependencies: `node scripts/generate-licenses.mjs`.
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const manifest = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));

const entries = [];
for (const name of Object.keys(manifest.dependencies ?? {}).sort()) {
  try {
    const pkg = JSON.parse(await readFile(path.join(root, "node_modules", name, "package.json"), "utf8"));
    const license = typeof pkg.license === "string" ? pkg.license : pkg.license?.type ?? (Array.isArray(pkg.licenses) ? pkg.licenses.map((entry) => entry.type).join(" OR ") : "See package");
    const repository = typeof pkg.repository === "string" ? pkg.repository : pkg.repository?.url ?? pkg.homepage ?? null;
    entries.push({
      license,
      name,
      url: repository ? repository.replace(/^git\+/, "").replace(/\.git$/, "").replace(/^git:\/\//, "https://") : null,
      version: pkg.version,
    });
  } catch {
    entries.push({ license: "Unknown", name, url: null, version: manifest.dependencies[name] });
  }
}

await writeFile(path.join(root, "src/lib/licenses.json"), `${JSON.stringify(entries, null, 2)}\n`);
console.log(`Wrote ${entries.length} entries to src/lib/licenses.json`);
