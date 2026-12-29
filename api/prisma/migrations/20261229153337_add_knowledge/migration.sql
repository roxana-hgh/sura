-- CreateEnum
CREATE TYPE "CategoryColor" AS ENUM ('red', 'orange', 'yellow', 'green', 'teal', 'blue', 'violet', 'gray');

-- CreateTable
CREATE TABLE "knowledge_categories" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "color" "CategoryColor" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,

    CONSTRAINT "knowledge_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "knowledge_items" (
    "id" UUID NOT NULL,
    "term" TEXT NOT NULL,
    "meaning" TEXT,
    "translation" TEXT,
    "examples" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,

    CONSTRAINT "knowledge_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_KnowledgeCategoryToKnowledgeItem" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_KnowledgeCategoryToKnowledgeItem_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "knowledge_categories_userId_name_key" ON "knowledge_categories"("userId", "name");

-- CreateIndex
CREATE INDEX "knowledge_items_userId_createdAt_idx" ON "knowledge_items"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "_KnowledgeCategoryToKnowledgeItem_B_index" ON "_KnowledgeCategoryToKnowledgeItem"("B");

-- AddForeignKey
ALTER TABLE "knowledge_categories" ADD CONSTRAINT "knowledge_categories_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "knowledge_items" ADD CONSTRAINT "knowledge_items_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_KnowledgeCategoryToKnowledgeItem" ADD CONSTRAINT "_KnowledgeCategoryToKnowledgeItem_A_fkey" FOREIGN KEY ("A") REFERENCES "knowledge_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_KnowledgeCategoryToKnowledgeItem" ADD CONSTRAINT "_KnowledgeCategoryToKnowledgeItem_B_fkey" FOREIGN KEY ("B") REFERENCES "knowledge_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Give existing users the starting categories. New users get them from the auth
-- module (modules/knowledge/starter-categories.ts). The milliseconds keep the order.
INSERT INTO "knowledge_categories" ("id", "name", "color", "createdAt", "userId")
SELECT
    gen_random_uuid(),
    starter."name",
    starter."color"::"CategoryColor",
    CURRENT_TIMESTAMP + starter."position" * INTERVAL '1 millisecond',
    "users"."id"
FROM "users"
CROSS JOIN (
    VALUES
        (0, 'Vocabulary', 'blue'),
        (1, 'Expressions', 'orange'),
        (2, 'Phrasal verbs', 'violet'),
        (3, 'Collocations', 'teal'),
        (4, 'Grammar', 'green'),
        (5, 'Sentences', 'yellow'),
        (6, 'Mistakes', 'red')
) AS starter ("position", "name", "color");
