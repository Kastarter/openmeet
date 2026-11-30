// The in-browser demo at openmeet.io/demo/.
//
// It bundles the real client components of apps/web (imported through the
// app's own "@/..." alias) and swaps only what needs a server:
//
//   next/*            -> src/shims/next-*        (hash router, plain <a>, <img>)
//   server-only       -> src/shims/empty.ts
//   "use server" files-> stubs that call src/mock/actions.ts (see plugin below)
//   livekit-client and @livekit/components-react -> a simulated call
//   @hocuspocus/provider -> in-memory Yjs documents
//   window.fetch /api/*, EventSource -> the mock API in src/mock
//
// Build: node apps/site/build.mjs (writes apps/site/dist/demo).

import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const demoDir = path.dirname(fileURLToPath(import.meta.url));
const repoDir = path.resolve(demoDir, "../../..");
const webDir = path.join(repoDir, "apps/web");
const shims = path.join(demoDir, "src/shims");
// The app's dependencies (React, Tailwind, Tiptap...) come from the root
// workspace install, so resolve them from apps/web.
const webRequire = createRequire(path.join(webDir, "package.json"));
const tailwind = webRequire("@tailwindcss/postcss");

function fromWeb(name: string) {
  return path.dirname(webRequire.resolve(`${name}/package.json`));
}

/**
 * Next compiles a "use server" module into RPC stubs for client callers. The
 * demo does the same, but each stub calls the mock server action registry
 * instead of the network: `callServerAction("app/actions.ts#signOutAction", args)`.
 */
function serverActionStubs(): Plugin {
  return {
    enforce: "pre",
    name: "openmeet-demo-server-actions",
    transform(code, id) {
      const file = id.split("?")[0];
      if (!/\.(t|j)sx?$/.test(file) || !file.startsWith(webDir)) return null;
      if (!/^\s*(\/\/[^\n]*\n|\/\*[\s\S]*?\*\/\s*)*["']use server["']/.test(code)) return null;
      const names = new Set<string>();
      for (const match of code.matchAll(/export\s+(?:async\s+)?function\s+([A-Za-z0-9_$]+)/g)) names.add(match[1]);
      for (const match of code.matchAll(/export\s+const\s+([A-Za-z0-9_$]+)/g)) names.add(match[1]);
      const moduleId = path.relative(webDir, file).split(path.sep).join("/");
      const body = [...names]
        .map(
          (name) =>
            `export async function ${name}(...args) { return callServerAction(${JSON.stringify(`${moduleId}#${name}`)}, args); }`,
        )
        .join("\n");
      return {
        code: `import { callServerAction } from ${JSON.stringify(path.join(demoDir, "src/mock/actions.ts"))};\n${body}\n`,
        map: null,
      };
    },
  };
}

/**
 * pdf.js workers: apps/web writes `new URL("pdfjs-dist/build/pdf.worker.min.mjs",
 * import.meta.url)`, which webpack resolves as a package path but Vite does
 * not. Import the worker as an emitted asset URL instead.
 */
function pdfWorkerUrl(): Plugin {
  const needle = /new URL\(\s*["']pdfjs-dist\/build\/pdf\.worker\.min\.mjs["']\s*,\s*import\.meta\.url\s*\)/g;
  return {
    enforce: "pre",
    name: "openmeet-demo-pdf-worker",
    transform(code, id) {
      if (!id.startsWith(webDir) || !needle.test(code)) return null;
      needle.lastIndex = 0;
      return {
        code: `import __openmeetPdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";\n${code.replace(needle, "new URL(__openmeetPdfWorkerUrl, import.meta.url)")}`,
        map: null,
      };
    },
  };
}

export default defineConfig({
  base: "/demo/",
  build: {
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 1500,
    emptyOutDir: true,
    outDir: path.join(demoDir, "dist"),
    reportCompressedSize: true,
    sourcemap: false,
    target: "es2022",
  },
  css: {
    postcss: {
      // `base` points Tailwind's automatic source detection at apps/web, as
      // in the Next build; src/demo.css adds the demo's own files.
      plugins: [tailwind({ base: webDir, optimize: { minify: true } })],
    },
  },
  define: {
    "process.env": JSON.stringify({ NODE_ENV: "production" }),
  },
  plugins: [serverActionStubs(), pdfWorkerUrl(), react()],
  resolve: {
    alias: [
      { find: /^@\/(.*)$/, replacement: `${webDir}/$1` },
      { find: /^@demo\/(.*)$/, replacement: `${demoDir}/src/$1` },
      { find: /^next\/navigation$/, replacement: `${shims}/next-navigation.ts` },
      { find: /^next\/link$/, replacement: `${shims}/next-link.tsx` },
      { find: /^next\/image$/, replacement: `${shims}/next-image.tsx` },
      { find: /^next\/dynamic$/, replacement: `${shims}/next-dynamic.tsx` },
      { find: /^next\/headers$/, replacement: `${shims}/server-module.ts` },
      { find: /^next\/server$/, replacement: `${shims}/server-module.ts` },
      { find: /^next$/, replacement: `${shims}/empty.ts` },
      { find: /^server-only$/, replacement: `${shims}/empty.ts` },
      { find: /^livekit-client$/, replacement: `${shims}/livekit-client.ts` },
      { find: /^@livekit\/components-react$/, replacement: `${shims}/livekit-components-react.tsx` },
      { find: /^@livekit\/components-styles.*$/, replacement: `${shims}/empty.ts` },
      { find: /^@hocuspocus\/provider$/, replacement: `${shims}/hocuspocus-provider.ts` },
      { find: /^@openmeet\/ui$/, replacement: path.join(repoDir, "packages/ui/src/index.ts") },
      { find: /^@openmeet\/ui\/styles\.css$/, replacement: path.join(repoDir, "packages/ui/src/styles.css") },
      { find: /^react$/, replacement: path.join(fromWeb("react"), "index.js") },
      { find: /^react\/(.*)$/, replacement: `${fromWeb("react")}/$1` },
      { find: /^react-dom$/, replacement: path.join(fromWeb("react-dom"), "index.js") },
      { find: /^react-dom\/(.*)$/, replacement: `${fromWeb("react-dom")}/$1` },
      { find: /^yjs$/, replacement: path.join(fromWeb("yjs"), "dist/yjs.mjs") },
    ],
    dedupe: ["react", "react-dom", "yjs", "@tiptap/pm", "prosemirror-model", "prosemirror-state", "prosemirror-view"],
  },
  server: {
    fs: { allow: [repoDir] },
    port: 4852,
  },
});
