-- CreateTable
CREATE TABLE "VisionBoard" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "targetYear" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VisionBoard_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VisionGoal" (
    "id" TEXT NOT NULL,
    "visionBoardId" TEXT NOT NULL,
    "heading" TEXT NOT NULL,
    "description" TEXT,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "completedAt" TIMESTAMP(3),
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VisionGoal_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "VisionBoard_userId_idx" ON "VisionBoard"("userId");

-- CreateIndex
CREATE INDEX "VisionBoard_userId_targetYear_idx" ON "VisionBoard"("userId", "targetYear");

-- CreateIndex
CREATE INDEX "VisionGoal_visionBoardId_idx" ON "VisionGoal"("visionBoardId");

-- CreateIndex
CREATE INDEX "VisionGoal_visionBoardId_position_idx" ON "VisionGoal"("visionBoardId", "position");

-- AddForeignKey
ALTER TABLE "VisionBoard" ADD CONSTRAINT "VisionBoard_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VisionGoal" ADD CONSTRAINT "VisionGoal_visionBoardId_fkey" FOREIGN KEY ("visionBoardId") REFERENCES "VisionBoard"("id") ON DELETE CASCADE ON UPDATE CASCADE;
