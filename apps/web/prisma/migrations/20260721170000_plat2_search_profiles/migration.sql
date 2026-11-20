CREATE EXTENSION IF NOT EXISTS pg_trgm;

ALTER TABLE "User" ADD COLUMN "avatarDataUri" TEXT;

CREATE TYPE "SearchDocumentKind" AS ENUM ('meeting', 'note', 'event', 'action_item');

CREATE TABLE "SearchDocument" (
    "id" TEXT NOT NULL,
    "kind" "SearchDocumentKind" NOT NULL,
    "sourceId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "allowedUserEmails" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SearchDocument_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "SearchDocument_kind_sourceId_key"
    ON "SearchDocument"("kind", "sourceId");
CREATE INDEX "SearchDocument_organizationId_kind_updatedAt_idx"
    ON "SearchDocument"("organizationId", "kind", "updatedAt" DESC);
CREATE INDEX "SearchDocument_ownerId_idx" ON "SearchDocument"("ownerId");
CREATE INDEX "SearchDocument_allowedUserEmails_gin_idx"
    ON "SearchDocument" USING GIN ("allowedUserEmails");
CREATE INDEX "SearchDocument_search_vector_gin_idx"
    ON "SearchDocument" USING GIN (
      to_tsvector('simple', coalesce("title", '') || ' ' || coalesce("body", ''))
    );
CREATE INDEX "SearchDocument_title_trgm_idx"
    ON "SearchDocument" USING GIN ("title" gin_trgm_ops);
CREATE INDEX "SearchDocument_body_trgm_idx"
    ON "SearchDocument" USING GIN ("body" gin_trgm_ops);

ALTER TABLE "SearchDocument"
    ADD CONSTRAINT "SearchDocument_organizationId_fkey"
    FOREIGN KEY ("organizationId") REFERENCES "Organization"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SearchDocument"
    ADD CONSTRAINT "SearchDocument_ownerId_fkey"
    FOREIGN KEY ("ownerId") REFERENCES "User"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
