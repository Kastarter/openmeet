-- Single-workspace installs are unchanged. Only the activation transaction
-- places memberships created from unproven sign-in addresses under review.
ALTER TABLE "Membership"
  ADD COLUMN "requiresReview" BOOLEAN NOT NULL DEFAULT false,
  ADD CONSTRAINT "Membership_review_suspends_access"
    CHECK (NOT "requiresReview" OR "deactivatedAt" IS NOT NULL);
