-- CreateEnum
CREATE TYPE "ActionItemSource" AS ENUM ('ai', 'manual');

-- CreateTable
CREATE TABLE "ActionItem" (
    "id" TEXT NOT NULL,
    "meetingId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "normalizedText" TEXT NOT NULL,
    "owner" TEXT,
    "due" TEXT,
    "done" BOOLEAN NOT NULL DEFAULT false,
    "source" "ActionItemSource" NOT NULL DEFAULT 'ai',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ActionItem_pkey" PRIMARY KEY ("id")
);

-- Backfill existing extracted AI action items into first-class rows.
INSERT INTO "ActionItem" (
    "id",
    "meetingId",
    "text",
    "normalizedText",
    "owner",
    "due",
    "source",
    "createdAt",
    "updatedAt"
)
SELECT
    'ai_' || substr(md5(source."meetingId" || source."normalizedText" || source.ordinality::text), 1, 24),
    source."meetingId",
    source."text",
    source."normalizedText",
    source."owner",
    source."due",
    'ai'::"ActionItemSource",
    source."createdAt",
    source."updatedAt"
FROM (
    SELECT DISTINCT ON (notes."meetingId", normalized."normalizedText")
        notes."meetingId",
        normalized."text",
        normalized."normalizedText",
        NULLIF(BTRIM(item.value ->> 'owner'), '') AS "owner",
        NULLIF(BTRIM(item.value ->> 'due'), '') AS "due",
        notes."createdAt",
        notes."updatedAt",
        item.ordinality
    FROM "EnhancedNotes" notes
    CROSS JOIN LATERAL jsonb_array_elements(
        CASE
            WHEN jsonb_typeof(notes."actionItems") = 'array' THEN notes."actionItems"
            ELSE '[]'::jsonb
        END
    ) WITH ORDINALITY AS item(value, ordinality)
    CROSS JOIN LATERAL (
        SELECT
            BTRIM(item.value ->> 'item') AS "text",
            BTRIM(
                regexp_replace(
                    lower(replace(item.value ->> 'item', '&', ' and ')),
                    '[^a-z0-9]+',
                    ' ',
                    'g'
                )
            ) AS "normalizedText"
    ) normalized
    WHERE normalized."text" <> ''
      AND normalized."normalizedText" <> ''
    ORDER BY notes."meetingId", normalized."normalizedText", item.ordinality
) source;

-- CreateIndex
CREATE UNIQUE INDEX "ActionItem_meetingId_normalizedText_source_key" ON "ActionItem"("meetingId", "normalizedText", "source");

-- CreateIndex
CREATE INDEX "ActionItem_done_due_idx" ON "ActionItem"("done", "due");

-- CreateIndex
CREATE INDEX "ActionItem_meetingId_idx" ON "ActionItem"("meetingId");

-- AddForeignKey
ALTER TABLE "ActionItem" ADD CONSTRAINT "ActionItem_meetingId_fkey" FOREIGN KEY ("meetingId") REFERENCES "Meeting"("id") ON DELETE CASCADE ON UPDATE CASCADE;
