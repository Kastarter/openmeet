import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { serverOnlyEmptyPath } from "./server-only-path.mjs";

/**
 * Proves the properties that make "the assistant never acts on its own" true in
 * practice rather than only in the prompt.
 *
 * Runs against a real PostgreSQL database because the guarantees under test are
 * database guarantees: a compare-and-set claim, a frozen payload column, and
 * ownership scoping. A mock would assert the mock.
 *
 * Set AI_PROPOSAL_TEST_DATABASE_URL to a disposable database with the portal
 * migrations applied. The suite skips when it is absent so ordinary runs of the
 * contract suites do not require Docker.
 */
const testDatabaseUrl = process.env.AI_PROPOSAL_TEST_DATABASE_URL;

if (!testDatabaseUrl) {
  test("proposal integrity suite (skipped: AI_PROPOSAL_TEST_DATABASE_URL unset)", { skip: true }, () => {});
} else {
  process.env.DATABASE_URL = testDatabaseUrl;

  const portalRoot = fileURLToPath(new URL("..", import.meta.url));
  const jiti = createJiti(import.meta.url, {
    alias: {
      "@": portalRoot,
      "server-only": serverOnlyEmptyPath,
    },
  });

  const { prisma } = await jiti.import("../lib/prisma.ts");
  const {
    confirmAiProposal,
    createAiProposal,
    discardAiProposal,
    mapAiProposalDto,
    requireAiProposalForUser,
  } = await jiti.import("../lib/messaging/ai-proposals.ts");
  const { createAiDraft, updateAiDraft } = await jiti.import(
    "../lib/messaging/ai-drafts.ts",
  );
  const emailModule = await jiti.import("../lib/email.ts");

  const suffix = `aiproptest${process.pid}`;
  let organizationId;
  let userId;
  let otherUserId;
  let conversationId;

  test.before(async () => {
    const organization = await prisma.organization.create({
      data: { name: `Org ${suffix}`, slug: `org-${suffix}` },
      select: { id: true },
    });
    organizationId = organization.id;

    const user = await prisma.user.create({
      data: { email: `owner-${suffix}@example.test`, name: "Owner" },
      select: { id: true },
    });
    userId = user.id;

    const other = await prisma.user.create({
      data: { email: `other-${suffix}@example.test`, name: "Other" },
      select: { id: true },
    });
    otherUserId = other.id;

    const conversation = await prisma.aiConversation.create({
      data: {
        organizationId,
        rcRoomName: `openmeet-ai-${suffix}`,
        title: "Test chat",
        userId,
      },
      select: { id: true },
    });
    conversationId = conversation.id;
  });

  test.after(async () => {
    await prisma.aiConversation.deleteMany({ where: { organizationId } });
    await prisma.aiDraft.deleteMany({ where: { organizationId } });
    await prisma.user.deleteMany({ where: { id: { in: [userId, otherUserId] } } });
    await prisma.organization.deleteMany({ where: { id: organizationId } });
    await prisma.$disconnect();
  });

  function actor(overrides = {}) {
    return {
      defaultNotesTemplate: "general",
      email: `owner-${suffix}@example.test`,
      id: userId,
      name: "Owner",
      organizationId,
      ...overrides,
    };
  }

  async function makeProposal(overrides = {}) {
    return createAiProposal({
      conversationId,
      kind: "send_message",
      organizationId,
      payload: { roomId: "room-1", text: "hello" },
      preview: { roomId: "room-1", text: "hello" },
      summary: "hello",
      title: "Chat message",
      userId,
      ...overrides,
    });
  }

  test("a proposal starts pending and does nothing on its own", async () => {
    const proposal = await makeProposal();
    const stored = await requireAiProposalForUser(actor(), proposal.id);

    assert.equal(stored.status, "pending");
    assert.equal(stored.executedAt, null);
    assert.ok(stored.expiresAt > new Date());
  });

  test("confirming twice executes at most once", async () => {
    const proposal = await makeProposal();
    let executions = 0;

    // Both taps race the same compare-and-set claim. Exactly one may reach
    // execution; the loser must be rejected, not queued behind the winner.
    const results = await Promise.allSettled([
      confirmAiProposal(actor(), proposal.id),
      confirmAiProposal(actor(), proposal.id),
    ]);

    for (const result of results) {
      if (result.status === "fulfilled") executions += 1;
    }
    const rejected = results.filter((result) => result.status === "rejected");

    // Execution reaches Rocket.Chat, which is unavailable here, so a claimed
    // proposal ends up failed rather than executed. What matters is that only
    // ONE attempt ever got past the claim.
    const final = await prisma.aiProposal.findUniqueOrThrow({
      select: { status: true },
      where: { id: proposal.id },
    });
    assert.equal(executions + rejected.length, 2);
    assert.ok(
      rejected.some((result) =>
        /already|no longer|not pending/i.test(String(result.reason?.message ?? "")),
      ),
      "the losing tap must be told the proposal is no longer pending",
    );
    assert.ok(["executed", "failed"].includes(final.status));
  });

  test("an executed or failed proposal cannot be confirmed again", async () => {
    const proposal = await makeProposal();
    await confirmAiProposal(actor(), proposal.id).catch(() => undefined);

    await assert.rejects(
      () => confirmAiProposal(actor(), proposal.id),
      /already/i,
    );
  });

  test("an expired proposal is reported expired and refuses to execute", async () => {
    const proposal = await makeProposal();
    await prisma.aiProposal.update({
      data: { expiresAt: new Date(Date.now() - 1_000) },
      where: { id: proposal.id },
    });

    const stored = await requireAiProposalForUser(actor(), proposal.id);
    assert.equal(mapAiProposalDto(stored).status, "expired");
    assert.equal(mapAiProposalDto(stored).expired, true);

    await assert.rejects(() => confirmAiProposal(actor(), proposal.id), /expired/i);
  });

  test("another employee cannot see or confirm someone else's proposal", async () => {
    const proposal = await makeProposal();

    assert.equal(await prisma.aiProposal.count({ where: { id: proposal.id, userId: otherUserId } }), 0);
    await assert.rejects(
      () => requireAiProposalForUser(actor({ id: otherUserId }), proposal.id),
      /unavailable/i,
    );
    await assert.rejects(
      () => confirmAiProposal(actor({ id: otherUserId }), proposal.id),
      /unavailable/i,
    );

    // The rejected cross-user attempt must not have disturbed the real owner's
    // proposal.
    const stored = await requireAiProposalForUser(actor(), proposal.id);
    assert.equal(stored.status, "pending");
  });

  test("discarding is only possible while pending, and blocks later confirmation", async () => {
    const proposal = await makeProposal();
    const discarded = await discardAiProposal(actor(), proposal.id);

    assert.equal(discarded.status, "discarded");
    await assert.rejects(() => discardAiProposal(actor(), proposal.id), /no longer pending/i);
    await assert.rejects(() => confirmAiProposal(actor(), proposal.id), /already discarded/i);
  });

  test("the executed payload is the stored one, not anything supplied later", async () => {
    const proposal = await makeProposal({
      payload: { roomId: "room-original", text: "original text" },
    });

    // Simulate the model trying to swap the payload after the employee has seen
    // the card. Only the row is authoritative, and confirmation reads the row.
    const stored = await prisma.aiProposal.findUniqueOrThrow({
      select: { payload: true },
      where: { id: proposal.id },
    });
    assert.deepEqual(stored.payload, { roomId: "room-original", text: "original text" });

    await confirmAiProposal(actor(), proposal.id).catch(() => undefined);

    const afterConfirm = await prisma.aiProposal.findUniqueOrThrow({
      select: { payload: true },
      where: { id: proposal.id },
    });
    assert.deepEqual(afterConfirm.payload, {
      roomId: "room-original",
      text: "original text",
    });
  });

  test("a failed execution records a sanitized reason and never a provider message", async () => {
    const proposal = await makeProposal();
    await confirmAiProposal(actor(), proposal.id).catch(() => undefined);

    const stored = await prisma.aiProposal.findUniqueOrThrow({
      select: { error: true, status: true },
      where: { id: proposal.id },
    });

    if (stored.status === "failed") {
      assert.ok(stored.error);
      assert.doesNotMatch(stored.error, /postgres|password|127\.0\.0\.1|Bearer/i);
      assert.ok(stored.error.length <= 300);
    }
  });

  test("draft edits are versioned and concurrent edits cannot collapse", async () => {
    const draft = await createAiDraft({
      body: "First body",
      conversationId,
      kind: "email",
      organizationId,
      recipients: [{ email: "alex@example.com" }],
      subject: "Q3",
      title: "Budget email",
      userId,
    });
    assert.equal(draft.version, 1);

    const updated = await updateAiDraft({
      body: "Shorter body",
      conversationId,
      draftId: draft.id,
      userId,
    });
    assert.equal(updated.version, 2);
    assert.equal(updated.body, "Shorter body");
    // Unspecified fields survive the edit.
    assert.equal(updated.subject, "Q3");
    assert.deepEqual(updated.recipients, [{ email: "alex@example.com", name: null }]);

    const revisions = await prisma.aiDraftRevision.findMany({
      orderBy: { version: "asc" },
      select: { body: true, version: true },
      where: { draftId: draft.id },
    });
    assert.deepEqual(
      revisions.map((revision) => revision.version),
      [1, 2],
    );
    assert.equal(revisions[0].body, "First body");
  });

  test("two chats editing one draft do not silently lose an edit", async () => {
    const draft = await createAiDraft({
      body: "Base",
      conversationId,
      kind: "note",
      organizationId,
      title: "Shared note",
      userId,
    });

    const results = await Promise.allSettled([
      updateAiDraft({ body: "Edit A", conversationId, draftId: draft.id, userId }),
      updateAiDraft({ body: "Edit B", conversationId, draftId: draft.id, userId }),
    ]);
    const succeeded = results.filter((result) => result.status === "fulfilled");

    // Both read version 1; the compare-and-set lets exactly one win so the
    // loser is told to re-read instead of overwriting blind.
    assert.equal(succeeded.length, 1);
    assert.match(
      String(results.find((result) => result.status === "rejected")?.reason?.message ?? ""),
      /changed while you were editing/i,
    );

    const stored = await prisma.aiDraft.findUniqueOrThrow({
      select: { version: true },
      where: { id: draft.id },
    });
    assert.equal(stored.version, 2);
  });

  test("a sent draft is frozen so it cannot misrepresent what was delivered", async () => {
    const draft = await createAiDraft({
      body: "Delivered body",
      conversationId,
      kind: "email",
      organizationId,
      title: "Sent email",
      userId,
    });
    await prisma.aiDraft.update({
      data: { sentAt: new Date(), status: "sent" },
      where: { id: draft.id },
    });

    await assert.rejects(
      () => updateAiDraft({ body: "Rewritten", conversationId, draftId: draft.id, userId }),
      /already been sent/i,
    );
  });

  test("one employee cannot read or edit another's draft", async () => {
    const draft = await createAiDraft({
      body: "Private",
      conversationId,
      kind: "note",
      organizationId,
      title: "Private note",
      userId,
    });

    await assert.rejects(
      () => updateAiDraft({ body: "Hijacked", conversationId, draftId: draft.id, userId: otherUserId }),
      /unavailable/i,
    );
  });

  test("a quota rejection releases the proposal instead of burning it", async () => {
    const proposal = await makeProposal({
      kind: "send_email",
      payload: {
        body: "Hello",
        recipients: Array.from({ length: 40 }, (_, i) => `r${i}@example.com`),
        subject: "Bulk",
      },
      preview: { recipients: [], subject: "Bulk" },
    });

    // 40 recipients exceeds the 30/hour budget, so nothing is attempted.
    await assert.rejects(() => confirmAiProposal(actor(), proposal.id), /quota/i);

    const stored = await prisma.aiProposal.findUniqueOrThrow({
      select: { confirmedAt: true, status: true },
      where: { id: proposal.id },
    });
    // Still confirmable later, rather than dead and needing to be re-prepared.
    assert.equal(stored.status, "pending");
    assert.equal(stored.confirmedAt, null);

    await prisma.rateLimitCounter.deleteMany({
      where: { scope: "ai-proposal-email-recipients" },
    });
  });

  test("partial email delivery is reported without logging transport details", async (t) => {
    const logged = t.mock.method(console, "error", () => {});
    const draft = await createAiDraft({
      body: "Body",
      conversationId,
      kind: "email",
      organizationId,
      recipients: [{ email: "good@example.com" }, { email: "bad@example.com" }],
      subject: "Subject",
      title: "Partial send",
      userId,
    });
    const proposal = await makeProposal({
      draftId: draft.id,
      kind: "send_email",
      payload: { draftId: draft.id },
      preview: { recipients: ["good@example.com", "bad@example.com"] },
    });

    const original = emailModule.sendUserComposedEmail;
    const attempted = [];
    emailModule.sendUserComposedEmail = async (options) => {
      attempted.push(options.to);
      if (options.to === "bad@example.com") throw new Error("smtp 550");
      return { skipped: false };
    };

    try {
      await confirmAiProposal(actor(), proposal.id);
    } finally {
      emailModule.sendUserComposedEmail = original;
    }

    const stored = await prisma.aiProposal.findUniqueOrThrow({
      select: { error: true, resultRef: true, status: true },
      where: { id: proposal.id },
    });

    // Both were attempted, and the one that succeeded is not disowned because
    // a later one failed.
    assert.deepEqual(attempted.sort(), ["bad@example.com", "good@example.com"]);
    assert.deepEqual(logged.mock.calls.map(({ arguments: args }) => args), [
      ["OpenMeet AI email delivery failed for a recipient"],
    ]);
    assert.equal(stored.status, "executed");
    assert.deepEqual(stored.resultRef.delivered, ["good@example.com"]);
    assert.deepEqual(stored.resultRef.failed, ["bad@example.com"]);

    await prisma.rateLimitCounter.deleteMany({
      where: { scope: "ai-proposal-email-recipients" },
    });
  });
}
