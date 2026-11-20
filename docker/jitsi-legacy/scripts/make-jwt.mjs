#!/usr/bin/env node

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { SignJWT, jwtVerify } from "jose";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const defaultEnvPath = resolve(scriptDir, "../docker-jitsi-meet/.env");
const envPath = process.env.JITSI_ENV_PATH || defaultEnvPath;

function usage(message) {
  if (message) {
    console.error(message);
  }

  console.error("Usage: node make-jwt.mjs <room> <displayName>");
  console.error("       node make-jwt.mjs <room> <displayName> --check");
  console.error("       node make-jwt.mjs --check-token <jwt>");
  process.exit(message ? 1 : 0);
}

function parseEnvFile(path) {
  const env = {};
  const text = readFileSync(path, "utf8");

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();

    if (!line || line.startsWith("#")) {
      continue;
    }

    const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);

    if (!match) {
      continue;
    }

    let value = match[2].trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    env[match[1]] = value;
  }

  return env;
}

function requiredEnv(env, key) {
  if (!env[key]) {
    throw new Error(`${key} is missing from ${envPath}`);
  }

  return env[key];
}

function configuredSubject(env) {
  if (env.JWT_SUB) {
    return env.JWT_SUB;
  }

  if (env.PUBLIC_URL) {
    return new URL(env.PUBLIC_URL).host;
  }

  return env.XMPP_DOMAIN || "localhost:8443";
}

function defaultEmail(displayName) {
  const localPart =
    displayName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ".")
      .replace(/^\.+|\.+$/g, "") || "meet-user";

  return `${localPart}@localhost`;
}

function parseArgs(argv) {
  const parsed = {
    check: false,
    checkToken: undefined,
    email: undefined,
    positional: []
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === "--help" || arg === "-h") {
      usage();
    } else if (arg === "--check") {
      parsed.check = true;
    } else if (arg === "--check-token") {
      parsed.checkToken = argv[index + 1];
      index += 1;
    } else if (arg === "--email") {
      parsed.email = argv[index + 1];
      index += 1;
    } else {
      parsed.positional.push(arg);
    }
  }

  return parsed;
}

async function signToken({ appId, secret, subject, room, displayName, email }) {
  const now = Math.floor(Date.now() / 1000);
  const key = new TextEncoder().encode(secret);

  return new SignJWT({
    aud: "jitsi",
    iss: appId,
    sub: subject,
    room,
    exp: now + 2 * 60 * 60,
    context: {
      user: {
        name: displayName,
        email
      }
    }
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT", kid: appId })
    .sign(key);
}

async function verifyToken({ token, appId, secret }) {
  const key = new TextEncoder().encode(secret);
  const result = await jwtVerify(token, key, {
    algorithms: ["HS256"],
    audience: "jitsi",
    issuer: appId
  });

  if (result.protectedHeader.kid !== appId) {
    throw new Error(
      `JWT kid mismatch: expected ${appId}, got ${result.protectedHeader.kid || "<missing>"}`
    );
  }

  return result;
}

const env = parseEnvFile(envPath);
const appId = requiredEnv(env, "JWT_APP_ID");
const secret = requiredEnv(env, "JWT_APP_SECRET");
const args = parseArgs(process.argv.slice(2));

if (args.checkToken) {
  const result = await verifyToken({ token: args.checkToken, appId, secret });
  console.log(
    JSON.stringify(
      {
        verified: true,
        protectedHeader: result.protectedHeader,
        payload: result.payload
      },
      null,
      2
    )
  );
  process.exit(0);
}

const [room, ...displayNameParts] = args.positional;
const displayName = displayNameParts.join(" ").trim();

if (!room || !displayName) {
  usage("room and displayName are required");
}

const token = await signToken({
  appId,
  secret,
  subject: configuredSubject(env),
  room,
  displayName,
  email: args.email || defaultEmail(displayName)
});

if (!args.check) {
  console.log(token);
  process.exit(0);
}

const result = await verifyToken({ token, appId, secret });

console.log(
  JSON.stringify(
    {
      verified: true,
      token,
      protectedHeader: result.protectedHeader,
      payload: result.payload
    },
    null,
    2
  )
);
