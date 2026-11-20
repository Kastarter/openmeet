BEGIN;

LOCK TABLE "MeetingInvite" IN SHARE ROW EXCLUSIVE MODE;

-- Existing invite rows predate application-level canonicalization. Merge
-- collisions without losing an accepted status or the best available name,
-- then enforce the same lower-case/trimmed identity used by Server Actions.
-- Abort before changing data when an existing row has no usable canonical
-- identity. The ICU collation gives the regular expression Unicode whitespace
-- semantics and gives lower() locale-neutral case conversion.
DO $preflight$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM "MeetingInvite"
    WHERE LOWER(
      regexp_replace(
        email COLLATE "und-x-icu",
        '^[[:space:]]+|[[:space:]]+$',
        '',
        'g'
      )
    ) = ''
  ) THEN
    RAISE EXCEPTION USING
      ERRCODE = '23514',
      MESSAGE = 'MeetingInvite contains an email that is empty after Unicode canonicalization';
  END IF;
END
$preflight$;

WITH canonicalized AS (
  SELECT
    id,
    "meetingId",
    status,
    LOWER(
      regexp_replace(
        email COLLATE "und-x-icu",
        '^[[:space:]]+|[[:space:]]+$',
        '',
        'g'
      )
    ) AS "canonicalEmail",
    NULLIF(
      regexp_replace(
        name COLLATE "und-x-icu",
        '^[[:space:]]+|[[:space:]]+$',
        '',
        'g'
      ),
      ''
    ) AS "canonicalName"
  FROM "MeetingInvite"
), ranked AS (
  SELECT
    id,
    "canonicalEmail",
    FIRST_VALUE("canonicalName") OVER (
      PARTITION BY "meetingId", "canonicalEmail"
      ORDER BY
        CASE WHEN "canonicalName" IS NULL THEN 1 ELSE 0 END,
        CASE WHEN status = 'accepted' THEN 0 ELSE 1 END,
        id
    ) AS "bestName",
    BOOL_OR(status = 'accepted') OVER (
      PARTITION BY "meetingId", "canonicalEmail"
    ) AS "anyAccepted",
    ROW_NUMBER() OVER (
      PARTITION BY "meetingId", "canonicalEmail"
      ORDER BY
        CASE WHEN status = 'accepted' THEN 0 ELSE 1 END,
        CASE WHEN "canonicalName" IS NULL THEN 1 ELSE 0 END,
        id
    ) AS position
  FROM canonicalized
), winners AS (
  SELECT id, "canonicalEmail", "bestName", "anyAccepted"
  FROM ranked
  WHERE position = 1
)
UPDATE "MeetingInvite" invite
SET
  email = winners."canonicalEmail",
  name = COALESCE(
    winners."bestName",
    NULLIF(
      regexp_replace(
        invite.name COLLATE "und-x-icu",
        '^[[:space:]]+|[[:space:]]+$',
        '',
        'g'
      ),
      ''
    )
  ),
  status = CASE WHEN winners."anyAccepted" THEN 'accepted' ELSE invite.status END
FROM winners
WHERE invite.id = winners.id;

WITH canonicalized AS (
  SELECT
    id,
    "meetingId",
    status,
    name,
    LOWER(
      regexp_replace(
        email COLLATE "und-x-icu",
        '^[[:space:]]+|[[:space:]]+$',
        '',
        'g'
      )
    ) AS "canonicalEmail"
  FROM "MeetingInvite"
), ranked AS (
  SELECT
    id,
    ROW_NUMBER() OVER (
      PARTITION BY "meetingId", "canonicalEmail"
      ORDER BY
        CASE WHEN status = 'accepted' THEN 0 ELSE 1 END,
        CASE
          WHEN NULLIF(
            regexp_replace(
              name COLLATE "und-x-icu",
              '^[[:space:]]+|[[:space:]]+$',
              '',
              'g'
            ),
            ''
          ) IS NULL THEN 1
          ELSE 0
        END,
        id
    ) AS position
  FROM canonicalized
)
DELETE FROM "MeetingInvite" invite
USING ranked
WHERE invite.id = ranked.id
  AND ranked.position > 1;

UPDATE "MeetingInvite"
SET
  email = LOWER(
    regexp_replace(
      email COLLATE "und-x-icu",
      '^[[:space:]]+|[[:space:]]+$',
      '',
      'g'
    )
  ),
  name = NULLIF(
    regexp_replace(
      name COLLATE "und-x-icu",
      '^[[:space:]]+|[[:space:]]+$',
      '',
      'g'
    ),
    ''
  );

ALTER TABLE "MeetingInvite"
ADD CONSTRAINT "MeetingInvite_email_canonical_check"
CHECK (
  (
    email <> ''
    AND email = LOWER(
      regexp_replace(
        email COLLATE "und-x-icu",
        '^[[:space:]]+|[[:space:]]+$',
        '',
        'g'
      )
    )
  ) IS TRUE
);

CREATE UNIQUE INDEX "MeetingInvite_meetingId_email_key"
ON "MeetingInvite"("meetingId", email);

-- A default of English made pre-language rows look authoritatively English.
-- Unknown is now represented by NULL and the presentation layer performs a
-- conservative script inference for legacy rows that already received "en".
ALTER TABLE "EnhancedNotes"
ALTER COLUMN language DROP DEFAULT,
ALTER COLUMN language DROP NOT NULL;

COMMIT;
