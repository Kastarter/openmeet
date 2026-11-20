ALTER TABLE "SearchDocument"
    ADD COLUMN "projectionVersion" BIGINT NOT NULL DEFAULT 0;

CREATE TABLE "SearchProjectionOutbox" (
    "id" TEXT NOT NULL,
    "sequence" BIGSERIAL NOT NULL,
    "kind" "SearchDocumentKind" NOT NULL,
    "sourceId" TEXT NOT NULL,
    "operation" VARCHAR(16) NOT NULL,
    "payload" JSONB,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "lastError" VARCHAR(120),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SearchProjectionOutbox_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "SearchProjectionOutbox_operation_check"
      CHECK ("operation" IN ('upsert', 'delete')),
    CONSTRAINT "SearchProjectionOutbox_payload_check"
      CHECK (
        ("operation" = 'upsert' AND "payload" IS NOT NULL)
        OR ("operation" = 'delete' AND "payload" IS NULL)
      )
);

CREATE UNIQUE INDEX "SearchProjectionOutbox_sequence_key"
    ON "SearchProjectionOutbox"("sequence");
CREATE INDEX "SearchProjectionOutbox_kind_sourceId_sequence_idx"
    ON "SearchProjectionOutbox"("kind", "sourceId", "sequence");
