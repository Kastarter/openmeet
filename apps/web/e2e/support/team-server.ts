import { execFileSync, spawn } from "node:child_process";
import { createHash, randomBytes, X509Certificate } from "node:crypto";
import { once } from "node:events";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { request } from "node:http";
import { createServer as createHttpsServer } from "node:https";
import { createRequire } from "node:module";
import { createServer, type Server } from "node:net";
import { createServer as createTlsServer } from "node:tls";
import { tmpdir } from "node:os";
import { join } from "node:path";

const host = "127.0.0.1";

async function listen(server: Server) {
  server.listen(0, host);
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Expected a local TCP listener.");
  return address.port;
}

// An implicit-TLS mailbox with an ephemeral CA. It never relays messages.
function mailbox(messages: Map<string, string>, certificate: ReturnType<typeof localCertificate>) {
  return createTlsServer(certificate, (socket) => {
    let pending = "";
    let body: string | null = null;
    socket.setEncoding("utf8");
    socket.on("error", () => socket.destroy());
    socket.write("220 localhost ESMTP\r\n");
    socket.on("data", (chunk) => {
      pending += chunk;
      while (pending.includes("\r\n")) {
        const end = pending.indexOf("\r\n");
        const line = pending.slice(0, end);
        pending = pending.slice(end + 2);
        if (body !== null && line !== ".") {
          body += line + "\r\n";
          continue;
        }
        if (body !== null) {
          const recipient = body.match(/^To: ([-.a-z0-9_+]+@example\.test)/mi)?.[1];
          if (recipient) messages.set(recipient, Buffer.from(body.split("\r\n\r\n")[1], "base64").toString());
          body = null;
        }
        if (line === "DATA") {
          body = "";
          socket.write("354 start mail input\r\n");
        } else if (line === "QUIT") {
          socket.end("221 bye\r\n");
        } else {
          socket.write("250 OK\r\n");
        }
      }
    });
  });
}

function localCertificate() {
  const dir = mkdtempSync(join(tmpdir(), "openmeet-e2e-"));
  const key = join(dir, "key.pem");
  const cert = join(dir, "cert.pem");
  try {
    execFileSync("openssl", [
      "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "1",
      "-subj", "/CN=localhost", "-addext", "subjectAltName=IP:" + host,
      "-keyout", key, "-out", cert,
    ], { stdio: "ignore" });
    return { cert: readFileSync(cert), key: readFileSync(key), caPath: cert, dir };
  } catch (error) {
    rmSync(dir, { force: true, recursive: true });
    throw error;
  }
}

/** Exercise the production build, secure cookies and proxy headers on loopback.
 * Deliberately require a local, disposable, cloud-activated database. */
export async function startTeamServer() {
  const database = process.env.TEAM_TEST_DATABASE_URL;
  if (!database || ![host, "localhost", "[::1]"].includes(new URL(database).hostname)) {
    throw new Error("Set TEAM_TEST_DATABASE_URL to a local disposable team database.");
  }
  const messages = new Map<string, string>();
  const certificate = localCertificate();
  const smtp = mailbox(messages, certificate);
  const reservation = createServer();
  const port = await listen(reservation);
  reservation.close();
  // Each isolated test deployment owns a distinct loopback client. Repeated
  // runs against one test database still exercise the real per-IP limiter.
  const clientIp = "127." + randomBytes(3).join(".");
  const proxy = createHttpsServer(certificate, (incoming, outgoing) => {
    const upstream = request({
      host, port, method: incoming.method, path: incoming.url,
      headers: {
        ...incoming.headers,
        "x-openmeet-client-ip": clientIp,
        "x-forwarded-proto": "https",
        "x-forwarded-host": incoming.headers.host,
      },
    }, (reply) => {
      outgoing.writeHead(reply.statusCode ?? 502, reply.headers);
      reply.pipe(outgoing);
    });
    upstream.on("error", () => {
      if (!outgoing.headersSent) outgoing.writeHead(502);
      outgoing.end();
    });
    outgoing.on("close", () => upstream.destroy());
    incoming.pipe(upstream);
  });

  const origin = `https://${host}:${await listen(proxy)}`;
  const smtpPort = await listen(smtp);
  const child = spawn(process.execPath, [createRequire(import.meta.url).resolve("next/dist/bin/next"), "start", "-H", host, "-p", String(port)], {
    env: {
      HOME: process.env.HOME, PATH: process.env.PATH, NODE_ENV: "production",
      NEXT_TELEMETRY_DISABLED: "1", DATABASE_URL: database, NODE_EXTRA_CA_CERTS: certificate.caPath,
      OPENMEET_MULTI_TENANT: "1", OPENMEET_EMAIL_OTP: "1",
      BETTER_AUTH_URL: origin, OPENMEET_PORTAL_URL: origin, NEXT_PUBLIC_PORTAL_URL: origin,
      BETTER_AUTH_SECRET: randomBytes(32).toString("hex"),
      OPENMEET_SESSION_SECRET: randomBytes(32).toString("hex"),
      OPENMEET_TRUSTED_IP_HEADER: "X-OpenMeet-Client-IP",
      OPENMEET_EMAIL_FROM: "portal@example.test",
      OPENMEET_SMTP_HOST: host, OPENMEET_SMTP_PORT: String(smtpPort), OPENMEET_SMTP_TLS: "1",
      RESEND_API_KEY: "", ENTRA_CLIENT_SECRET: "", ROCKETCHAT_URL: "",
    },
    stdio: ["ignore", "ignore", "inherit"],
  });
  const exited = once(child, "exit");
  const publicKey = new X509Certificate(certificate.cert).publicKey.export({ type: "spki", format: "der" });
  const pin = createHash("sha256").update(publicKey).digest("base64");
  const server = {
    // Chromium's page-level ignoreHTTPSErrors does not cover service workers.
    // Trust only this test's ephemeral key in a fresh browser.
    browserArgs: [`--ignore-certificate-errors-spki-list=${pin}`],
    messages,
    origin,
    async close() {
      proxy.closeAllConnections();
      proxy.close();
      smtp.close();
      if (child.exitCode === null) child.kill("SIGTERM");
      const timeout = setTimeout(() => child.kill("SIGKILL"), 5_000);
      await exited;
      clearTimeout(timeout);
      rmSync(certificate.dir, { force: true, recursive: true });
    },
  };

  // A spawned process is not necessarily listening. Exercise the health
  // handler before handing either a browser or a native client the proxy.
  const deadline = Date.now() + 20_000;
  while (child.exitCode === null && Date.now() < deadline) {
    const response = await fetch(`http://${host}:${port}/api/health`, {
      signal: AbortSignal.timeout(5_000),
    }).then(async (result) => result.ok && (await result.json()).service === "openmeet").catch(() => false);
    if (response) return server;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  await server.close();
  throw new Error("OpenMeet did not become ready for team tests.");
}
