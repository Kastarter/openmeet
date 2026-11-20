-- Bind each generation lease to every mutable database value used in its prompt,
-- including meeting metadata and the ordered attendee list.
BEGIN;

ALTER TABLE "AiGenerationJob"
ADD COLUMN "contextDigest" TEXT;

COMMIT;
