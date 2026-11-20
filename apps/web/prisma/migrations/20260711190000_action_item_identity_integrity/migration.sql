-- Add durable generated identity and user-override/tombstone metadata.
BEGIN;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_collation
    WHERE collname = 'und-x-icu'
  ) THEN
    RAISE EXCEPTION
      'The und-x-icu collation is required for Unicode-safe action-item migration.';
  END IF;
END
$$;

ALTER TABLE "ActionItem"
ADD COLUMN "sourceHash" TEXT,
ADD COLUMN "userEditedAt" TIMESTAMP(3),
ADD COLUMN "dismissedAt" TIMESTAMP(3);

CREATE TABLE "ActionItemMergeArchive" (
  id TEXT NOT NULL,
  "winnerId" TEXT NOT NULL,
  "meetingId" TEXT NOT NULL,
  "collisionKey" TEXT NOT NULL,
  "collisionType" TEXT NOT NULL,
  original JSONB NOT NULL,
  "archivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ActionItemMergeArchive_pkey" PRIMARY KEY (id)
);

CREATE INDEX "ActionItemMergeArchive_meetingId_idx"
ON "ActionItemMergeArchive"("meetingId");

CREATE INDEX "ActionItemMergeArchive_winnerId_idx"
ON "ActionItemMergeArchive"("winnerId");

ALTER TABLE "ActionItemMergeArchive"
ADD CONSTRAINT "ActionItemMergeArchive_meetingId_fkey"
FOREIGN KEY ("meetingId") REFERENCES "Meeting"(id)
ON DELETE CASCADE ON UPDATE CASCADE;

-- The legacy backfill used a deterministic id. When a row still has that id,
-- differs from its durable JSON source, and was updated after that publication,
-- the available history proves it was edited after generation. Mark those rows
-- before identity reconciliation so a later generation cannot overwrite them.
WITH sanitized AS (
  SELECT
    notes."meetingId",
    notes."updatedAt" AS "notesUpdatedAt",
    item.ordinality,
    item.value ->> 'item' AS "rawText",
    LEFT(BTRIM(regexp_replace(
      COALESCE(item.value ->> 'item', '') COLLATE "und-x-icu",
      '[[:space:]]+',
      ' ',
      'g'
    )), 500) AS text,
    NULLIF(LEFT(BTRIM(regexp_replace(
      COALESCE(item.value ->> 'owner', '') COLLATE "und-x-icu",
      '[[:space:]]+',
      ' ',
      'g'
    )), 120), '') AS owner,
    NULLIF(LEFT(BTRIM(regexp_replace(
      COALESCE(item.value ->> 'due', '') COLLATE "und-x-icu",
      '[[:space:]]+',
      ' ',
      'g'
    )), 120), '') AS due
  FROM "EnhancedNotes" notes
  CROSS JOIN LATERAL jsonb_array_elements(
    CASE
      WHEN jsonb_typeof(notes."actionItems") = 'array' THEN notes."actionItems"
      ELSE '[]'::jsonb
    END
  ) WITH ORDINALITY AS item(value, ordinality)
), extracted AS (
  SELECT
    sanitized.*,
    BTRIM(
      regexp_replace(
        lower(replace("rawText", '&', ' and ')),
        '[^a-z0-9]+',
        ' ',
        'g'
      )
    ) AS "legacyNormalizedText",
    BTRIM(
      regexp_replace(
        lower(
          replace(normalize(text, NFKC), '&', ' and ')
          COLLATE "und-x-icu"
        ),
        '[[:space:]]+',
        ' ',
        'g'
      )
    ) AS "canonicalSourceText"
  FROM sanitized
), legacy_sources AS (
  SELECT DISTINCT ON ("meetingId", "legacyNormalizedText")
    'ai_' || substr(
      md5("meetingId" || "legacyNormalizedText" || ordinality::text),
      1,
      24
    ) AS id,
    text,
    owner,
    due,
    "canonicalSourceText",
    "notesUpdatedAt"
  FROM extracted
  WHERE text <> ''
    AND "legacyNormalizedText" <> ''
  ORDER BY "meetingId", "legacyNormalizedText", ordinality
)
UPDATE "ActionItem" item
SET
  "userEditedAt" = item."updatedAt",
  "sourceHash" = 'ai:legacy-full:v1:' || encode(
    sha256(convert_to(source."canonicalSourceText", 'UTF8')),
    'hex'
  )
FROM legacy_sources source
WHERE item.id = source.id
  AND item.source = 'ai'::"ActionItemSource"
  AND item."updatedAt" > source."notesUpdatedAt"
  AND (
    item.text IS DISTINCT FROM source.text
    OR item.owner IS DISTINCT FROM source.owner
    OR item.due IS DISTINCT FROM source.due
  );

-- Rebuild normalized keys with PostgreSQL's Unicode normalization and
-- locale-aware alphanumeric class. PostgreSQL regexes do not expose Unicode's
-- Mark category, while runtime identity deliberately retains combining marks.
-- When the lossy SQL key groups distinct full NFKC values, keep a reversible
-- provenance suffix instead of destructively merging them. Runtime
-- reconciliation can then compute the exact JavaScript key without data loss.
DROP INDEX "ActionItem_meetingId_normalizedText_source_key";

WITH canonical_base AS (
  SELECT
    id,
    "meetingId",
    BTRIM(
      regexp_replace(
        lower(
          replace(normalize(text, NFKC), '&', ' and ')
          COLLATE "und-x-icu"
        ),
        '[^[:alnum:]]+',
        ' ',
        'g'
      )
    ) AS "baseValue",
    BTRIM(
      regexp_replace(
        lower(
          replace(normalize(text, NFKC), '&', ' and ')
          COLLATE "und-x-icu"
        ),
        '[[:space:]]+',
        ' ',
        'g'
      )
    ) AS "fullValue"
  FROM "ActionItem"
), ambiguity AS (
  SELECT
    "meetingId",
    "baseValue",
    COUNT(DISTINCT "fullValue") > 1 AS ambiguous
  FROM canonical_base
  WHERE "baseValue" <> ''
  GROUP BY "meetingId", "baseValue"
), canonical AS (
  SELECT
    canonical_base.id,
    CASE
      WHEN ambiguity.ambiguous THEN
        canonical_base."baseValue" || ' migration ' ||
        encode(convert_to(canonical_base."fullValue", 'UTF8'), 'hex')
      ELSE canonical_base."baseValue"
    END AS value
  FROM canonical_base
  JOIN ambiguity USING ("meetingId", "baseValue")
)
UPDATE "ActionItem" item
SET "normalizedText" = canonical.value
FROM canonical
WHERE item.id = canonical.id
  AND canonical.value <> '';

-- The original ActionItem backfill rejected items whose canonical form had no
-- ASCII letters or digits. Recover valid Unicode-only items from the durable
-- EnhancedNotes JSON before resolving meeting-wide collisions.
WITH extracted AS (
  SELECT
    notes."meetingId",
    item.ordinality,
    item.value ->> 'item' AS "rawText",
    LEFT(BTRIM(regexp_replace(
      (item.value ->> 'item') COLLATE "und-x-icu",
      '[[:space:]]+',
      ' ',
      'g'
    )), 500) AS text,
    CASE
      WHEN jsonb_typeof(item.value -> 'owner') = 'string' THEN NULLIF(
        LEFT(BTRIM(regexp_replace(
          (item.value ->> 'owner') COLLATE "und-x-icu",
          '[[:space:]]+',
          ' ',
          'g'
        )), 120),
        ''
      )
      ELSE NULL
    END AS owner,
    CASE
      WHEN jsonb_typeof(item.value -> 'due') = 'string' THEN NULLIF(
        LEFT(BTRIM(regexp_replace(
          (item.value ->> 'due') COLLATE "und-x-icu",
          '[[:space:]]+',
          ' ',
          'g'
        )), 120),
        ''
      )
      ELSE NULL
    END AS due,
    notes."createdAt",
    notes."updatedAt"
  FROM "EnhancedNotes" notes
  CROSS JOIN LATERAL jsonb_array_elements(
    CASE
      WHEN jsonb_typeof(notes."actionItems") = 'array' THEN notes."actionItems"
      ELSE '[]'::jsonb
    END
  ) WITH ORDINALITY AS item(value, ordinality)
  WHERE jsonb_typeof(item.value) = 'object'
    AND jsonb_typeof(item.value -> 'item') = 'string'
    AND (
      item.value -> 'owner' IS NULL
      OR jsonb_typeof(item.value -> 'owner') IN ('null', 'string')
    )
    AND (
      item.value -> 'due' IS NULL
      OR jsonb_typeof(item.value -> 'due') IN ('null', 'string')
    )
), canonical_base AS (
  SELECT
    extracted.*,
    BTRIM(
      regexp_replace(
        lower(
          replace(normalize(extracted.text, NFKC), '&', ' and ')
          COLLATE "und-x-icu"
        ),
        '[^[:alnum:]]+',
        ' ',
        'g'
      )
    ) AS "baseNormalizedText",
    BTRIM(
      regexp_replace(
        lower(
          replace(normalize(extracted.text, NFKC), '&', ' and ')
          COLLATE "und-x-icu"
        ),
        '[[:space:]]+',
        ' ',
        'g'
      )
    ) AS "fullNormalizedText",
    BTRIM(
      regexp_replace(
        lower(replace(extracted."rawText", '&', ' and ')),
        '[^a-z0-9]+',
        ' ',
        'g'
      )
    ) AS "legacyNormalizedText"
  FROM extracted
  WHERE extracted.text <> ''
), ambiguity AS (
  SELECT
    "meetingId",
    "baseNormalizedText",
    COUNT(DISTINCT "fullNormalizedText") > 1 AS ambiguous
  FROM canonical_base
  WHERE "baseNormalizedText" <> ''
    AND "legacyNormalizedText" = ''
  GROUP BY "meetingId", "baseNormalizedText"
), canonical AS (
  SELECT
    canonical_base.*,
    CASE
      WHEN ambiguity.ambiguous THEN
        canonical_base."baseNormalizedText" || ' migration ' ||
        encode(convert_to(canonical_base."fullNormalizedText", 'UTF8'), 'hex')
      ELSE canonical_base."baseNormalizedText"
    END AS "normalizedText"
  FROM canonical_base
  JOIN ambiguity USING ("meetingId", "baseNormalizedText")
), recovered AS (
  SELECT DISTINCT ON ("meetingId", "normalizedText")
    "meetingId",
    text,
    "normalizedText",
    "fullNormalizedText",
    owner,
    due,
    "createdAt",
    "updatedAt"
  FROM canonical
  WHERE "normalizedText" <> ''
    AND "legacyNormalizedText" = ''
  ORDER BY "meetingId", "normalizedText", ordinality
)
INSERT INTO "ActionItem" (
  id,
  "meetingId",
  text,
  "normalizedText",
  "sourceHash",
  owner,
  due,
  source,
  "createdAt",
  "updatedAt"
)
SELECT
  'aiu_' || substr(md5(recovered."meetingId" || ':' || recovered."normalizedText"), 1, 24),
  recovered."meetingId",
  recovered.text,
  recovered."normalizedText",
  'ai:legacy-full:v1:' || encode(
    sha256(convert_to(recovered."fullNormalizedText", 'UTF8')),
    'hex'
  ),
  recovered.owner,
  recovered.due,
  'ai'::"ActionItemSource",
  recovered."createdAt",
  recovered."updatedAt"
FROM recovered
ON CONFLICT (id) DO NOTHING;

-- Collapse collisions before enforcing meeting-wide identity. Manual rows win,
-- then proven user edits; otherwise retain the completed/newest AI row and
-- carry forward completion.
WITH ranked AS (
  SELECT
    id,
    "meetingId",
    "normalizedText",
    ROW_NUMBER() OVER (
      PARTITION BY "meetingId", "normalizedText"
      ORDER BY
        CASE
          WHEN source = 'manual'::"ActionItemSource" THEN 0
          WHEN "userEditedAt" IS NOT NULL THEN 1
          ELSE 2
        END,
        done DESC,
        "updatedAt" DESC,
        id
    ) AS position,
    BOOL_OR(done) OVER (
      PARTITION BY "meetingId", "normalizedText"
    ) AS "anyDone"
  FROM "ActionItem"
), winners AS (
  SELECT id, "anyDone"
  FROM ranked
  WHERE position = 1
)
UPDATE "ActionItem" item
SET done = winners."anyDone"
FROM winners
WHERE item.id = winners.id;

WITH ranked AS (
  SELECT
    id,
    "meetingId",
    "normalizedText",
    FIRST_VALUE(id) OVER (
      PARTITION BY "meetingId", "normalizedText"
      ORDER BY
        CASE
          WHEN source = 'manual'::"ActionItemSource" THEN 0
          WHEN "userEditedAt" IS NOT NULL THEN 1
          ELSE 2
        END,
        done DESC,
        "updatedAt" DESC,
        id
    ) AS "winnerId",
    ROW_NUMBER() OVER (
      PARTITION BY "meetingId", "normalizedText"
      ORDER BY
        CASE
          WHEN source = 'manual'::"ActionItemSource" THEN 0
          WHEN "userEditedAt" IS NOT NULL THEN 1
          ELSE 2
        END,
        done DESC,
        "updatedAt" DESC,
        id
    ) AS position
  FROM "ActionItem"
)
INSERT INTO "ActionItemMergeArchive" (
  id,
  "winnerId",
  "meetingId",
  "collisionKey",
  "collisionType",
  original
)
SELECT
  item.id || ':normalizedText',
  ranked."winnerId",
  item."meetingId",
  item."normalizedText",
  'normalizedText',
  to_jsonb(item)
FROM "ActionItem" item
INNER JOIN ranked ON ranked.id = item.id
WHERE ranked.position > 1
ON CONFLICT (id) DO NOTHING;

WITH ranked AS (
  SELECT
    id,
    ROW_NUMBER() OVER (
      PARTITION BY "meetingId", "normalizedText"
      ORDER BY
        CASE
          WHEN source = 'manual'::"ActionItemSource" THEN 0
          WHEN "userEditedAt" IS NOT NULL THEN 1
          ELSE 2
        END,
        done DESC,
        "updatedAt" DESC,
        id
    ) AS position
  FROM "ActionItem"
)
DELETE FROM "ActionItem" item
USING ranked
WHERE item.id = ranked.id
  AND ranked.position > 1;

-- Existing generated rows need the same stable identity as new rows before a
-- user can edit or dismiss them; otherwise the next regeneration could
-- recreate a deleted legacy item.
UPDATE "ActionItem"
SET "sourceHash" = 'ai:legacy-full:v1:' || encode(
  sha256(convert_to(BTRIM(regexp_replace(
    lower(
      replace(normalize(text, NFKC), '&', ' and ')
      COLLATE "und-x-icu"
    ),
    '[[:space:]]+',
    ' ',
    'g'
  )), 'UTF8')),
  'hex'
)
WHERE source = 'ai'::"ActionItemSource"
  AND "sourceHash" IS NULL;

-- A legacy edited row and a later regenerated copy can have different current
-- text but the same generated origin. Preserve the edited row and remove only
-- that redundant generated copy before enforcing source identity.
WITH ranked AS (
  SELECT
    id,
    ROW_NUMBER() OVER (
      PARTITION BY "meetingId", "sourceHash"
      ORDER BY
        CASE WHEN "userEditedAt" IS NOT NULL THEN 0 ELSE 1 END,
        done DESC,
        "updatedAt" DESC,
        id
    ) AS position,
    BOOL_OR(done) OVER (
      PARTITION BY "meetingId", "sourceHash"
    ) AS "anyDone"
  FROM "ActionItem"
  WHERE "sourceHash" IS NOT NULL
), winners AS (
  SELECT id, "anyDone"
  FROM ranked
  WHERE position = 1
)
UPDATE "ActionItem" item
SET done = winners."anyDone"
FROM winners
WHERE item.id = winners.id;

WITH ranked AS (
  SELECT
    id,
    "meetingId",
    "sourceHash",
    FIRST_VALUE(id) OVER (
      PARTITION BY "meetingId", "sourceHash"
      ORDER BY
        CASE WHEN "userEditedAt" IS NOT NULL THEN 0 ELSE 1 END,
        done DESC,
        "updatedAt" DESC,
        id
    ) AS "winnerId",
    ROW_NUMBER() OVER (
      PARTITION BY "meetingId", "sourceHash"
      ORDER BY
        CASE WHEN "userEditedAt" IS NOT NULL THEN 0 ELSE 1 END,
        done DESC,
        "updatedAt" DESC,
        id
    ) AS position
  FROM "ActionItem"
  WHERE "sourceHash" IS NOT NULL
)
INSERT INTO "ActionItemMergeArchive" (
  id,
  "winnerId",
  "meetingId",
  "collisionKey",
  "collisionType",
  original
)
SELECT
  item.id || ':sourceHash',
  ranked."winnerId",
  item."meetingId",
  item."sourceHash",
  'sourceHash',
  to_jsonb(item)
FROM "ActionItem" item
INNER JOIN ranked ON ranked.id = item.id
WHERE ranked.position > 1
ON CONFLICT (id) DO NOTHING;

WITH ranked AS (
  SELECT
    id,
    ROW_NUMBER() OVER (
      PARTITION BY "meetingId", "sourceHash"
      ORDER BY
        CASE WHEN "userEditedAt" IS NOT NULL THEN 0 ELSE 1 END,
        done DESC,
        "updatedAt" DESC,
        id
    ) AS position
  FROM "ActionItem"
  WHERE "sourceHash" IS NOT NULL
)
DELETE FROM "ActionItem" item
USING ranked
WHERE item.id = ranked.id
  AND ranked.position > 1;

-- The meeting-wide constraint closes the manual/AI race. Generated identity
-- is independently stable across user text edits through sourceHash.
CREATE UNIQUE INDEX "ActionItem_meetingId_normalizedText_key"
ON "ActionItem"("meetingId", "normalizedText");

CREATE UNIQUE INDEX "ActionItem_meetingId_sourceHash_key"
ON "ActionItem"("meetingId", "sourceHash");

CREATE INDEX "ActionItem_meetingId_dismissedAt_idx"
ON "ActionItem"("meetingId", "dismissedAt");

COMMIT;
