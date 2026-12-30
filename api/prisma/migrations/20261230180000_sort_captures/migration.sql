-- AlterTable
ALTER TABLE "captures" ADD COLUMN     "sortedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "knowledge_items" ADD COLUMN     "captureId" UUID;

-- CreateIndex
CREATE INDEX "knowledge_items_captureId_idx" ON "knowledge_items"("captureId");

-- AddForeignKey
ALTER TABLE "knowledge_items" ADD CONSTRAINT "knowledge_items_captureId_fkey" FOREIGN KEY ("captureId") REFERENCES "captures"("id") ON DELETE SET NULL ON UPDATE CASCADE;

