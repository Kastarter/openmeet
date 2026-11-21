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
  allowedDevOrigins,
  transpilePackages: ["@openmeet/ui"],
  devIndicators: false,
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
