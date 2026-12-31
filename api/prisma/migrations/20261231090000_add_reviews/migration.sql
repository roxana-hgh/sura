-- CreateEnum
CREATE TYPE "ReviewResult" AS ENUM ('forgot', 'gotIt');

-- AlterTable
ALTER TABLE "knowledge_items" ADD COLUMN     "reviewDueOn" DATE,
ADD COLUMN     "reviewStep" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "reviews" (
    "id" UUID NOT NULL,
    "result" "ReviewResult" NOT NULL,
    "reviewedOn" DATE NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "itemId" UUID NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "reviews_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "reviews_itemId_reviewedOn_idx" ON "reviews"("itemId", "reviewedOn");

-- CreateIndex
CREATE INDEX "reviews_userId_reviewedOn_idx" ON "reviews"("userId", "reviewedOn");

-- CreateIndex
CREATE INDEX "knowledge_items_userId_reviewDueOn_idx" ON "knowledge_items"("userId", "reviewDueOn");

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "knowledge_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
