-- CreateTable
CREATE TABLE "knowledge_examples" (
    "id" UUID NOT NULL,
    "text" TEXT NOT NULL,
    "translation" TEXT,
    "note" TEXT,
    "position" INTEGER NOT NULL,
    "itemId" UUID NOT NULL,

    CONSTRAINT "knowledge_examples_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "knowledge_examples_itemId_position_idx" ON "knowledge_examples"("itemId", "position");

-- AddForeignKey
ALTER TABLE "knowledge_examples" ADD CONSTRAINT "knowledge_examples_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "knowledge_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Written by hand: move the existing examples before their column goes away.
-- Prisma creates the ids in the app, so here the database has to make them.
INSERT INTO "knowledge_examples" ("id", "text", "position", "itemId")
SELECT gen_random_uuid(), example."text", example."number" - 1, item."id"
FROM "knowledge_items" AS item
CROSS JOIN LATERAL unnest(item."examples") WITH ORDINALITY AS example("text", "number");

-- AlterTable
ALTER TABLE "knowledge_items" DROP COLUMN "examples";
