import type { NextConfig } from "next";
import path from "node:path";

function devOriginHost(value: string | undefined) {
  if (!value) {
    return null;
  }

  try {
    return new URL(value).hostname;
  } catch {
    return value;
  }
}

const allowedDevOrigins = Array.from(
  new Set(
    [
      "127.0.0.1",
      devOriginHost(process.env.OPENMEET_LAN_IP),
      devOriginHost(process.env.OPENMEET_PORTAL_URL),
      devOriginHost(process.env.NEXT_PUBLIC_PORTAL_URL),
    ].filter((value): value is string => Boolean(value)),
  ),
);

// Container builds (apps/web/Dockerfile) set NEXT_OUTPUT_STANDALONE=1 to emit a
// self-contained server. Tracing starts at the repo root so the workspace
// package @openmeet/ui is included.
const standaloneOutput: Partial<NextConfig> =
  process.env.NEXT_OUTPUT_STANDALONE === "1"
    ? {
        output: "standalone",
        outputFileTracingRoot: path.join(import.meta.dirname, "../.."),
        // CI runs tsc on its own; the image build skips the duplicate check.
        typescript: { ignoreBuildErrors: true },
      }
    : {};

const nextConfig: NextConfig = {
  ...standaloneOutput,
  // A second local server (for example one with other env overrides) needs
  // its own build directory: NEXT_DIST_DIR=.next-<name> (gitignored).
  ...(process.env.NEXT_DIST_DIR?.startsWith(".next-") ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  allowedDevOrigins,
  transpilePackages: ["@openmeet/ui"],
  // Co-editing providers and API routes must share Yjs constructors on the
  // server. Loading bundled copies breaks Yjs type checks across packages.
  serverExternalPackages: ["yjs"],
  experimental: {
    // proxy.ts runs on /api, and Next buffers at most this much of a request
    // body for it (default 10 MB): bigger chat and meeting uploads (limit
    // 25 MB) arrived truncated and failed as "multipart upload could not be
    // read". Keep it above the largest upload limit plus multipart overhead.
    proxyClientMaxBodySize: "26mb",
    // Revisiting a section within 30 s shows it from the client cache at once,
    // and a hover prefetch (production only) is used for 30 s. Server actions
    // and router.refresh() still clear the cache after a change.
    staleTimes: { dynamic: 30, static: 30 },
  },
  devIndicators: false,
  poweredByHeader: false,
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: "base-uri 'self'; frame-ancestors 'self'" },
        { key: "Referrer-Policy", value: "strict-origin" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
      ],
    }];
  },
  async redirects() {
    return [
      {
        destination: "/chat",
        permanent: true,
        source: "/messages",
      },
    ];
  },
};

export default nextConfig;
