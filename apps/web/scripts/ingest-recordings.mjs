#!/usr/bin/env node

const portalBaseUrl = process.env.PORTAL_URL ?? process.env.OPENMEET_PORTAL_URL;

if (!portalBaseUrl) {
  throw new Error("PORTAL_URL or OPENMEET_PORTAL_URL is required.");
}

const portalUrl = new URL("/api/recordings/ingest", portalBaseUrl);
const headers = new Headers();

if (process.env.RECORDINGS_INGEST_SECRET) {
  headers.set("authorization", `Bearer ${process.env.RECORDINGS_INGEST_SECRET}`);
}

const response = await fetch(portalUrl, {
  headers,
  method: "POST",
});
const body = await response.text();

process.stdout.write(`${body}\n`);

if (!response.ok && response.status !== 207) {
  process.exitCode = 1;
}
