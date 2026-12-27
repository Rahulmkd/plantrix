-- CreateTable
CREATE TABLE "RoadmapResource" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RoadmapResource_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RoadmapResource_userId_idx" ON "RoadmapResource"("userId");

-- AddForeignKey
ALTER TABLE "RoadmapResource" ADD CONSTRAINT "RoadmapResource_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
