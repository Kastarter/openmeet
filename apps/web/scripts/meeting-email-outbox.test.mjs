import assert from "node:assert/strict";
import test from "node:test";

import {
  decideMeetingEmailLeaseExpiry,
  formatMeetingEmailDeliveryError,
  getMeetingEmailRetryDelayMs,
  parseMeetingEmailOutboxPayload,
  resolveMeetingEmailSequence,
} from "../lib/meeting-email-outbox-policy.mjs";

test("meeting email outbox payloads contain exactly one normalized recipient", () => {
  assert.deepEqual(
    parseMeetingEmailOutboxPayload({
      recipientEmails: [" Alice@Example.COM "],
      version: 1,
    }),
    { recipientEmail: "alice@example.com", version: 1 },
  );

  for (const invalid of [
    null,
    { recipientEmails: [], version: 1 },
    { recipientEmails: ["a@example.com", "b@example.com"], version: 1 },
    { recipientEmails: ["not-an-email"], version: 1 },
    { recipientEmails: ["a@example.com"], version: 2 },
  ]) {
    assert.throws(() => parseMeetingEmailOutboxPayload(invalid));
  }
});

test("legacy invite before versioned updates emits monotonic sequences per recipient", () => {
  const pendingJobs = [
    {
      recipientEmails: ["invitee@example.com"],
      version: 1,
    },
    {
      deliveryKind: "update",
      meetingEditVersion: 1,
      recipientEmails: ["invitee@example.com"],
      version: 1,
    },
    {
      deliveryKind: "update",
      meetingEditVersion: 2,
      recipientEmails: ["invitee@example.com"],
      version: 1,
    },
  ].map(parseMeetingEmailOutboxPayload);
  const emittedSequences = pendingJobs.map(resolveMeetingEmailSequence);

  assert.deepEqual(
    pendingJobs.map((payload) => payload.recipientEmail),
    ["invitee@example.com", "invitee@example.com", "invitee@example.com"],
  );
  assert.deepEqual(emittedSequences, [0, 1, 2]);
  for (let index = 1; index < emittedSequences.length; index += 1) {
    assert.ok(emittedSequences[index] >= emittedSequences[index - 1]);
  }
});

test("meeting email retries back off with a cap and bounded errors", () => {
  assert.equal(getMeetingEmailRetryDelayMs(1), 5_000);
  assert.equal(getMeetingEmailRetryDelayMs(2), 10_000);
  assert.equal(getMeetingEmailRetryDelayMs(99), 15 * 60 * 1000);
  assert.equal(formatMeetingEmailDeliveryError(new Error("x".repeat(3_000))).length, 2_000);
});

test("expired email leases retry with backoff and eventually become terminal", () => {
  assert.deepEqual(decideMeetingEmailLeaseExpiry(1, 1_000), {
    availableAtMs: 6_000,
    retry: true,
    status: "pending",
  });
  assert.deepEqual(decideMeetingEmailLeaseExpiry(8, 1_000), {
    availableAtMs: 1_000,
    retry: false,
    status: "failed",
  });
  assert.deepEqual(decideMeetingEmailLeaseExpiry(1, 1_000, true), {
    availableAtMs: 1_000,
    retry: false,
    status: "failed",
  });
});
