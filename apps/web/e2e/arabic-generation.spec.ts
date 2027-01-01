import { createHash, randomUUID } from "node:crypto";
import path from "node:path";
import {
  expect,
  test,
  type Locator,
  type Page,
} from "@playwright/test";
import dotenv from "dotenv";
import { Client, type QueryResultRow } from "pg";
import {
  baseUrl,
  featureViewport,
  loginAs,
} from "./features/fixtures";

dotenv.config({ path: path.resolve(".env.local"), quiet: true });
dotenv.config({ path: path.resolve(".env"), override: false, quiet: true });

const ARABIC_HEADINGS = [
  "ملخص الاجتماع",
  "القرارات المعتمدة",
  "بنود العمل والمتابعة",
] as const;
const ARABIC_TEMPLATE_DESCRIPTION =
  "قالب عربي صارم يحافظ على عناوين الأقسام وبنود العمل الحرفية.";
const ARABIC_TEMPLATE_SECTIONS = [
  {
    heading: ARABIC_HEADINGS[0],
    instructions:
      "لخّص النقاش والحقائق المدعومة في نقاط عربية واضحة، مع الحفاظ على الأسماء والرموز كما وردت.",
    style: "bullets",
  },
  {
    heading: ARABIC_HEADINGS[1],
    instructions:
      "اذكر القرارات التي اعتمدها المشاركون فقط، ولا تضف قراراً غير موجود في المصدر.",
    style: "bullets",
  },
  {
    heading: ARABIC_HEADINGS[2],
    instructions:
      "أنشئ بنداً مستقلاً لكل مهمة صريحة. انسخ النص الواقع بين TASK-1-BEGIN وTASK-1-END وبين TASK-2-BEGIN وTASK-2-END حرفياً، من دون الوسوم ومن دون إعادة صياغة، في نقاط القسم وفي actionItems.item. حافظ على رمز التتبع اللاتيني داخل كل نص ولا تدمج المهمتين.",
    style: "bullets",
  },
] as const;
const TRANSCRIPT_PROVIDER = "sautech-live";
const GENERATION_TIMEOUT_MS = 12 * 60_000;

type AiGenerationStatus =
  | "failed"
  | "queued"
  | "running"
  | "succeeded"
  | "superseded";

interface ArabicGenerationFixture {
  actionItems: [string, string];
  marker: string;
  meetingId: string;
  meetingTitle: string;
  slug: string;
  templateTitle: string;
  transcriptDigest: string;
  userEmail: string;
  userId: string;
  userName: string;
}

interface AiGenerationJobRow extends QueryResultRow {
  attempts: number;
  contextDigest: string | null;
  error: string | null;
  finishedAt: Date | null;
  id: string;
  leaseExpiresAt: Date | null;
  leaseOwner: string | null;
  notesTemplate: string;
  preferredLanguage: string;
  roughNotesDigest: string | null;
  startedAt: Date | null;
  status: AiGenerationStatus;
  templateDigest: string | null;
  transcriptDigest: string;
  transcriptRevision: number;
}

interface EnhancedNotesRow extends QueryResultRow {
  actionItems: unknown;
  contentMd: string;
  error: string | null;
  generationId: string | null;
  generationStartedAt: Date | null;
  language: string | null;
  provider: string;
  sourceDigest: string;
  sourceRevision: number;
  status: "done" | "failed" | "pending" | "running";
  summaryMd: string;
  template: string;
  version: number;
}

interface CustomTemplateRow extends QueryResultRow {
  description: string;
  id: string;
  sections: unknown;
  title: string;
}

interface UserPreferencesRow extends QueryResultRow {
  defaultNotesTemplate: string;
  preferredLanguage: string;
}

interface ActionItemRow extends QueryResultRow {
  createdAt: Date;
  dismissedAt: Date | null;
  done: boolean;
  due: string | null;
  id: string;
  normalizedText: string;
  owner: string | null;
  source: "ai" | "manual";
  sourceHash: string | null;
  text: string;
  updatedAt: Date;
  userEditedAt: Date | null;
}

interface GeneratedActionItem {
  due?: string;
  item: string;
  owner?: string;
}

test.use({
  baseURL: baseUrl,
  ignoreHTTPSErrors: true,
  viewport: featureViewport,
});

test.setTimeout(28 * 60_000);
// A stale locator fails in seconds, not after the whole generation budget.
test.use({ actionTimeout: 15_000 });

function requiredEnv(key: string) {
  const value = process.env[key]?.trim();

  if (!value) {
    throw new Error(`${key} is required for the Arabic generation e2e test.`);
  }

  return value;
}

function makeId(prefix: string, suffix: string) {
  return `${prefix}_${suffix.replace(/-/g, "_")}`;
}

function sorted(values: readonly string[]) {
  return [...values].sort((left, right) => left.localeCompare(right, "ar"));
}

function extractH1Headings(markdown: string) {
  return [...markdown.matchAll(/^#\s+(.+?)\s*$/gmu)].map((match) => match[1].trim());
}

function parseJsonArray(value: unknown, field: string) {
  const parsed = typeof value === "string" ? (JSON.parse(value) as unknown) : value;

  if (!Array.isArray(parsed)) {
    throw new Error(`${field} must be a JSON array.`);
  }

  return parsed;
}

function parseGeneratedActionItems(value: unknown): GeneratedActionItem[] {
  return parseJsonArray(value, "EnhancedNotes.actionItems").map((entry, index) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      throw new Error(`EnhancedNotes.actionItems[${index}] must be an object.`);
    }

    const record = entry as Record<string, unknown>;

    if (typeof record.item !== "string" || !record.item.trim()) {
      throw new Error(`EnhancedNotes.actionItems[${index}].item must be text.`);
    }

    return {
      ...(typeof record.due === "string" ? { due: record.due } : {}),
      item: record.item,
      ...(typeof record.owner === "string" ? { owner: record.owner } : {}),
    };
  });
}

function settingsSection(page: Page, title: string): Locator {
  return page
    .getByRole("heading", { exact: true, level: 2, name: title })
    .locator("xpath=ancestor::section[1]");
}

async function createFixture(client: Client): Promise<ArabicGenerationFixture> {
  const suffix = `${Date.now().toString(36)}-${randomUUID().slice(0, 10)}`;
  const safeSuffix = suffix.replace(/-/g, "_");
  const marker = `AR-E2E-${randomUUID().replace(/-/g, "").slice(0, 10).toUpperCase()}`;
  const userId = makeId("arabic_generation_user", suffix);
  const meetingId = makeId("arabic_generation_meeting", suffix);
  const slug = `arabic-generation-${suffix}`;
  const userName = "منظّم اختبار التوليد العربي";
  const userEmail = `arabic-generation-${suffix}@example.com`;
  const meetingTitle = `مراجعة الإطلاق العربي ${marker}`;
  const templateTitle = `قالب التوليد العربي ${marker}`;
  const firstAction = `إرسال تقرير الجاهزية العربي إلى فريق الرياض — رمز المهمة ${marker}-01`;
  const secondAction = `مراجعة خطة الإطلاق العربية مع فريق جدة — رمز المهمة ${marker}-02`;
  const dueOne = new Date(Date.now() + 7 * 24 * 60 * 60_000)
    .toISOString()
    .slice(0, 10);
  const dueTwo = new Date(Date.now() + 9 * 24 * 60 * 60_000)
    .toISOString()
    .slice(0, 10);
  const segments = [
    {
      end: 8.2,
      speaker: "سارة",
      start: 0,
      text: "بدأنا مراجعة جاهزية الإطلاق العربي، وأكد الفريق أن جميع الملاحظات النهائية ستكون باللغة العربية.",
    },
    {
      end: 17.4,
      speaker: "سامي",
      start: 8.2,
      text: "اعتمدنا إطلاق النسخة العربية بعد اكتمال مراجعة الوصول، وقررنا إبقاء مراقبة الأداء مفعلة في الأسبوع الأول.",
    },
    {
      end: 29.1,
      speaker: "سارة",
      start: 17.4,
      text: `بند العمل الرسمي الأول مسند إلى سارة ومستحق في ${dueOne}. يجب نسخ تسمية المهمة الرسمية حرفياً من دون الوسوم:\nTASK-1-BEGIN\n${firstAction}\nTASK-1-END`,
    },
    {
      end: 41.7,
      speaker: "سامي",
      start: 29.1,
      text: `بند العمل الرسمي الثاني مسند إلى سامي ومستحق في ${dueTwo}. يجب نسخ تسمية المهمة الرسمية حرفياً من دون الوسوم:\nTASK-2-BEGIN\n${secondAction}\nTASK-2-END`,
    },
    {
      end: 49.5,
      speaker: "سارة",
      start: 41.7,
      text: "للتوثيق، النصان المحددان هما بندا العمل الوحيدان. يبقى كل نص بنداً مستقلاً مع رمز التتبع كما هو، ولا نضيف بنداً ثالثاً.",
    },
  ];
  const text = segments
    .map((segment) => `${segment.speaker}: ${segment.text}`)
    .join("\n");
  const transcriptDigest = createHash("sha256")
    .update(JSON.stringify({ provider: TRANSCRIPT_PROVIDER, segments, text }), "utf8")
    .digest("hex");
  const meetingTime = new Date(Date.now() - 60 * 60_000);
  const createdAt = new Date(Date.now() - 90 * 60_000);
  const transcriptTime = new Date(Date.now() - 30 * 60_000);

  await client.query("BEGIN");

  try {
    await client.query(
      `
        INSERT INTO "User" (
          id,
          email,
          name,
          "defaultNotesTemplate",
          "personalRoomSlug",
          "recordingDefaultEnabled",
          "aiNotesDefaultEnabled",
          "preferredLanguage"
        )
        VALUES ($1, $2, $3, 'general', $4, true, true, 'en')
      `,
      [userId, userEmail, userName, `arabic-generation-room-${suffix}`],
    );
    await client.query(
      `
        INSERT INTO "Meeting" (
          id,
          slug,
          title,
          "organizerId",
          "scheduledAt",
          "scheduledTimeZone",
          "durationMinutes",
          "notesTemplate",
          "createdAt", "organizationId"
        )
        VALUES ($1, $2, $3, $4, $5, 'Asia/Riyadh', 45, 'general', $6, 'openmeet-default-organization')
      `,
      [meetingId, slug, meetingTitle, userId, meetingTime, createdAt],
    );
    await client.query(
      `
        INSERT INTO "Transcript" (
          id,
          "meetingId",
          text,
          segments,
          provider,
          revision,
          digest,
          "createdAt",
          "updatedAt"
        )
        VALUES ($1, $2, $3, $4::jsonb, $5, 1, $6, $7, $7)
      `,
      [
        makeId("arabic_generation_transcript", safeSuffix),
        meetingId,
        text,
        JSON.stringify(segments),
        TRANSCRIPT_PROVIDER,
        transcriptDigest,
        transcriptTime,
      ],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }

  return {
    actionItems: [firstAction, secondAction],
    marker,
    meetingId,
    meetingTitle,
    slug,
    templateTitle,
    transcriptDigest,
    userEmail,
    userId,
    userName,
  };
}

async function readCustomTemplate(
  client: Client,
  ownerId: string,
  title: string,
) {
  const result = await client.query<CustomTemplateRow>(
    `
      SELECT id, title, description, sections
      FROM "CustomNotesTemplate"
      WHERE "ownerId" = $1 AND title = $2
    `,
    [ownerId, title],
  );

  return result.rows[0] ?? null;
}

async function readUserPreferences(client: Client, userId: string) {
  const result = await client.query<UserPreferencesRow>(
    `
      SELECT "defaultNotesTemplate", "preferredLanguage"
      FROM "User"
      WHERE id = $1
    `,
    [userId],
  );

  return result.rows[0] ?? null;
}

async function readGenerationJob(client: Client, jobId: string) {
  const result = await client.query<AiGenerationJobRow>(
    `
      SELECT id,
             status::text,
             attempts,
             error,
             "startedAt",
             "finishedAt",
             "leaseOwner",
             "leaseExpiresAt",
             "transcriptRevision",
             "transcriptDigest",
             "notesTemplate",
             "preferredLanguage",
             "contextDigest",
             "templateDigest",
             "roughNotesDigest"
      FROM "AiGenerationJob"
      WHERE id = $1
    `,
    [jobId],
  );

  return result.rows[0] ?? null;
}

async function waitForSucceededGeneration(client: Client, jobId: string) {
  const deadline = Date.now() + GENERATION_TIMEOUT_MS;
  let latest: AiGenerationJobRow | null = null;

  while (Date.now() < deadline) {
    latest = await readGenerationJob(client, jobId);

    if (!latest) {
      throw new Error(`AI generation job ${jobId} disappeared.`);
    }

    if (latest.status === "succeeded") {
      return latest;
    }

    if (latest.status === "failed" || latest.status === "superseded") {
      throw new Error(
        `AI generation job ${jobId} ended as ${latest.status}: ${latest.error ?? "no error"}`,
      );
    }

    await new Promise((resolve) => setTimeout(resolve, 2_000));
  }

  throw new Error(
    `Timed out waiting for AI generation job ${jobId}; last status was ${latest?.status ?? "missing"}.`,
  );
}

async function readEnhancedNotes(client: Client, meetingId: string) {
  const result = await client.query<EnhancedNotesRow>(
    `
      SELECT "actionItems",
             "contentMd",
             error,
             "generationId",
             "generationStartedAt",
             language,
             provider,
             "sourceDigest",
             "sourceRevision",
             status::text,
             "summaryMd",
             template,
             version
      FROM "EnhancedNotes"
      WHERE "meetingId" = $1
    `,
    [meetingId],
  );

  return result.rows[0] ?? null;
}

async function readMarkerActionItems(
  client: Client,
  meetingId: string,
  marker: string,
) {
  const result = await client.query<ActionItemRow>(
    `
      SELECT id,
             text,
             "normalizedText",
             "sourceHash",
             owner,
             due,
             done,
             source::text,
             "userEditedAt",
             "dismissedAt",
             "createdAt",
             "updatedAt"
      FROM "ActionItem"
      WHERE "meetingId" = $1
        AND "dismissedAt" IS NULL
        AND text LIKE $2
      ORDER BY text ASC
    `,
    [meetingId, `%${marker}%`],
  );

  return result.rows;
}

async function readActionItem(client: Client, actionItemId: string) {
  const result = await client.query<ActionItemRow>(
    `
      SELECT id,
             text,
             "normalizedText",
             "sourceHash",
             owner,
             due,
             done,
             source::text,
             "userEditedAt",
             "dismissedAt",
             "createdAt",
             "updatedAt"
      FROM "ActionItem"
      WHERE id = $1
    `,
    [actionItemId],
  );

  return result.rows[0] ?? null;
}

function assertWorkerGeneration(
  job: AiGenerationJobRow,
  fixture: ArabicGenerationFixture,
  templateId: string,
) {
  expect(job).toMatchObject({
    error: null,
    leaseExpiresAt: null,
    leaseOwner: null,
    notesTemplate: templateId,
    preferredLanguage: "ar",
    status: "succeeded",
    transcriptDigest: fixture.transcriptDigest,
    transcriptRevision: 1,
  });
  expect(job.attempts).toBeGreaterThanOrEqual(1);
  expect(job.startedAt).toBeInstanceOf(Date);
  expect(job.finishedAt).toBeInstanceOf(Date);
  expect(job.contextDigest).toMatch(/^[a-f0-9]{64}$/u);
  expect(job.templateDigest).toMatch(/^[a-f0-9]{64}$/u);
  expect(job.roughNotesDigest).toMatch(/^[a-f0-9]{64}$/u);
}

function assertEnhancedArabicNotes(
  notes: EnhancedNotesRow | null,
  fixture: ArabicGenerationFixture,
  templateId: string,
  jobId: string,
  bedrockModelId: string,
) {
  expect(notes).not.toBeNull();
  expect(notes).toMatchObject({
    error: null,
    generationId: jobId,
    generationStartedAt: null,
    language: "ar",
    provider: `bedrock:${bedrockModelId}`,
    sourceDigest: fixture.transcriptDigest,
    sourceRevision: 1,
    status: "done",
    template: templateId,
  });
  expect(notes?.summaryMd.trim().length).toBeGreaterThan(0);
  expect(extractH1Headings(notes?.contentMd ?? "")).toEqual([...ARABIC_HEADINGS]);

  const generatedItems = parseGeneratedActionItems(notes?.actionItems);

  expect(sorted(generatedItems.map((item) => item.item))).toEqual(
    sorted(fixture.actionItems),
  );
  for (const item of generatedItems) {
    expect(item.item).toContain(fixture.marker);
    expect(item.item).toMatch(/\p{Script=Arabic}/u);
  }
}

function assertPersistedArabicActions(
  actionItems: ActionItemRow[],
  fixture: ArabicGenerationFixture,
) {
  expect(actionItems).toHaveLength(fixture.actionItems.length);
  expect(sorted(actionItems.map((item) => item.text))).toEqual(
    sorted(fixture.actionItems),
  );

  for (const item of actionItems) {
    expect(item).toMatchObject({
      dismissedAt: null,
      source: "ai",
      userEditedAt: null,
    });
    expect(item.normalizedText).toMatch(/\p{Script=Arabic}/u);
    expect(item.sourceHash).toMatch(/^ai:v1:[a-f0-9]{64}$/u);
    expect(item.text).toContain(fixture.marker);
    expect(item.text).toMatch(/\p{Script=Arabic}/u);
  }
}

async function chooseOption(page: Page, control: Locator, option: string) {
  // The popup animates in; retry until the choice lands.
  await expect(async () => {
    await control.click();
    await page.getByRole("option", { exact: true, name: option }).click({ timeout: 3_000 });
    await expect(control).toContainText(option, { timeout: 2_000 });
  }).toPass({ timeout: 20_000 });
}

async function createArabicTemplateInSettings(
  page: Page,
  fixture: ArabicGenerationFixture,
) {
  // Settings is tabbed; the hash opens the Meetings tab at the templates panel.
  await page.goto("/settings#custom-templates");
  const customTemplates = settingsSection(page, "Custom note templates");

  await customTemplates.getByRole("button", { exact: true, name: "New template" }).click();
  await customTemplates.getByLabel("Title", { exact: true }).fill(fixture.templateTitle);
  await customTemplates.getByLabel("Description", { exact: true }).fill(ARABIC_TEMPLATE_DESCRIPTION);

  for (const [index, section] of ARABIC_TEMPLATE_SECTIONS.entries()) {
    await customTemplates
      .getByLabel(`Section ${index + 1} heading`)
      .fill(section.heading);
    await customTemplates
      .getByLabel(`Section ${index + 1} instructions`)
      .fill(section.instructions);
    const style = customTemplates.getByLabel(`Section ${index + 1} style`);
    const styleLabel = (section.style as string) === "prose" ? "Prose" : "Bullets";
    if (!(await style.textContent())?.includes(styleLabel)) {
      await chooseOption(page, style, styleLabel);
    }
    await expect(style).toContainText(styleLabel);
  }

  await customTemplates.getByRole("button", { exact: true, name: "Save template" }).click();
  await expect(
    customTemplates.getByText(fixture.templateTitle, { exact: true }),
  ).toBeVisible({ timeout: 30_000 });
}

async function saveArabicTemplatePreferences(
  page: Page,
  fixture: ArabicGenerationFixture,
) {
  // Settings save on change; the caller polls the database for the result.
  await page.goto("/settings#ai-notes");
  const defaultTemplate = page.getByRole("combobox", { name: "Default template" });
  await chooseOption(page, defaultTemplate, fixture.templateTitle);
  await expect(defaultTemplate).toContainText(fixture.templateTitle);

  await page.goto("/settings#appearance");
  const language = page.getByRole("combobox", { name: "Language" });
  await chooseOption(page, language, "العربية");
  await expect(language).toContainText("العربية");
}

function isProcessResponse(pageUrl: string, meetingId: string, method: string) {
  const url = new URL(pageUrl);

  return url.pathname === `/api/meetings/${meetingId}/process` && method === "POST";
}

async function readGenerationJobId(response: Awaited<ReturnType<Page["waitForResponse"]>>) {
  expect(response.status()).toBe(202);
  const body = (await response.json()) as {
    generationJobId?: unknown;
    message?: unknown;
  };

  expect(body).toMatchObject({ message: "AI notes generation queued." });
  expect(body.generationJobId).toEqual(expect.any(String));
  return body.generationJobId as string;
}

async function selectTemplateAndQueueGeneration(
  page: Page,
  fixture: ArabicGenerationFixture,
) {
  await page.getByRole("button", { name: "Notes template" }).click();
  await page
    .getByRole("option")
    .filter({ hasText: fixture.templateTitle })
    .click();

  const dialog = page.getByRole("alertdialog");

  await expect(
    dialog.getByRole("heading", {
      exact: true,
      name: `Regenerate in ${fixture.templateTitle} format?`,
    }),
  ).toBeVisible();
  const responsePromise = page.waitForResponse((response) =>
    isProcessResponse(
      response.url(),
      fixture.meetingId,
      response.request().method(),
    ),
  );

  await dialog.getByRole("button", { exact: true, name: "Regenerate" }).click();
  return readGenerationJobId(await responsePromise);
}

async function queueRegeneration(page: Page, fixture: ArabicGenerationFixture) {
  const summarySection = page.getByRole("tabpanel", { name: "Summary" });
  const regenerate = summarySection.getByRole("button", {
    exact: true,
    name: "Regenerate",
  });

  await expect(regenerate).toBeVisible();
  await expect(regenerate).toBeEnabled();
  await regenerate.click();

  const dialog = page.getByRole("alertdialog");

  await expect(
    dialog.getByRole("heading", {
      exact: true,
      name: `Regenerate in ${fixture.templateTitle} format?`,
    }),
  ).toBeVisible();
  const responsePromise = page.waitForResponse((response) =>
    isProcessResponse(
      response.url(),
      fixture.meetingId,
      response.request().method(),
    ),
  );

  await dialog.getByRole("button", { exact: true, name: "Regenerate" }).click();
  return readGenerationJobId(await responsePromise);
}

async function assertArabicNotesRendered(page: Page) {
  await expect(page.getByText("Summary ready", { exact: true })).toBeVisible();
  const structuredNotes = page.locator(".notes-body").filter({
    has: page.getByRole("heading", {
      exact: true,
      level: 4,
      name: ARABIC_HEADINGS[0],
    }),
  });

  await expect(structuredNotes).toHaveCount(1);
  await expect(structuredNotes).toHaveAttribute("lang", "ar");
  await expect(structuredNotes).toHaveAttribute("dir", "auto");
  expect(await structuredNotes.locator("h4").allTextContents()).toEqual([
    ...ARABIC_HEADINGS,
  ]);
}

test("real Bedrock generation preserves Arabic headings and Todo identity across regeneration", async ({
  page,
}) => {
  const bedrockModelId = requiredEnv("BEDROCK_MODEL_ID");
  const client = new Client({ connectionString: requiredEnv("DATABASE_URL") });
  let fixture: ArabicGenerationFixture | null = null;

  await client.connect();

  try {
    fixture = await createFixture(client);
    await loginAs(page, fixture, "/settings");
    await createArabicTemplateInSettings(page, fixture);

    await expect
      .poll(
        async () =>
          (await readCustomTemplate(client, fixture?.userId ?? "", fixture?.templateTitle ?? ""))
            ?.id ?? null,
        { timeout: 30_000 },
      )
      .not.toBeNull();

    const customTemplate = await readCustomTemplate(
      client,
      fixture.userId,
      fixture.templateTitle,
    );

    expect(customTemplate).not.toBeNull();
    expect(customTemplate).toMatchObject({
      description: ARABIC_TEMPLATE_DESCRIPTION,
      title: fixture.templateTitle,
    });
    expect(parseJsonArray(customTemplate?.sections, "CustomNotesTemplate.sections")).toEqual(
      ARABIC_TEMPLATE_SECTIONS,
    );
    const templateId = customTemplate?.id as string;

    await saveArabicTemplatePreferences(page, fixture);
    await expect
      .poll(() => readUserPreferences(client, fixture?.userId ?? ""), {
        timeout: 30_000,
      })
      .toEqual({
        defaultNotesTemplate: templateId,
        preferredLanguage: "ar",
      });

    await page.goto(`/m/${fixture.slug}/notes`);
    const firstJobId = await selectTemplateAndQueueGeneration(page, fixture);
    const firstJob = await waitForSucceededGeneration(client, firstJobId);

    assertWorkerGeneration(firstJob, fixture, templateId);
    const firstNotes = await readEnhancedNotes(client, fixture.meetingId);
    assertEnhancedArabicNotes(
      firstNotes,
      fixture,
      templateId,
      firstJobId,
      bedrockModelId,
    );
    const firstActionItems = await readMarkerActionItems(
      client,
      fixture.meetingId,
      fixture.marker,
    );
    assertPersistedArabicActions(firstActionItems, fixture);
    expect(firstActionItems.every((actionItem) => !actionItem.done)).toBe(true);

    await page.goto(`/m/${fixture.slug}/notes`);
    await assertArabicNotesRendered(page);

    await page.goto("/todos");
    await page.getByLabel("Search action items").filter({ visible: true }).fill(fixture.marker);

    for (const actionItem of firstActionItems) {
      const row = page
        .locator(".portal-notes-action-item-row")
        .filter({ visible: true })
        .filter({ hasText: actionItem.text });

      await expect(row).toHaveCount(1);
      await expect(row.getByText(actionItem.text, { exact: true })).toBeVisible();
      await expect(
        row.locator("p[dir]").filter({ hasText: actionItem.text }).first(),
      ).toHaveAttribute("dir", "auto");
      await expect(row.getByText("AI", { exact: true })).toBeVisible();
      await expect(row.getByText(fixture.meetingTitle, { exact: true })).toBeVisible();
    }

    const targetAction = firstActionItems.find(
      (actionItem) => actionItem.text === fixture?.actionItems[0],
    );

    expect(targetAction, "the first canonical Arabic task should be persisted").toBeTruthy();
    const targetRow = page
      .locator(".portal-notes-action-item-row")
        .filter({ visible: true })
      .filter({ hasText: targetAction?.text ?? "missing-target" });
    const targetCheckbox = targetRow.getByRole("checkbox");

    await expect(targetCheckbox).toHaveAttribute("aria-checked", "false");
    await targetCheckbox.click();
    await expect(targetCheckbox).toHaveAttribute("aria-checked", "true");
    await expect
      .poll(async () => (await readActionItem(client, targetAction?.id ?? ""))?.done, {
        timeout: 30_000,
      })
      .toBe(true);

    await page.goto(`/m/${fixture.slug}/notes`);
    await assertArabicNotesRendered(page);
    const secondJobId = await queueRegeneration(page, fixture);

    expect(secondJobId).not.toBe(firstJobId);
    const secondJob = await waitForSucceededGeneration(client, secondJobId);

    assertWorkerGeneration(secondJob, fixture, templateId);
    const secondNotes = await readEnhancedNotes(client, fixture.meetingId);
    assertEnhancedArabicNotes(
      secondNotes,
      fixture,
      templateId,
      secondJobId,
      bedrockModelId,
    );
    expect(secondNotes?.version).toBeGreaterThan(firstNotes?.version ?? 0);

    const secondActionItems = await readMarkerActionItems(
      client,
      fixture.meetingId,
      fixture.marker,
    );
    assertPersistedArabicActions(secondActionItems, fixture);

    const firstByText = new Map(firstActionItems.map((item) => [item.text, item]));

    for (const actionItem of secondActionItems) {
      const original = firstByText.get(actionItem.text);

      expect(original, `first generation should contain ${actionItem.text}`).toBeTruthy();
      expect(actionItem.id).toBe(original?.id);
      expect(actionItem.normalizedText).toBe(original?.normalizedText);
      expect(actionItem.sourceHash).toBe(original?.sourceHash);
      expect(actionItem.createdAt.getTime()).toBe(original?.createdAt.getTime());
    }

    const preservedTarget = secondActionItems.find(
      (actionItem) => actionItem.id === targetAction?.id,
    );

    expect(preservedTarget).toMatchObject({
      done: true,
      id: targetAction?.id,
      source: "ai",
      text: targetAction?.text,
      userEditedAt: null,
    });

    await page.goto(`/m/${fixture.slug}/notes`);
    await assertArabicNotesRendered(page);
    await page.goto("/todos");
    await page.getByLabel("Search action items").filter({ visible: true }).fill(fixture.marker);
    const preservedRow = page
      .locator(".portal-notes-action-item-row")
        .filter({ visible: true })
      .filter({ hasText: preservedTarget?.text ?? "missing-preserved-target" });

    await expect(preservedRow).toHaveCount(1);
    await expect(preservedRow.getByRole("checkbox")).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await expect(
      page.locator(".portal-notes-action-item-row")
        .filter({ visible: true }),
    ).toHaveCount(fixture.actionItems.length);

    console.log(
      `ARABIC_GENERATION_EVIDENCE=${JSON.stringify({
        firstGeneration: {
          job: {
            attempts: firstJob.attempts,
            finishedAt: firstJob.finishedAt,
            id: firstJob.id,
            startedAt: firstJob.startedAt,
            status: firstJob.status,
          },
          notes: {
            headings: extractH1Headings(firstNotes?.contentMd ?? ""),
            language: firstNotes?.language,
            provider: firstNotes?.provider,
            template: firstNotes?.template,
          },
          todos: firstActionItems.map((item) => ({
            done: item.done,
            id: item.id,
            normalizedText: item.normalizedText,
            source: item.source,
            sourceHash: item.sourceHash,
            text: item.text,
          })),
        },
        meeting: {
          id: fixture.meetingId,
          slug: fixture.slug,
          transcriptDigest: fixture.transcriptDigest,
          transcriptProvider: TRANSCRIPT_PROVIDER,
        },
        secondGeneration: {
          job: {
            attempts: secondJob.attempts,
            finishedAt: secondJob.finishedAt,
            id: secondJob.id,
            startedAt: secondJob.startedAt,
            status: secondJob.status,
          },
          markerRowCount: secondActionItems.length,
          notes: {
            headings: extractH1Headings(secondNotes?.contentMd ?? ""),
            language: secondNotes?.language,
            provider: secondNotes?.provider,
            template: secondNotes?.template,
          },
          preservedTodo: preservedTarget
            ? {
                done: preservedTarget.done,
                id: preservedTarget.id,
                normalizedText: preservedTarget.normalizedText,
                source: preservedTarget.source,
                sourceHash: preservedTarget.sourceHash,
                text: preservedTarget.text,
              }
            : null,
        },
        template: {
          headings: [...ARABIC_HEADINGS],
          id: templateId,
          title: fixture.templateTitle,
        },
      })}`,
    );
  } finally {
    if (fixture) {
      await client.query('DELETE FROM "User" WHERE id = $1', [fixture.userId]);
    }

    await client.end();
  }
});
