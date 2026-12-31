CREATE TABLE "MindwireConnection" (
    "userId" TEXT NOT NULL,
    "sealed" TEXT NOT NULL,

    CONSTRAINT "MindwireConnection_pkey" PRIMARY KEY ("userId"),
    CONSTRAINT "MindwireConnection_userId_fkey" FOREIGN KEY ("userId")
        REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE "MindwireChat" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "project" TEXT NOT NULL,
    "agent" TEXT NOT NULL,
    "title" VARCHAR(120) NOT NULL,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MindwireChat_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "MindwireChat_userId_fkey" FOREIGN KEY ("userId")
        REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "MindwireChat_userId_project_updatedAt_idx" ON "MindwireChat"("userId", "project", "updatedAt");
