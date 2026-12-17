-- Favourite scenes (library scenes, by Stash scene id).
CREATE TABLE "FavoriteScene" (
    "id" TEXT NOT NULL,
    "sceneId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FavoriteScene_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "FavoriteScene_sceneId_key" ON "FavoriteScene"("sceneId");
CREATE INDEX "FavoriteScene_createdAt_idx" ON "FavoriteScene"("createdAt");
